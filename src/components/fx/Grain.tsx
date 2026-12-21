import styles from './Grain.module.css';

/**
 * Film grain as a CSS overlay. Never baked into video (grain destroys compression).
 * The noise tile is an inline SVG turbulence filter: no network request.
 * Animated with steps() on transform only; frozen for reduced motion / paused motion.
 */
export function Grain() {
  return <div className={styles.grain} aria-hidden="true" />;
}
