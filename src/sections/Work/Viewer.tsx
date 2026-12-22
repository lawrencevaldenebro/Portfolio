import { useEffect, useRef } from 'react';
import type { Project } from '../../content/work';
import { useMotion } from '../../providers/MotionProvider';
import { Arrow, Cross } from './icons';
import styles from './Work.module.css';

type Props = { list: Project[]; index: number; onStep: (index: number) => void; onClose: () => void };

/** Full-size viewer. A native modal dialog: focus trap and Escape come with it. */
export function Viewer({ list, index, onStep, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const { lenis } = useMotion();
  const p = list[index];
  const step = (d: number) => onStep((index + d + list.length) % list.length);

  useEffect(() => {
    const d = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    if (!d.open) d.showModal();
    return () => {
      d.close();
      // React has already detached the dialog here, so the browser can't hand focus back itself
      opener?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    lenis?.stop();
    const root = document.documentElement;
    const { overflow, scrollbarGutter } = root.style;
    // keep the scrollbar's space so the page behind doesn't shift
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = overflow;
      root.style.scrollbarGutter = scrollbarGutter;
      lenis?.start();
    };
  }, [lenis]);

  return (
    <dialog
      ref={ref}
      className={styles.viewer}
      aria-label="Work viewer"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        // arrows belong to the video's own controls while it has focus
        if (e.target instanceof HTMLVideoElement) return;
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      }}
      onTouchStart={(e) => {
        touchX.current = e.target instanceof HTMLVideoElement ? null : e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) step(dx > 0 ? -1 : 1);
      }}
    >
      <div className={styles.viewerTop}>
        <span>
          {index + 1} / {list.length}
        </span>
        <button type="button" className={styles.round} onClick={onClose} aria-label="Close viewer">
          <Cross />
        </button>
      </div>
      <div className={styles.viewerStage} onClick={(e) => e.target === e.currentTarget && onClose()}>
        {p.video ? (
          <video key={p.id} poster={p.image} width={p.w} height={p.h} controls playsInline preload="metadata" aria-label={p.title}>
            {p.av1 && <source src={p.av1} type='video/mp4; codecs="av01.0.05M.08"' />}
            <source src={p.video} type="video/mp4" />
          </video>
        ) : (
          <img key={p.id} src={p.image} alt={p.title} width={p.w} height={p.h} />
        )}
      </div>
      <div className={styles.controls}>
        <button type="button" className={styles.round} onClick={() => step(-1)} aria-label="Previous piece">
          <Arrow flip />
        </button>
        <p className={styles.caption} aria-live="polite">
          <span className={styles.cat}>{p.category}</span>
          <span className={styles.name}>{p.title}</span>
        </p>
        <button type="button" className={styles.round} onClick={() => step(1)} aria-label="Next piece">
          <Arrow />
        </button>
      </div>
    </dialog>
  );
}
