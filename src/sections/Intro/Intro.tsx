import { useRef } from 'react';
import { Section } from '../../components/Section';
import { gsap, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv, PRIORITY } from '../../lib/scene';
import { splitLines, revealOnEnter } from '../../lib/motionKit';
import styles from './Intro.module.css';

const BODY =
  'Most marketing breaks between the tools. I connect them: marketing automation, funnels, CRM infrastructure, AI-powered workflows and the websites in front of them, built in GoHighLevel, Replit and the platforms my clients already use, so every lead is captured, organized, followed up and booked.';

function Shot({ src, alt, caption, slot }: { src: string; alt: string; caption: string; slot: string }) {
  return (
    <figure className={`${styles.slot} ${styles.shot}`} data-slot={slot}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
      <figcaption className={styles.shotCap}>{caption}</figcaption>
    </figure>
  );
}

/**
 * §02 The Blueprint. Desktop: pinned. "More Than Marketing." parts in the middle and an
 * aperture opens in the gap: the person → the system → the experience. Then the second
 * line and the body copy rise in. Elsewhere: the same content, revealed as it enters.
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
      root.dataset.ready = '';
      if (still) return;

      const line2 = splitLines(one('[data-line2]'));
      const body = splitLines(one('[data-body]'));

      if (!pinned) {
        revealOnEnter(q('[data-word]'), one('[data-line1]'), { yPercent: 110 }, { stagger: 0.06 });
        revealOnEnter(q('[data-slot]'), one('[data-aperture]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { stagger: 0.12, duration: 1.1 });
        if (line2) revealOnEnter(line2.lines, one('[data-line2]'));
        if (body) revealOnEnter(body.lines, one('[data-body]'), undefined, { stagger: 0.05 });
        revealOnEnter(q('[data-fact]'), one('[data-facts]'), { opacity: 0, y: 12 }, { stagger: 0.08 });
        gsap.fromTo(one('[data-rail]'), { scaleY: 0 }, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top 70%', end: 'bottom 60%', scrub: true },
        });
        return;
      }

      // place the aperture exactly in the gap between the two word groups
      const left = one('[data-group="a"]');
      const right = one('[data-group="b"]');
      const aperture = one('[data-aperture]');
      const place = () => {
        const host = one('[data-stagebox]').getBoundingClientRect();
        const gapX = (left.getBoundingClientRect().right + right.getBoundingClientRect().left) / 2 - host.left;
        gsap.set(aperture, { left: gapX, xPercent: -50 });
      };
      place();

      const part = () => Math.min(window.innerWidth * 0.15, 260);
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 1.5)}`,
          pin: true,
          scrub: 0.6,
          refreshPriority: PRIORITY.about,
          invalidateOnRefresh: true,
          onRefresh: place,
        },
      });
      // 0 → 0.35: the words part and the aperture opens in the gap
      tl.fromTo(left, { x: 0 }, { x: () => -part(), duration: 0.35, ease: EASE.cine }, 0)
        .fromTo(right, { x: 0 }, { x: () => part(), duration: 0.35, ease: EASE.cine }, 0)
        .fromTo(
          aperture,
          { clipPath: 'inset(48% 50% 48% 50%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.35, ease: EASE.cine },
          0.04,
        )
        .fromTo(q('[data-slot="0"]'), { scale: 1.25 }, { scale: 1, duration: 0.45 }, 0.04);
      // 0.38 → 0.72: the person → the system → the experience
      tl.fromTo(q('[data-slot="1"]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.14, ease: EASE.cine }, 0.38)
        .fromTo(q('[data-slot="2"]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.14, ease: EASE.cine }, 0.58);
      // 0.5 → 0.95: the second line, the copy, the facts
      if (line2) tl.fromTo(line2.lines, { yPercent: 110 }, { yPercent: 0, stagger: 0.05, duration: 0.14, ease: EASE.settle }, 0.5);
      if (body) tl.fromTo(body.lines, { yPercent: 110 }, { yPercent: 0, stagger: 0.025, duration: 0.12, ease: EASE.settle }, 0.62);
      tl.fromTo(q('[data-fact]'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.04, duration: 0.1 }, 0.8)
        .fromTo(one('[data-rail]'), { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0)
        .to({}, { duration: 0.05 }, 0.95);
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
      <span className={styles.rail} data-rail aria-hidden="true" />
      <div className={`container ${styles.inner}`}>
        <p className="t-label">
          <span className={styles.index}>02</span> / Introduction
        </p>
        <h2 id="about-title" className="sr-only">
          More Than Marketing. I Build the Systems Behind It.
        </h2>

        <div className={styles.stagebox} data-stagebox>
          <p className={`t-display-xxl ${styles.line1}`} data-line1 aria-hidden="true">
            <span className={styles.group} data-group="a">
              <span className={styles.mask}><span data-word>More</span></span>{' '}
              <span className={styles.mask}><span data-word>Than</span></span>
            </span>{' '}
            <span className={styles.group} data-group="b">
              <span className={styles.mask}><span data-word>Marketing.</span></span>
            </span>
          </p>

          <div className={styles.aperture} data-aperture>
            <Shot src="/images/profile/portrait.webp" alt="Portrait of Lawrence Valdenebro" caption="The person" slot="0" />
            <Shot src="/images/projects/ghl-ai-receptionist.webp" alt="AI receptionist offer page built in GoHighLevel" caption="The system" slot="1" />
            <Shot src="/images/projects/web-trade-hero.webp" alt="Trade company website" caption="The experience" slot="2" />
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={`t-display-l ${styles.line2}`} data-line2 aria-hidden="true">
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
