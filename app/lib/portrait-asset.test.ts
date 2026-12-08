import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

/** The cut-out as it ships: its size and one alpha value per pixel. */
async function alpha() {
  const { data, info } = await sharp('public/portrait.webp').ensureAlpha().extractChannel('alpha').raw().toBuffer({ resolveWithObject: true });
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
});
