import { useMemo, useRef } from 'react';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { gsap, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv, PRIORITY } from '../../lib/scene';
import styles from './SkylineTransition.module.css';

gsap.registerPlugin(DrawSVGPlugin);

const W = 2400;
const H = 600;
const GROUND = 500;
/** the three points on the timeline, from the experience dates in the brief */
const MARKS = [
  { x: 500, label: '2024' },
  { x: 1250, label: '2025' },
  { x: 2000, label: 'PRESENT' },
];

/** small deterministic PRNG so the city is identical on every visit */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

type Building = { d: string; x: number; w: number; top: number; windows: { x: number; y: number }[] };

function makeCity(): Building[] {
  const r = rng(7);
  const out: Building[] = [];
  let x = 0;
  while (x < W) {
    const w = 50 + Math.floor(r() * 90);
    // taller near the timeline marks: the work grows the skyline
    const near = Math.min(...MARKS.map((m) => Math.abs(m.x - (x + w / 2)))) / 400;
    const hgt = 70 + r() * 220 + Math.max(0, 1 - near) * 120;
    const top = GROUND - hgt;
    const spire = r() < 0.18;
    const step = r() < 0.35;
    let d = `M${x} ${GROUND} V${top + (step ? 30 : 0)}`;
    if (step) d += ` H${x + w * 0.25} V${top}`;
    if (spire) d += ` H${x + w / 2 - 4} V${top - 40} H${x + w / 2 + 4} V${top}`;
    d += ` H${x + w} V${GROUND}`;
    const windows: Building['windows'] = [];
    for (let wy = top + 18; wy < GROUND - 16; wy += 22) {
      for (let wx = x + 10; wx < x + w - 12; wx += 16) if (r() < 0.32) windows.push({ x: wx, y: wy });
    }
    out.push({ d, x, w, top, windows });
    x += w + 6 + Math.floor(r() * 14);
  }
  return out;
}

/**
 * 05 → 06, rendered in code: "where it was built". The camera pans across a wireframe city
 * that draws itself in; windows light up; a scan beam sweeps; the timeline 2024 → 2025 → Present
 * lights mark by mark. Decorative: aria-hidden.
 */
export function SkylineTransition() {
  const ref = useRef<HTMLDivElement>(null);
  const env = useSceneEnv();
  const city = useMemo(makeCity, []);

  useScene(
    ref,
    (root, { still, pin }) => {
      if (still) return;
      const q = gsap.utils.selector(root);
      const outlines = q('[data-bldg]');
      const windows = q('[data-win]');
      const marks = q('[data-mark]');
      gsap.set(windows, { opacity: 0 });
      gsap.set(outlines, { drawSVG: '0%' });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: pin ? 'top top' : 'top 85%',
          end: pin ? () => `+=${Math.round(window.innerHeight * 1.5)}` : 'bottom 20%',
          pin,
          scrub: 0.6,
          refreshPriority: PRIORITY.experienceFx,
          invalidateOnRefresh: true,
        },
      });
      // camera pan, the city draws left to right just ahead of it
      tl.fromTo(q('[data-pan]'), { xPercent: 0 }, { xPercent: pin ? -38 : -20, duration: 1 }, 0)
        .to(outlines, { drawSVG: '100%', duration: 0.25, stagger: { each: 0.7 / outlines.length }, ease: EASE.cine }, 0)
        .to(windows, { opacity: 1, duration: 0.05, stagger: { each: 0.8 / Math.max(1, windows.length), from: 'start' } }, 0.1)
        .fromTo(q('[data-ground]'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.8 }, 0)
        .fromTo(q('[data-beam]'), { xPercent: -120 }, { xPercent: 420, duration: 0.9, ease: 'power1.inOut' }, 0.05)
        .fromTo(q('[data-caption]'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.15, ease: EASE.settle }, 0.08)
        .to(q('[data-caption]'), { opacity: 0, y: -20, duration: 0.12 }, 0.85);
      marks.forEach((m, i) => {
        tl.fromTo(m, { opacity: 0.2 }, { opacity: 1, duration: 0.06 }, 0.2 + i * 0.25)
          .fromTo(m.querySelector('[data-ping]'), { scale: 0.4, opacity: 1, svgOrigin: `${MARKS[i].x} ${GROUND}` }, { scale: 3, opacity: 0, duration: 0.15, svgOrigin: `${MARKS[i].x} ${GROUND}` }, 0.2 + i * 0.25);
      });
    },
    env,
  );

  return (
    <div ref={ref} className={styles.sky} data-pin={env.pin ? '' : undefined} aria-hidden="true">
      <div className={styles.glow} />
      <div className={styles.pan} data-pan>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} preserveAspectRatio="xMinYMax slice">
          <defs>
            <linearGradient id="sky-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5B8CFF" stopOpacity="0" />
              <stop offset="1" stopColor="#5B8CFF" stopOpacity="0.14" />
            </linearGradient>
          </defs>
          {city.map((b, i) => (
            <g key={i}>
              <path d={b.d} className={styles.bldgFill} />
              <path d={b.d} className={styles.bldg} data-bldg />
              {b.windows.map((wn, j) => (
                <rect key={j} x={wn.x} y={wn.y} width="6" height="9" className={(i + j) % 7 === 0 ? styles.winHot : styles.win} data-win />
              ))}
            </g>
          ))}
          <line x1="0" y1={GROUND} x2={W} y2={GROUND} className={styles.ground} data-ground />
          {MARKS.map((m) => (
            <g key={m.label} data-mark>
              <circle cx={m.x} cy={GROUND} r="10" className={styles.ping} data-ping />
              <circle cx={m.x} cy={GROUND} r="5" className={styles.markDot} />
              <line x1={m.x} y1={GROUND + 8} x2={m.x} y2={GROUND + 30} className={styles.tick} />
              <text x={m.x} y={GROUND + 58} className={styles.markText} textAnchor="middle">
                {m.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <div className={styles.beam} data-beam />
      <p className={`t-label ${styles.caption}`} data-caption>
        Where it was built
      </p>
      <div className={styles.edges} />
    </div>
  );
}
