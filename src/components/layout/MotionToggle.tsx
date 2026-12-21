import { useMotion } from '../../providers/MotionProvider';
import styles from './MotionToggle.module.css';

/**
 * WCAG 2.2.2 (Pause, Stop, Hide): background video, particles and loops can be
 * stopped by the visitor. Scroll-scrubbed video falls back to posters.
 */
export function MotionToggle({ className = '' }: { className?: string }) {
  const { motionPaused, setMotionPaused, reducedMotion } = useMotion();
  if (reducedMotion) return null; // OS setting already removes motion
  return (
    <button
      type="button"
      className={`${styles.toggle} ${className}`}
      aria-pressed={motionPaused}
      onClick={() => setMotionPaused(!motionPaused)}
    >
      <span className={styles.icon} aria-hidden="true" data-paused={motionPaused} />
      <span className={styles.label}>{motionPaused ? 'Play motion' : 'Pause motion'}</span>
    </button>
  );
}
