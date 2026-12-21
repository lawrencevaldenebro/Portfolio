import { useRef } from 'react';
import { Section } from '../../components/Section';
import { EXPERIENCE } from '../../content/experience';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { gsap, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv } from '../../lib/scene';
import { splitLines } from '../../lib/motionKit';
import styles from './Experience.module.css';

gsap.registerPlugin(ScrambleTextPlugin);

/**
 * §06 Experience: an editorial ledger. Not pinned (the page needs a breather here).
 * A rail draws down the left as you read; each entry's rule wipes in, its title rises
 * through a mask, its meta fades up. The sticky year in the margin rolls as entries pass.
 * Hovering an entry (desktop) dims the others.
 */
export function Experience() {
  const ref = useRef<HTMLElement>(null);
  const env = useSceneEnv();

  useScene(
    ref,
    (root, { still }) => {
      const q = gsap.utils.selector(root);
      if (still) return;
      const list = q('[data-ledger]')[0];
      gsap.fromTo(q('[data-rail]'), { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: list, start: 'top 65%', end: 'bottom 65%', scrub: true },
      });
      const year = q('[data-year]')[0];
      q('[data-entry]').forEach((el) => {
        const title = splitLines(el.querySelector('[data-role]'));
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 78%',
            toggleActions: 'play none none reverse',
          },
        });
        tl.fromTo(el.querySelector('[data-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: EASE.cine })
          .fromTo(el.querySelector('[data-node]'), { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, 0.1);
        if (title) tl.from(title.lines, { yPercent: 110, duration: 0.9, ease: EASE.reveal }, 0.15);
        tl.from(el.querySelectorAll('[data-meta]'), { opacity: 0, y: 14, stagger: 0.06, duration: 0.6, ease: EASE.settle }, 0.3);
        // terminal readout: the dates decode in, character by character
        const typed = el.querySelector('[data-typed]') as HTMLElement | null;
        if (typed) {
          const final = typed.dataset.text ?? '';
          tl.fromTo(typed, { textContent: '' }, {
            duration: 1.1,
            scrambleText: { text: final, chars: '01<>/#_-', speed: 0.6, revealDelay: 0.25 },
            ease: 'none',
          }, 0.2);
        }
      });
      // keep the year honest when scrolling back up
      q('[data-entry]').forEach((el) => {
        gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 50%',
            end: 'bottom 50%',
            onEnter: () => year && (year.textContent = el.getAttribute('data-year-label')),
            onEnterBack: () => year && (year.textContent = el.getAttribute('data-year-label')),
          },
        });
      });
    },
    env,
  );

  return (
    <Section ref={ref} id="experience" labelledBy="experience-title" surface="ink-1" className={styles.exp}>
      <div className={`container ${styles.inner}`}>
        <header className={styles.head}>
          <p className="t-label">
            <span className={styles.index}>06</span> / Experience
          </p>
          <h2 id="experience-title" className="t-display-xl">
            Experience
          </h2>
        </header>

        <div className={styles.grid}>
          <div className={styles.yearCol} aria-hidden="true">
            <p className={styles.year} data-year>
              {EXPERIENCE[0].year}
            </p>
          </div>
          <div className={styles.ledgerWrap}>
            <span className={styles.rail} data-rail aria-hidden="true" />
            <ol className={styles.ledger} data-ledger>
              {EXPERIENCE.map((r) => (
                <li key={r.company} className={styles.entry} data-entry data-year-label={r.year}>
                  <span className={styles.rule} data-rule aria-hidden="true" />
                  <span className={styles.node} data-node aria-hidden="true" />
                  <p className={`t-label ${styles.dates}`}>
                    <span className="sr-only">
                      <time>{r.start}</time> to <time>{r.end}</time>
                    </span>
                    <span className={styles.prompt} aria-hidden="true">&gt;</span>
                    <span aria-hidden="true" data-typed data-text={`${r.start} — ${r.end}`.toUpperCase()}>
                      {`${r.start} — ${r.end}`.toUpperCase()}
                    </span>
                    <span className={styles.caret} aria-hidden="true" />
                  </p>
                  <h3 className={`t-display-l ${styles.role}`} data-role>
                    {r.title}
                  </h3>
                  <p className={styles.company} data-meta>
                    {r.company}
                  </p>
                  {r.points.length > 0 && (
                    <ul className={styles.points} data-meta>
                      {r.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Section>
  );
}
