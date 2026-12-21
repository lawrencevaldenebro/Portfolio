import type { CSSProperties } from 'react';
import { gsap } from '../../lib/gsap';
import styles from './Corridor.module.css';

type Props = {
  /** vanishing point, as % of the box (where the portal sits) */
  vx?: number;
  vy?: number;
  className?: string;
};

/**
 * A code-drawn digital corridor: perspective grid floor and ceiling converging on a
 * vanishing point, a light seam along the floor, horizon glow. CSS 3D only (no WebGL).
 * Motion comes from animateCorridor(), so scroll can drive the dolly speed.
 */
export function Corridor({ vx, vy, className = '' }: Props) {
  // without props the vanishing point comes from inherited --vx / --vy (set per breakpoint by the parent)
  const style = (vx != null && vy != null ? { '--vx': `${vx}%`, '--vy': `${vy}%` } : undefined) as CSSProperties | undefined;
  return (
    <div className={`${styles.corridor} ${className}`} style={style} aria-hidden="true" data-corridor>
      <div className={styles.glow} />
      <div className={`${styles.plane} ${styles.ceiling}`} data-grid />
      <div className={`${styles.plane} ${styles.floor}`} data-grid>
        <div className={styles.seam} />
      </div>
      <div className={styles.fade} />
    </div>
  );
}

/** Forward dolly: the grid streams toward the viewer. setSpeed(k) scales it (0 = stopped). */
export function animateCorridor(root: Element) {
  const grids = gsap.utils.selector(root)('[data-grid]');
  const loop = gsap.fromTo(
    grids,
    { backgroundPositionY: '0px' },
    { backgroundPositionY: '96px', duration: 2.4, repeat: -1, ease: 'none' },
  );
  return { loop, setSpeed: (k: number) => loop.timeScale(k) };
}
