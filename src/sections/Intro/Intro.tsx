import { useRef } from 'react';
import { Section } from '../../components/Section';
import { gsap, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv, PRIORITY } from '../../lib/scene';
import { splitLines, revealOnEnter } from '../../lib/motionKit';
import styles from './Intro.module.css';

const BODY =
  'Most marketing breaks between the tools. I connect them: marketing automation, funnels, CRM infrastructure, AI-powered workflows and the websites in front of them, built in GoHighLevel, Replit and the platforms my clients already use, so every lead is captured, organized, followed up and booked.';

type ShotProps = { src: string; alt: string; caption: string; slot: string; width: number; height: number };

/** uncropped picture with its label in a bar above it, never over the artwork */
function Shot({ src, alt, caption, slot, width, height }: ShotProps) {
  return (
    <figure className={styles.shot} data-slot={slot}>
      <figcaption className={styles.shotCap}>{caption}</figcaption>
      <div className={styles.frame}>
        <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      </div>
    </figure>
  );
}

/**
 * §02 Introduction. The headline and copy stay whole and readable the entire time. Beside
 * them the picture is assembled by scroll: the person, then the system and the experience
 * slide in and stack over it. Desktop pins while that happens; elsewhere it plays on enter.
 */
export function Intro() {
  const ref = useRef<HTMLElement>(null);
  const env = useSceneEnv();
  const pinned = env.pin && env.band === 'desktop';

  useScene(
    ref,
    (root, { still }) => {
      const q = gsap.utils.selector(root);
      const one = (s: string) => q(s)[0] as HTMLElement;
      if (still) return;

      const line2 = splitLines(one('[data-line2]'));
      const body = splitLines(one('[data-body]'));
      const start = pinned ? 'top 60%' : 'top 82%';

      revealOnEnter(q('[data-word]'), one('[data-line1]'), { yPercent: 110 }, { start, stagger: 0.06 });
      if (line2) revealOnEnter(line2.lines, one('[data-line2]'), undefined, { start: 'top 90%' });
      if (body) revealOnEnter(body.lines, one('[data-body]'), undefined, { start: 'top 95%', stagger: 0.05 });
      revealOnEnter(q('[data-fact]'), one('[data-body]'), { opacity: 0, y: 12 }, { start: 'top 85%', stagger: 0.08 });

      if (!pinned) {
        revealOnEnter(q('[data-slot]'), one('[data-stage]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { stagger: 0.18, duration: 1.1 });
        return;
      }

      // the portrait uncovers while the section arrives, so the screen is never empty
      gsap.fromTo(
        one('[data-slot="0"]'),
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top 75%', end: 'top 15%', scrub: 0.6 },
        },
      );
      gsap
        .timeline({
          defaults: { ease: EASE.cine, duration: 0.4 },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 0.9)}`,
            pin: true,
            scrub: 0.6,
            refreshPriority: PRIORITY.about,
            invalidateOnRefresh: true,
          },
        })
        .fromTo(one('[data-slot="1"]'), { y: () => window.innerHeight }, { y: 0 }, 0)
        .fromTo(one('[data-slot="2"]'), { y: () => window.innerHeight }, { y: 0 }, 0.4)
        .to({}, { duration: 0.2 }, 0.8);
    },
    env,
  );

  return (
    <Section
      ref={ref}
      id="about"
      labelledBy="about-title"
      surface="ink-1"
      fullHeight
      className={styles.intro}
      data-pinned={pinned ? '' : undefined}
    >
      <div className={`container ${styles.inner}`}>
        <div className={styles.head}>
          <p className="t-label">
            <span className={styles.index}>02</span> / Introduction
          </p>
          <h2 id="about-title" className="sr-only">
            More Than Marketing. I Build the Systems Behind It.
          </h2>
          <p className={`t-display-xl ${styles.line1}`} data-line1 aria-hidden="true">
            <span className={styles.mask}><span data-word>More Than</span></span>
            <span className={styles.mask}><span data-word>Marketing.</span></span>
          </p>
        </div>

        <div className={styles.stage} data-stage>
          <Shot src="/images/profile/portrait.webp" alt="Portrait of Lawrence Valdenebro" caption="The person" slot="0" width={900} height={900} />
          <Shot src="/images/projects/ghl-roi-calculator.webp" alt="ROI calculator page built in GoHighLevel" caption="The system" slot="1" width={1400} height={848} />
          <Shot src="/images/projects/web-trade-hero.webp" alt="Trade company website" caption="The experience" slot="2" width={1600} height={687} />
        </div>

        <div className={styles.bottom}>
          <p className={`t-heading ${styles.line2}`} data-line2 aria-hidden="true">
            I Build the Systems Behind It.
          </p>
          <div className={styles.copy}>
            <p className="t-body-l" data-body>
              {BODY}
            </p>
            <ul className={styles.facts} data-facts>
              <li data-fact>GoHighLevel · Replit · Cloudflare</li>
              <li data-fact>Quezon, PH · GMT+8</li>
              <li data-fact>BS Information Technology</li>
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
