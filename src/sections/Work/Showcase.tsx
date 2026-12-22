import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SHOWCASE } from '../../content/work';
import { Arrow } from './icons';
import styles from './Work.module.css';

const N = SHOWCASE.length;
/** shortest signed distance around the loop */
const offset = (i: number, active: number) => {
  const d = (((i - active) % N) + N) % N;
  return d > N / 2 ? d - N : d;
};

type Props = { still: boolean; sideCards: number; viewerOpen: boolean; onOpen: (index: number) => void };

/**
 * 3D carousel. Opens from a stack into a fan when it scrolls into view, then moves only when
 * the visitor asks (arrows, dots, side cards, drag). It never rotates by itself.
 */
export function Showcase({ still, sideCards, viewerOpen, onOpen }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  const [inView, setInView] = useState(false);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const go = (i: number) => setActive((i + N) % N);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold: 0.3 },
    );
    io.observe(stage.current!);
    return () => io.disconnect();
  }, []);

  // only the front card's video plays, and only on screen
  useEffect(() => {
    stage.current!.querySelectorAll('video').forEach((v) => {
      if (Number(v.dataset.i) === active && inView && !still && !viewerOpen) v.play().catch(() => {});
      else v.pause();
    });
  }, [active, inView, still, viewerOpen]);

  const current = SHOWCASE[active];
  return (
    <div className={styles.showcase} role="group" aria-roledescription="carousel" aria-label="Highlights">
      <div
        ref={stage}
        className={styles.stage}
        data-open={seen || still ? '' : undefined}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, moved: false };
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 40) {
            d.moved = true;
            go(active + (dx < 0 ? 1 : -1));
          }
        }}
      >
        {SHOWCASE.map((p, i) => {
          const off = offset(i, active);
          const abs = Math.abs(off);
          const hidden = abs > sideCards;
          return (
            <button
              key={p.id}
              type="button"
              className={styles.card}
              style={{ '--off': off, '--abs': abs } as CSSProperties}
              data-active={off === 0 ? '' : undefined}
              data-hidden={hidden ? '' : undefined}
              tabIndex={hidden ? -1 : 0}
              aria-hidden={hidden || undefined}
              aria-label={off === 0 ? `Open ${p.title}` : `Show ${p.title}`}
              onClick={() => {
                // a drag ends in a click on whatever is under the pointer; ignore that one
                const moved = drag.current?.moved;
                drag.current = null;
                if (moved) return;
                if (off === 0) onOpen(i);
                else go(i);
              }}
            >
              {p.video ? (
                <video data-i={i} poster={p.image} muted loop playsInline preload="none" aria-hidden="true">
                  {p.av1 && <source src={p.av1} type='video/mp4; codecs="av01.0.05M.08"' />}
                  <source src={p.video} type="video/mp4" />
                </video>
              ) : (
                <img src={p.image} alt="" width={p.w} height={p.h} loading="lazy" decoding="async" draggable={false} />
              )}
            </button>
          );
        })}
      </div>

      <div className={`container ${styles.controls}`}>
        <button type="button" className={styles.round} onClick={() => go(active - 1)} aria-label="Previous highlight">
          <Arrow flip />
        </button>
        <p className={styles.caption} aria-live="polite">
          <span className={styles.cat}>{current.category}</span>
          <span className={styles.name}>{current.title}</span>
        </p>
        <button type="button" className={styles.round} onClick={() => go(active + 1)} aria-label="Next highlight">
          <Arrow />
        </button>
      </div>
      <div className={styles.dots}>
        {SHOWCASE.map((p, i) => (
          <button key={p.id} type="button" onClick={() => go(i)} aria-label={`Show ${p.title}`} aria-current={i === active || undefined}>
            <span />
          </button>
        ))}
      </div>
    </div>
  );
}
