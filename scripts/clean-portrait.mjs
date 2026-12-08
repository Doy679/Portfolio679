// Re-cuts the portrait's edge. The source cut-out carries a faint haze around
// the head and a few semi-transparent scraps of the old background (the worst
// beside the ear). This keeps only what is solidly the subject, pulls the edge
// in a touch, and gives it a clean, soft, correctly coloured outline.
//
//   node scripts/clean-portrait.mjs
//
// Reads assets/portrait-source.webp (never modified) and writes public/portrait.webp.
// To use a new export, replace the source file and run this again.
import sharp from 'sharp';

const SOURCE = 'assets/portrait-source.webp';
const OUTPUT = 'public/portrait.webp';
const SOLID_FROM = 228; // alpha below this is haze or leftover background
const SOLID_TO = 250; // alpha from here up is the subject
const KEEP_FROM = 150; // softer than SOLID_FROM, but kept when it matches the subject beside it
const MATCH = 45; // how close in brightness (0-255) that match has to be
const SHADOW = 80; // ...and only shadow counts: brightness under this
const REACH = 24; // how far from the solid subject such a match is looked for
const PULL_IN = 2; // pixels shaved off the outline, to drop the contaminated rim
const ROUND = 2.5; // blur radius used to round spikes and notches out of the outline
const SOFTEN = 0.8; // blur radius that restores a smooth edge afterwards
const BLEED = 6; // how far subject colour is carried past the edge

const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const count = width * height;

// 1. Keep only confident alpha.
let alpha = new Uint8Array(count);
for (let i = 0; i < count; i++) {
  const value = (data[i * 4 + 3] - SOLID_FROM) / (SOLID_TO - SOLID_FROM);
  alpha[i] = Math.round(Math.max(0, Math.min(1, value)) * 255);
}

// 1b. The source is very slightly see-through in places well inside the figure
// (parts of the face and shirt). Step 1 would turn those into holes, so anything
// the empty background cannot reach, and that was nearly opaque, is made solid.
function fillEnclosed(minSourceAlpha) {
  const outside = new Uint8Array(count);
  const queue = [];
  const visit = (i) => {
    if (!outside[i] && alpha[i] < 128) {
      outside[i] = 1;
      queue.push(i);
    }
  };
  for (let x = 0; x < width; x++) visit(x);
  for (let y = 0; y < height; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  while (queue.length) {
    const i = queue.pop();
    const x = i % width;
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (i >= width) visit(i - width);
    if (i < count - width) visit(i + width);
  }
  for (let i = 0; i < count; i++) {
    if (!outside[i] && data[i * 4 + 3] >= minSourceAlpha) alpha[i] = 255;
  }
}
fillEnclosed(200);

/** Colour carried outward from every fully solid pixel, one pixel per round. */
function bleed(rounds) {
  const rgb = new Uint8Array(count * 3);
  let known = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    if (alpha[i] === 255) {
      known[i] = 1;
      rgb.set(data.subarray(i * 4, i * 4 + 3), i * 3);
    }
  }
  for (let round = 0; round < rounds; round++) {
    const next = known.slice();
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (known[i]) continue;
        let r = 0;
        let g = 0;
        let b = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const px = x + dx;
            const py = y + dy;
            if (px < 0 || py < 0 || px >= width || py >= height) continue;
            const j = py * width + px;
            if (!known[j]) continue;
            r += rgb[j * 3];
            g += rgb[j * 3 + 1];
            b += rgb[j * 3 + 2];
            n++;
          }
        }
        if (n) {
          rgb[i * 3] = r / n;
          rgb[i * 3 + 1] = g / n;
          rgb[i * 3 + 2] = b / n;
          next[i] = 1;
        }
      }
    }
    known = next;
  }
  return { rgb, known };
}

// 1c. Parts of the subject in deep shadow (an ear, the far edge of the hair) were
// cut only half-solid. Keep those: a softer pixel stays when it is about as
// bright as the solid subject next to it. A scrap of old background is not.
{
  const near = bleed(REACH);
  const light = (buffer, offset) => (buffer[offset] + buffer[offset + 1] + buffer[offset + 2]) / 3;
  for (let i = 0; i < count; i++) {
    if (alpha[i] === 255 || !near.known[i] || data[i * 4 + 3] < KEEP_FROM) continue;
    const own = light(data, i * 4);
    if (own < SHADOW && Math.abs(own - light(near.rgb, i * 3)) <= MATCH) alpha[i] = 255;
  }
  fillEnclosed(KEEP_FROM);
}

// 2. Pull the outline in: each pixel takes the lowest alpha around it.
function erode(input, radius) {
  const pass = (source, stepX, stepY) => {
    const out = new Uint8Array(count);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let low = 255;
        for (let d = -radius; d <= radius; d++) {
          const px = x + d * stepX;
          const py = y + d * stepY;
          const value = px < 0 || py < 0 || px >= width || py >= height ? (py >= height ? 255 : 0) : source[py * width + px];
          if (value < low) low = value;
        }
        out[y * width + x] = low;
      }
    }
    return out;
  };
  return pass(pass(input, 1, 0), 0, 1);
}
alpha = erode(alpha, PULL_IN);

// 2b. Round the outline: blur it, then cut it again at the halfway line.
{
  const blurred = await sharp(Buffer.from(alpha), { raw: { width, height, channels: 1 } }).blur(ROUND).extractChannel(0).raw().toBuffer();
  for (let i = 0; i < count; i++) alpha[i] = blurred[i] >= 128 ? 255 : 0;
}

// 3. Drop anything not attached to the main figure.
const label = new Int32Array(count).fill(-1);
const sizes = [];
const stack = [];
for (let start = 0; start < count; start++) {
  if (!alpha[start] || label[start] >= 0) continue;
  const id = sizes.length;
  let size = 0;
  label[start] = id;
  stack.push(start);
  while (stack.length) {
    const i = stack.pop();
    size++;
    const x = i % width;
    for (const next of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) {
      if (next >= 0 && next < count && alpha[next] && label[next] < 0) {
        label[next] = id;
        stack.push(next);
      }
    }
  }
  sizes.push(size);
}
const main = sizes.indexOf(Math.max(...sizes));
for (let i = 0; i < count; i++) if (label[i] !== main) alpha[i] = 0;

// 4. Carry subject colour outward, so the soft edge is never tinted by old background.
const { rgb, known } = bleed(BLEED);

// 5. Soften the new edge, then put colour and alpha back together.
// (sharp hands a blurred single-channel image back as three channels; keep one.)
const soft = await sharp(Buffer.from(alpha), { raw: { width, height, channels: 1 } }).blur(SOFTEN).extractChannel(0).raw().toBuffer();
if (soft.length !== count) throw new Error(`Expected ${count} alpha values, got ${soft.length}`);
const out = Buffer.alloc(count * 4);
for (let i = 0; i < count; i++) {
  out[i * 4] = rgb[i * 3];
  out[i * 4 + 1] = rgb[i * 3 + 1];
  out[i * 4 + 2] = rgb[i * 3 + 2];
  out[i * 4 + 3] = known[i] ? soft[i] : 0;
}
await sharp(out, { raw: { width, height, channels: 4 } }).webp({ quality: 95, alphaQuality: 100, effort: 6 }).toFile(OUTPUT);
console.log(`Wrote ${OUTPUT} (${width}x${height}), dropped ${sizes.length - 1} stray fragment(s).`);
