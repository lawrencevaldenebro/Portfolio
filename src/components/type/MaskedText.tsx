import { useRef, type ElementType, type ReactNode } from 'react';
import { gsap, SplitText, useGSAP, EASE, DUR } from '../../lib/gsap';
import styles from './MaskedText.module.css';

type SplitBy = 'lines' | 'words' | 'chars';

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** unit that rises through the mask */
  by?: SplitBy;
  stagger?: number;
  duration?: number;
  delay?: number;
  /**
   * 'inView': plays once when scrolled into view (reverses when scrolled back above).
   * 'manual': split only. The parent timeline animates `[data-split-unit]` itself
   *           (used by pinned scenes like the hero).
   */
  trigger?: 'inView' | 'manual';
  start?: string;
};

/**
 * Text that rises through line/word/char masks, built on GSAP SplitText.
 * Accessibility: SplitText's aria:'auto' keeps the full sentence on the parent
 * and hides the fragments, so screen readers read normal text.
 * Re-splits automatically when fonts load or the width changes (autoSplit).
 */
export function MaskedText({
  as: Tag = 'p',
  children,
  className = '',
  id,
  by = 'lines',
  stagger = by === 'chars' ? 0.025 : by === 'words' ? 0.05 : 0.09,
  duration = DUR.reveal,
  delay = 0,
  trigger = 'inView',
  start = 'top 85%',
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        gsap.set(el, { visibility: 'visible' });
        return;
      }

      const types = by === 'lines' ? 'lines' : by === 'words' ? 'lines,words' : 'lines,words,chars';
      let tween: gsap.core.Tween | undefined;

      const split = SplitText.create(el, {
        type: types,
        mask: 'lines',
        linesClass: 'split-line',
        wordsClass: 'split-word',
        charsClass: 'split-char',
        aria: 'auto',
        autoSplit: true,
        onSplit(self) {
          const units = by === 'lines' ? self.lines : by === 'words' ? self.words : self.chars;
          units.forEach((u) => u.setAttribute('data-split-unit', ''));
          gsap.set(el, { visibility: 'visible' });
          if (trigger === 'manual') return;
          tween?.kill();
          tween = gsap.from(units, {
            yPercent: 110,
            duration,
            stagger,
            delay,
            ease: EASE.reveal,
            scrollTrigger: {
              trigger: el,
              start,
              toggleActions: 'play none none reverse',
            },
          });
          return tween;
        },
      });

      return () => {
        tween?.scrollTrigger?.kill();
        tween?.kill();
        split.revert();
      };
    },
    { scope: ref, dependencies: [by, trigger] },
  );

  return (
    <Tag ref={ref} id={id} className={`${styles.masked} ${className}`} data-reveal>
      {children}
    </Tag>
  );
}
