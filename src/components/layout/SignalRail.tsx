import { useRef, type MouseEvent } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { SECTIONS } from '../../content/site';
import { useMotion } from '../../providers/MotionProvider';
import { useActiveSection } from '../../hooks/useActiveSection';
import styles from './SignalRail.module.css';

/**
 * The page-level "signal": a thin vertical rail on the right edge that fills with
 * scroll progress, with one tick per section. Ticks jump to sections.
 * Desktop only (hidden < 1024px).
 */
export function SignalRail() {
  const ref = useRef<HTMLElement>(null);
  const { scrollTo } = useMotion();
  const activeId = useActiveSection();

  useGSAP(
    () => {
      const fill = ref.current!.querySelector('[data-fill]');
      const setY = gsap.quickSetter(fill, 'scaleY');
      const st = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => setY(self.progress),
      });
      return () => st.kill();
    },
    { scope: ref },
  );

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollTo(`#${id}`);
  };

  return (
    <nav ref={ref} className={styles.rail} aria-label="Section progress">
      <div className={styles.track} aria-hidden="true">
        <div className={styles.fill} data-fill />
      </div>
      <ol className={styles.ticks} role="list">
        {SECTIONS.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className={styles.tick}
              onClick={(e) => go(e, s.id)}
              aria-current={activeId === s.id ? 'true' : undefined}
            >
              <span className={styles.tickLabel}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')} </span>
                {s.label}
              </span>
              <span className={styles.dot} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
