import styles from './StudioStage.module.css';

/**
 * "Studio stage" backdrop for the About section: a set of concentric steel
 * rings (a lens barrel seen head-on, or an orbit chart) turning slowly at
 * different speeds behind the text. Purely decorative, CSS-only motion.
 *
 * Every ring is its own <svg> so the browser can rotate it as one composited
 * layer. Each uses the same viewBox (-100..100) with the ring drawn at R.
 */

const R = 96;
const STEEL = '#D7E2EA';
const ACCENT_ID = 'studio-stage-accent';

const round = (n: number) => Math.round(n * 1000) / 1000;

/** Point on a circle; 0deg is 12 o'clock, angles grow clockwise. */
function point(radius: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [round(radius * Math.cos(rad)), round(radius * Math.sin(rad))];
}

/** A clockwise arc of the ring from `from` to `to` degrees. */
function arc(from: number, to: number, radius = R): string {
  const [x1, y1] = point(radius, from);
  const [x2, y2] = point(radius, to);
  const large = to - from > 180 ? 1 : 0;
  return `M${x1} ${y1}A${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
}

/** Radial tick marks pointing outwards, like the scale on a focus ring. */
function ticks(stepDeg: number, length: number, skipEvery = 0): string {
  let d = '';
  for (let deg = 0; deg < 360; deg += stepDeg) {
    if (skipEvery && deg % skipEvery === 0) continue;
    const [x1, y1] = point(R, deg);
    const [x2, y2] = point(R + length, deg);
    d += `M${x1} ${y1}L${x2} ${y2}`;
  }
  return d;
}

/** A small "satellite" riding on the ring: a dot with a hairline halo. */
function Satellite({ deg, size = 1 }: { deg: number; size?: number }) {
  const [cx, cy] = point(R, deg);
  return (
    <>
      <circle cx={cx} cy={cy} r={2.6 * size} className={styles.halo} />
      <circle cx={cx} cy={cy} r={0.85 * size} fill={STEEL} />
    </>
  );
}

const VIEW_BOX = '-100 -100 200 200';
const [accentX1, accentY1] = point(R, 200);
const [accentX2, accentY2] = point(R, 262);

export default function StudioStage() {
  return (
    <div aria-hidden="true" className={styles.root}>
      <div className={styles.fade}>
        <div className={styles.stage}>
          {/* Soft falloff outside the middle ring, as if it were a ring light. */}
          <div className={styles.ringLight} />

          {/* A: outermost orbit, sweeping past the four corner objects. */}
          <svg className={`${styles.ring} ${styles.ringA}`} viewBox={VIEW_BOX} fill="none">
            <circle r={R} className={styles.hair} />
            <path d={arc(8, 52)} className={styles.bright} />
            <path d={arc(170, 186)} className={styles.bright} />
            <path d={arc(262, 300)} className={styles.mid} />
            <Satellite deg={52} size={0.7} />
            <Satellite deg={218} size={0.7} />
          </svg>

          {/* B: the focus ring, with a full scale of tick marks. */}
          <svg className={`${styles.ring} ${styles.ringB}`} viewBox={VIEW_BOX} fill="none">
            <circle r={R} className={styles.hair} />
            <path d={ticks(2, 1.5, 10)} className={styles.tickMinor} />
            <path d={ticks(10, 3)} className={styles.tickMajor} />
            <path d={arc(100, 150)} className={styles.bright} />
            <path d={arc(300, 318)} className={styles.bright} />
          </svg>

          {/* C: the main ring. Carries the one hairline of accent colour. */}
          <svg className={`${styles.ring} ${styles.ringC}`} viewBox={VIEW_BOX} fill="none">
            <defs>
              <linearGradient
                id={ACCENT_ID}
                gradientUnits="userSpaceOnUse"
                x1={accentX1}
                y1={accentY1}
                x2={accentX2}
                y2={accentY2}
              >
                <stop offset="0" stopColor="#B600A8" stopOpacity="0" />
                <stop offset="0.25" stopColor="#B600A8" />
                <stop offset="0.55" stopColor="#7621B0" />
                <stop offset="0.85" stopColor="#BE4C00" />
                <stop offset="1" stopColor="#BE4C00" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle r={R} className={styles.line} />
            <path d={arc(20, 96)} className={styles.bright} />
            <path d={arc(200, 262)} className={styles.accent} stroke={`url(#${ACCENT_ID})`} />
            <Satellite deg={96} />
            <Satellite deg={330} size={0.8} />
          </svg>

          {/* D: a dashed inner orbit. */}
          <svg className={`${styles.ring} ${styles.ringD}`} viewBox={VIEW_BOX} fill="none">
            <circle r={R} className={styles.dashed} />
            <Satellite deg={140} size={1.2} />
          </svg>

          {/* E: the innermost ring, sitting right behind the heading. */}
          <svg className={`${styles.ring} ${styles.ringE}`} viewBox={VIEW_BOX} fill="none">
            <circle r={R} className={styles.hair} />
            <path d={arc(300, 350)} className={styles.mid} />
            <path d={arc(120, 150)} className={styles.mid} />
          </svg>
        </div>

        {/* Calms the rings down behind the paragraph and buttons. */}
        <div className={styles.quiet} />
      </div>
    </div>
  );
}
