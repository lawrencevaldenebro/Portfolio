import { Section } from '../../components/Section';
import { MaskedText } from '../../components/type/MaskedText';
import type { SectionId } from '../../content/site';
import styles from './SectionStub.module.css';

type Props = {
  id: SectionId;
  index: number;
  label: string;
  heading: string;
  note: string;
  surface?: 'ink-0' | 'ink-1' | 'navy-2';
};

/**
 * Stage 2 scaffold for a section that gets built later. It carries the final id,
 * heading and landmark, so the nav, rail and anchors already work end to end.
 */
export function SectionStub({ id, index, label, heading, note, surface = 'ink-1' }: Props) {
  const headingId = `${id}-title`;
  return (
    <Section id={id} labelledBy={headingId} surface={surface} className={styles.stub}>
      <div className={`container ${styles.inner}`}>
        <p className="t-label">
          <span className={styles.index}>{String(index).padStart(2, '0')}</span> / {label}
        </p>
        <MaskedText as="h2" id={headingId} className="t-display-xl" by="lines">
          {heading}
        </MaskedText>
        <p className={styles.note}>
          <span className={styles.badge}>Scaffold</span> {note}
        </p>
      </div>
    </Section>
  );
}
