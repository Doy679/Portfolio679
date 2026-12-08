/** How far the marquee rows have slid, in px, for a given scroll position. */
export function marqueeOffset(scrollY: number, sectionTop: number, viewportHeight: number): number {
  return (scrollY - sectionTop + viewportHeight) * 0.3;
}

/** The size a stacked project card shrinks to once later cards cover it. */
export function cardTargetScale(index: number, total: number): number {
  return 1 - (total - 1 - index) * 0.03;
}

/** Total distance a marquee row has moved: the scroll-driven part plus steady drift. */
export function marqueeTravel(scrollOffset: number, elapsedMs: number, pxPerSecond: number): number {
  return scrollOffset + (elapsedMs / 1000) * pxPerSecond;
}

/** Folds any distance into one repeat of the row (0 up to span), so the loop never runs out of tiles. */
export function wrapOffset(x: number, span: number): number {
  if (!Number.isFinite(x) || !Number.isFinite(span) || span <= 0) return 0;
  return ((x % span) + span) % span;
}
