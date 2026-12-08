/** How far the marquee rows have slid, in px, for a given scroll position. */
export function marqueeOffset(scrollY: number, sectionTop: number, viewportHeight: number): number {
  return (scrollY - sectionTop + viewportHeight) * 0.3;
}

/** The size a stacked project card shrinks to once later cards cover it. */
export function cardTargetScale(index: number, total: number): number {
  return 1 - (total - 1 - index) * 0.03;
}
