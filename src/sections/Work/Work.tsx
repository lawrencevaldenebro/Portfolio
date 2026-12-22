import { useRef, useState } from 'react';
import { Section } from '../../components/Section';
import { JOB_BOT, SHOWCASE, type Project } from '../../content/work';
import { useScene, useSceneEnv } from '../../lib/scene';
import { splitLines, revealOnEnter } from '../../lib/motionKit';
import { Gallery } from './Gallery';
import { Showcase } from './Showcase';
import { Viewer } from './Viewer';
import styles from './Work.module.css';

function JobBot() {
  return (
    <div className={`container ${styles.bot}`} data-bot>
      <div className={styles.botHead}>
        <p className="t-label">{JOB_BOT.tag}</p>
        <h3 className={`t-display-l ${styles.botTitle}`}>{JOB_BOT.title}</h3>
        <p className={styles.botText}>{JOB_BOT.summary}</p>
      </div>
      <ol className={styles.botSteps}>
        {JOB_BOT.steps.map(([k, v], i) => (
          <li key={k} data-bot-step>
            <span className={styles.botNum}>{String(i + 1).padStart(2, '0')}</span>
            <span className={styles.botKey}>{k}</span>
            <span className={styles.botVal}>{v}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * §04 The Proof, in the old site's format: a 3D carousel of highlights, then a filterable
 * gallery. Both open the same full-size viewer. Nothing here is pinned.
 */
export function Work() {
  const ref = useRef<HTMLElement>(null);
  const env = useSceneEnv();
  const [viewer, setViewer] = useState<{ list: Project[]; index: number } | null>(null);

  useScene(
    ref,
    (root, { still }) => {
      if (still) return;
      const heading = root.querySelector('[data-work-title]')!;
      const title = splitLines(heading, 'lines,words');
      if (title) revealOnEnter(title.words, heading, { yPercent: 110 }, { stagger: 0.05 });
      revealOnEnter(root.querySelectorAll('[data-bot-step]'), root.querySelector('[data-bot]')!, { opacity: 0, x: -24 }, { stagger: 0.08 });
    },
    env,
  );

  return (
    <Section ref={ref} id="work" labelledBy="work-title" surface="ink-1" className={styles.work} data-still={env.still ? '' : undefined}>
      <div className={`container ${styles.head}`}>
        <p className="t-label">
          <span className={styles.index}>04</span> / Selected Work
        </p>
        <h2 id="work-title" className={`t-display-xl ${styles.title}`} data-work-title>
          Selected Work
        </h2>
      </div>

      <Showcase
        still={env.still}
        sideCards={env.band === 'mobile' ? 1 : 2}
        viewerOpen={viewer !== null}
        onOpen={(index) => setViewer({ list: SHOWCASE, index })}
      />
      <Gallery
        still={env.still}
        cols={env.band === 'desktop' ? 3 : 2}
        onOpen={(list, index) => setViewer({ list, index })}
      />
      <JobBot />

      {viewer && (
        <Viewer
          list={viewer.list}
          index={viewer.index}
          onStep={(index) => setViewer({ list: viewer.list, index })}
          onClose={() => setViewer(null)}
        />
      )}
    </Section>
  );
}
