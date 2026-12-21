import { useRef } from 'react';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Section } from '../../components/Section';
import { PROCESS } from '../../content/process';
import { gsap, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv, PRIORITY } from '../../lib/scene';
import { splitLines, revealOnEnter } from '../../lib/motionKit';
import styles from './Process.module.css';

gsap.registerPlugin(MorphSVGPlugin, DrawSVGPlugin, MotionPathPlugin);

/** One line, four states, on a 1000×300 canvas. */
const SHAPES = [
  // Understand: noisy signal, the business before it is understood
  'M0 150 L40 120 L70 190 L110 95 L150 170 L190 130 L230 210 L270 80 L310 160 L350 115 L390 200 L430 140 L470 90 L510 175 L550 125 L590 205 L630 100 L670 165 L710 120 L750 190 L790 135 L830 85 L870 170 L910 130 L950 160 L1000 150',
  // Architect: orthogonal blueprint, the plan
  'M0 150 L120 150 L120 90 L300 90 L300 210 L460 210 L460 120 L620 120 L620 190 L780 190 L780 100 L900 100 L900 150 L1000 150',
  // Build: blocks raised on the line, the system built
  'M0 220 L80 220 L80 160 L220 160 L220 220 L300 220 L300 120 L460 120 L460 220 L540 220 L540 80 L700 80 L700 220 L780 220 L780 140 L920 140 L920 220 L1000 220',
  // Optimize: a smooth rising curve
  'M0 250 C160 245 260 235 360 215 C460 195 540 170 620 140 C700 110 800 80 1000 40',
];

/**
 * §05 How I Work. Desktop/tablet: pinned; one line morphs through four shapes while the step
 * numeral rolls 01 → 04 and each step's copy swaps in. Mobile: four steps in flow, each with
 * its own drawn shape.
 */
export function Process() {
  const ref = useRef<HTMLElement>(null);
  const env = useSceneEnv();
  const pinned = env.pin;

  useScene(
    ref,
    (root, { still }) => {
      const q = gsap.utils.selector(root);
      if (still) return;
      const steps = q('[data-step]');

      if (!pinned) {
        steps.forEach((s) => {
          const t = splitLines(s.querySelector('[data-step-title]'));
          if (t) revealOnEnter(t.lines, s);
          revealOnEnter(s.querySelector('[data-step-text]'), s, { opacity: 0, y: 16 }, { delay: 0.15 });
          gsap.fromTo(s.querySelector('[data-mini]'), { drawSVG: '0%' }, {
            drawSVG: '100%',
            duration: 1.4,
            ease: EASE.cine,
            scrollTrigger: { trigger: s, start: 'top 80%', toggleActions: 'play none none reverse' },
          });
        });
        return;
      }

      const line = q('[data-line]')[0];
      const glow = q('[data-glow]')[0];
      const reel = q('[data-reel]')[0];
      const dot = q('[data-dot]')[0];
      const titles = steps.map((s) => splitLines(s.querySelector('[data-step-title]')));
      const texts = steps.map((s) => s.querySelector('[data-step-text]'));
      steps.forEach((s, i) => {
        if (i === 0) return;
        gsap.set(s, { opacity: 0 });
        if (titles[i]) gsap.set(titles[i]!.lines, { yPercent: 110 });
        gsap.set(texts[i], { opacity: 0, y: 16 });
      });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 2.4)}`,
          pin: true,
          scrub: 0.7,
          refreshPriority: PRIORITY.process,
          invalidateOnRefresh: true,
        },
      });
      // the first line draws itself in
      tl.fromTo([line, glow], { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, ease: EASE.cine }, 0);
      for (let i = 1; i < PROCESS.length; i++) {
        const t = i;
        tl.to([line, glow], { morphSVG: { shape: SHAPES[i], shapeIndex: 0 }, duration: 0.6, ease: EASE.cine }, t - 0.3);
        tl.to(reel, { yPercent: (-100 * i) / PROCESS.length, duration: 0.4, ease: EASE.cine }, t - 0.2);
        if (titles[i - 1]) tl.to(titles[i - 1]!.lines, { yPercent: -110, duration: 0.2, ease: 'power2.in' }, t - 0.3);
        tl.to(texts[i - 1], { opacity: 0, y: -12, duration: 0.15 }, t - 0.3)
          .set(steps[i - 1], { opacity: 0 }, t - 0.1)
          .set(steps[i], { opacity: 1 }, t - 0.1);
        if (titles[i]) tl.to(titles[i]!.lines, { yPercent: 0, duration: 0.3, ease: EASE.settle }, t - 0.1);
        tl.to(texts[i], { opacity: 1, y: 0, duration: 0.25, ease: EASE.settle }, t);
      }
      // Optimize: a pulse runs up the finished curve
      tl.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.05 }, PROCESS.length - 1 + 0.25)
        .to(dot, { motionPath: { path: SHAPES[3] }, duration: 0.6, ease: 'power1.inOut' }, PROCESS.length - 1 + 0.25)
        .to({}, { duration: 0.3 });
    },
    env,
  );

  return (
    <Section
      ref={ref}
      id="process"
      labelledBy="process-title"
      surface="ink-0"
      className={styles.process}
      data-pinned={pinned ? '' : undefined}
    >
      <div className={`container ${styles.inner}`}>
        <header className={styles.head}>
          <p className="t-label">
            <span className={styles.index}>05</span> / How I Work
          </p>
          <h2 id="process-title" className={`t-display-l ${styles.title}`}>
            How I Work
          </h2>
        </header>

        {pinned && (
          <div className={styles.canvas} aria-hidden="true">
            <svg viewBox="-20 0 1040 300" className={styles.svg}>
              <line x1="0" y1="150" x2="1000" y2="150" className={styles.axis} />
              <path d={SHAPES[0]} className={styles.glow} data-glow />
              <path d={SHAPES[0]} className={styles.line} data-line />
              <circle r="7" cx="0" cy="0" className={styles.dot} data-dot />
            </svg>
          </div>
        )}

        <div className={styles.body}>
          {pinned && (
            <p className={styles.numeral} aria-hidden="true">
              <span className={styles.numWin}>
                <span className={styles.numReel} data-reel>
                  {PROCESS.map((_, i) => (
                    <span key={i}>{String(i + 1).padStart(2, '0')}</span>
                  ))}
                </span>
              </span>
            </p>
          )}
          <ol className={styles.steps}>
            {PROCESS.map((s, i) => (
              <li key={s.title} className={styles.step} data-step>
                {!pinned && (
                  <svg viewBox="0 0 1000 300" className={styles.mini} aria-hidden="true" preserveAspectRatio="none">
                    <path d={SHAPES[i]} data-mini vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
                <p className="t-label">
                  <span className={styles.index}>{String(i + 1).padStart(2, '0')}</span> / 04
                </p>
                <h3 className={`t-display-l ${styles.stepTitle}`} data-step-title>
                  {s.title}
                </h3>
                <p className={`t-body-l ${styles.stepText}`} data-step-text>
                  {s.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
