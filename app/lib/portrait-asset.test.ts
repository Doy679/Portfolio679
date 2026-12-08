import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

/** A cut-out's size and one alpha value per pixel. Defaults to the one that ships. */
async function alpha(file = 'public/portrait.webp') {
  const { data, info } = await sharp(file).ensureAlpha().extractChannel('alpha').raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

describe('portrait.webp', () => {
  it('keeps the proportions the frame is built for', async () => {
    const { width, height } = await alpha();
    // PortraitFrame sizes the photo box with aspect-[0.8427].
    expect(width / height).toBeCloseTo(0.8427, 3);
  });

  it('has no haze or leftover background away from the subject', async () => {
    const { data, width, height } = await alpha();
    // Anything visible must sit within a few pixels of the subject proper (alpha of
    // a half or more). A soft anti-aliased edge does; a halo of faint haze does not.
    // If this fails after replacing the photo, run: node scripts/clean-portrait.mjs
    const REACH = 4;
    const near = new Uint8Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (data[y * width + x] < 128) continue;
        for (let dy = -REACH; dy <= REACH; dy++) {
          const row = y + dy;
          if (row < 0 || row >= height) continue;
          near.fill(1, row * width + Math.max(0, x - REACH), row * width + Math.min(width - 1, x + REACH) + 1);
        }
      }
    }
    let stray = 0;
    for (let i = 0; i < data.length; i++) if (data[i] > 8 && !near[i]) stray++;
    expect(stray).toBe(0);
  }, 30_000);

  it('does not trim the subject: the outline matches the original cut-out', async () => {
    const shipped = await alpha();
    const source = await alpha('assets/portrait-source.webp');
    expect([shipped.width, shipped.height]).toEqual([source.width, source.height]);
    // Pixels that are clearly part of the figure in the original but have gone
    // in the shipped file. Cleaning may remove one small scrap of old background
    // (a few hundred pixels); a shaved outline is thousands.
    let subject = 0;
    let lost = 0;
    for (let i = 0; i < source.data.length; i++) {
      if (source.data[i] < 128) continue;
      subject++;
      if (shipped.data[i] < 64) lost++;
    }
    expect(lost / subject).toBeLessThan(0.0006);
  }, 30_000);
});
