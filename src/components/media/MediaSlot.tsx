import type { HTMLAttributes } from 'react';
import styles from './MediaSlot.module.css';

type Props = {
  /** what belongs here, e.g. "Portrait" */
  label: string;
  /** where the real file goes (shown so it's obvious what's missing) */
  file: string;
  /** optional small caption, e.g. "The person" */
  caption?: string;
  className?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'className'>;

/**
 * Clearly identified placeholder for a real asset that hasn't been supplied yet.
 * Never stands in for real work: it says what's missing and where it goes.
 */
export function MediaSlot({ label, file, caption, className = '', ...rest }: Props) {
  return (
    <figure className={`${styles.slot} ${className}`} data-media-slot {...rest}>
      <span className={styles.corner} data-c="tl" />
      <span className={styles.corner} data-c="tr" />
      <span className={styles.corner} data-c="bl" />
      <span className={styles.corner} data-c="br" />
      <div className={styles.body}>
        <span className={styles.badge}>Awaiting asset</span>
        <span className={styles.label}>{label}</span>
        <code className={styles.file}>{file}</code>
      </div>
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
