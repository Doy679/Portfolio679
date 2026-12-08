/**
 * Which section is being read: the last one whose top has passed the reading
 * line. `tops` are distances from the top of the viewport, in page order.
 */
export function activeIndex(tops: number[], line: number, atEnd = false): number {
  if (tops.length === 0) return 0;
  if (atEnd) return tops.length - 1;
  let index = 0;
  for (let i = 0; i < tops.length; i++) {
    if (Number.isFinite(tops[i]) && tops[i] <= line) index = i;
  }
  return index;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Where the pointer sits over a box: -1..1 on each axis, 0,0 at the centre. */
export function tilt(pointerX: number, pointerY: number, box: Box): { x: number; y: number } {
  if (!(box.width > 0) || !(box.height > 0) || !Number.isFinite(pointerX) || !Number.isFinite(pointerY)) {
    return { x: 0, y: 0 };
  }
  const clamp = (value: number) => Math.max(-1, Math.min(1, value));
  return {
    x: clamp(((pointerX - box.left) / box.width) * 2 - 1),
    y: clamp(((pointerY - box.top) / box.height) * 2 - 1),
  };
}

const CEBU_CLOCK = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Manila',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/** The time in Cebu as HH:MM, whatever time zone the visitor is in. */
export function cebuTime(date: Date): string {
  const parts = CEBU_CLOCK.formatToParts(date);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? '00';
  // Some engines print midnight as 24.
  return `${pick('hour') === '24' ? '00' : pick('hour')}:${pick('minute')}`;
}

/** How far down the page the visitor is: 0 at the top, 1 at the very bottom. */
export function scrollProgress(scrollTop: number, scrollHeight: number, viewportHeight: number): number {
  const distance = scrollHeight - viewportHeight;
  if (!(distance > 0) || !Number.isFinite(scrollTop)) return 0;
  return Math.max(0, Math.min(1, scrollTop / distance));
}

/** Which card is open after one is tapped: tapping the open card closes it. */
export function toggleOpen(current: string | null, id: string): string | null {
  return current === id ? null : id;
}
