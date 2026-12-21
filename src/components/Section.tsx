import { forwardRef, type ReactNode, type HTMLAttributes } from 'react';
import type { SectionId } from '../content/site';
import styles from './Section.module.css';

type Props = {
  id: SectionId;
  /** id of the heading that names this section (aria-labelledby) */
  labelledBy: string;
  /** visual surface: each section can sit on a different depth */
  surface?: 'ink-0' | 'ink-1' | 'navy-2' | 'none';
  /** full-viewport sections (pinned scenes) vs content sections */
  fullHeight?: boolean;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'id'>;

/** Semantic wrapper every page section uses: landmark, label, anchor id, surface. */
export const Section = forwardRef<HTMLElement, Props>(function Section(
  { id, labelledBy, surface = 'ink-1', fullHeight = false, className = '', children, ...rest },
  ref,
) {
  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      data-surface={surface}
      className={`${styles.section} ${fullHeight ? styles.full : ''} ${className}`}
      {...rest}
    >
      {children}
    </section>
  );
});
