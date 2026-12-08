// A light touch-up of the portrait cut-out. The outline is left exactly as it
// is in the source: nothing is trimmed, eroded or re-cut. Only two things change:
//
//   1. One scrap of the old studio background, beside the ear at the temple,
//      was left in the cut-out as a pale grey block over the edge of the hair.
//      It is repainted with hair from just above it. Its transparency is kept,
//      so the edge of the hair stays where it was.
//   2. The faintest haze around the figure (under about a fifth opacity) is
//      faded out. Everything more solid than that is untouched.
//
//   node scripts/clean-portrait.mjs
//
// Reads assets/portrait-source.webp (never modified) and writes public/portrait.webp.
// The repair in step 1 is specific to this photo. With a new, clean export you
// do not need this script: put the file straight into public/portrait.webp.
import sharp from 'sharp';

const SOURCE = 'assets/portrait-source.webp';
const OUTPUT = 'public/portrait.webp';

// Step 1: where the grey block is, how to recognise it, and where to borrow hair from.
const BLOCK = { left: 804, right: 820, top: 382, bottom: 414 };
const BLOCK_IS_PALE = 62; // brightness (0-255); solid hair beside it is 30-50
const BLOCK_IS_SOFT = 250; // alpha; solid pixels (the ear, the hair proper) are left alone
const BORROW = { dx: -12, dy: -30 }; // solid hair, up and to the left

// Step 2: alpha at or under HAZE_GONE disappears, alpha from HAZE_KEPT up is untouched.
const HAZE_GONE = 48;
const HAZE_KEPT = 96;

const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const out = Buffer.from(data);

let repainted = 0;
for (let y = BLOCK.top; y <= BLOCK.bottom; y++) {
  for (let x = BLOCK.left; x <= BLOCK.right; x++) {
    const i = (y * width + x) * 4;
    const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
    if (data[i + 3] >= BLOCK_IS_SOFT || data[i + 3] === 0 || brightness < BLOCK_IS_PALE) continue;
    const from = ((y + BORROW.dy) * width + (x + BORROW.dx)) * 4;
    out[i] = data[from];
    out[i + 1] = data[from + 1];
    out[i + 2] = data[from + 2];
    repainted++;
  }
}

let faded = 0;
for (let i = 3; i < out.length; i += 4) {
  const alpha = out[i];
  if (alpha === 0 || alpha >= HAZE_KEPT) continue;
  out[i] = alpha <= HAZE_GONE ? 0 : Math.round(((alpha - HAZE_GONE) / (HAZE_KEPT - HAZE_GONE)) * HAZE_KEPT);
  faded++;
}

await sharp(out, { raw: { width, height, channels: 4 } }).webp({ quality: 95, alphaQuality: 100, effort: 6 }).toFile(OUTPUT);
console.log(`Wrote ${OUTPUT} (${width}x${height}): repainted ${repainted} pixels of the grey block, faded ${faded} haze pixels.`);
