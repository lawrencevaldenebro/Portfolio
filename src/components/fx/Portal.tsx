import { useId } from 'react';
import { gsap } from '../../lib/gsap';
import styles from './Portal.module.css';

type Props = {
  className?: string;
  /** text that runs around the outer ring */
  ringText?: string;
};

const C = 300; // centre of the 600×600 viewBox

/** point on a circle; angle in degrees, 0 = up */
const pt = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};

/** SVG arc path from a to b degrees */
const arc = (r: number, a: number, b: number) => {
  const [x1, y1] = pt(r, a);
  const [x2, y2] = pt(r, b);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

// deterministic pseudo-random (same portal every render, no hydration drift)
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const SEGMENTS = [
  [8, 62],
  [74, 118],
  [130, 196],
  [210, 238],
  [250, 318],
  [330, 352],
];
const STREAMS = Array.from({ length: 28 }, (_, i) => ({
  deg: (360 / 28) * i + rand(i) * 6,
  r0: 214 + rand(i + 40) * 10,
  r1: 252 + rand(i + 80) * 40,
  delay: -rand(i + 120) * 3.2,
  dur: 2.2 + rand(i + 160) * 1.8,
}));
const TICKS = Array.from({ length: 120 }, (_, i) => i * 3);

/**
 * A code-drawn "system gateway": counter-rotating segmented rings, a HUD tick dial,
 * data streams flowing inward, orbiting nodes and a light slit at the core.
 * Static SVG; motion comes from animatePortal() so speed can follow the scroll.
 * Layers ([data-layer]) can be scaled independently for a depth fly-through.
 * Decorative only (aria-hidden).
 */
export function Portal({ className = '', ringText = 'CAPTURE · ORGANIZE · NURTURE · QUALIFY · BUILD · CONVERT · ' }: Props) {
  const uid = useId().replace(/:/g, '');
  const glow = `pg-${uid}`;
  const core = `pc-${uid}`;
  const slit = `ps-${uid}`;
  const textPath = `pt-${uid}`;

  return (
    <div className={`${styles.portal} ${className}`} aria-hidden="true" data-portal>
      <svg viewBox="0 0 600 600" className={styles.svg}>
        <defs>
          <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id={core}>
            <stop offset="0%" stopColor="#5B8CFF" stopOpacity="0.55" />
            <stop offset="45%" stopColor="#2F6BFF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#030509" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={slit} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EEF2F8" stopOpacity="0" />
            <stop offset="50%" stopColor="#EEF2F8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#EEF2F8" stopOpacity="0" />
          </linearGradient>
          <path id={textPath} d={`M${C} ${C - 272} a272 272 0 1 1 -0.01 0`} />
        </defs>

        {/* core: the doorway */}
        <g data-portal-core data-layer="core">
          <circle cx={C} cy={C} r="200" fill={`url(#${core})`} />
          <rect x={C - 2} y={C - 120} width="4" height="240" fill={`url(#${slit})`} filter={`url(#${glow})`} />
          <rect x={C - 26} y={C - 90} width="52" height="180" fill={`url(#${slit})`} opacity="0.12" />
        </g>

        {/* data streams flowing inward */}
        <g data-layer="streams">
          {STREAMS.map((s, i) => {
            const [x1, y1] = pt(s.r1, s.deg);
            const [x2, y2] = pt(s.r0, s.deg);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className={styles.stream}
                data-stream
                data-dur={s.dur}
                data-delay={s.delay}
              />
            );
          })}
        </g>

        {/* inner glowing ring */}
        <g data-layer="inner">
          <circle cx={C} cy={C} r="196" className={styles.inner} filter={`url(#${glow})`} />
        </g>

        {/* segmented ring, slow clockwise */}
        <g data-layer="segments">
        <g data-spin="segments">
          {SEGMENTS.map(([a, b], i) => (
            <path key={i} d={arc(232, a, b)} className={styles.segment} />
          ))}
          {SEGMENTS.map(([a], i) => {
            const [x, y] = pt(232, a);
            return <circle key={`n${i}`} cx={x} cy={y} r="3.2" className={styles.node} />;
          })}
        </g>
        </g>

        {/* HUD tick dial, counter-clockwise */}
        <g data-layer="dial">
        <g data-spin="dial">
          {TICKS.map((d) => {
            const long = d % 30 === 0;
            const [x1, y1] = pt(long ? 248 : 252, d);
            const [x2, y2] = pt(258, d);
            return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} className={long ? styles.tickLong : styles.tick} />;
          })}
        </g>
        </g>

        {/* orbiting signal: one bright packet on the outer orbit */}
        <g data-layer="orbit">
        <g data-spin="orbit">
          <circle cx={C} cy={C} r="286" className={styles.orbitRing} />
          <circle cx={C} cy={C - 286} r="4" className={styles.packet} filter={`url(#${glow})`} />
        </g>
        </g>

        {/* the lead journey, written around the rim */}
        <g data-layer="text">
        <g data-spin="text">
          <text className={styles.ringText}>
            <textPath href={`#${textPath}`}>{ringText.repeat(2)}</textPath>
          </text>
        </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * Ambient motion for a Portal inside `root` (call inside a gsap.context so it's reverted with it).
 * setSpeed(k) multiplies every loop's speed: scroll can spin the rings up and race the streams.
 */
export function animatePortal(root: Element) {
  const q = gsap.utils.selector(root);
  const spin = (sel: string, dir: 1 | -1, duration: number) =>
    gsap.to(q(`[data-spin="${sel}"]`), { rotation: 360 * dir, svgOrigin: '300 300', duration, repeat: -1, ease: 'none' });
  const loops: gsap.core.Animation[] = [
    spin('segments', 1, 70),
    spin('dial', -1, 120),
    spin('orbit', 1, 14),
    spin('text', -1, 160),
    ...q('[data-stream]').map((el) =>
      gsap.fromTo(
        el,
        { strokeDashoffset: 66 },
        {
          strokeDashoffset: 0,
          duration: Number(el.getAttribute('data-dur')) || 3,
          delay: Number(el.getAttribute('data-delay')) || 0,
          repeat: -1,
          ease: 'none',
        },
      ),
    ),
  ];
  return {
    loops,
    setSpeed: (k: number) => loops.forEach((l) => l.timeScale(k)),
  };
}
