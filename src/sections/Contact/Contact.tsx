import { useRef } from 'react';
import { Section } from '../../components/Section';
import { MagneticButton } from '../../components/ui/MagneticButton';
import { CopyEmail } from '../../components/ui/CopyEmail';
import { Corridor, animateCorridor } from '../../components/fx/Corridor';
import { Portal, animatePortal } from '../../components/fx/Portal';
import { mailtoHref } from '../../content/site';
import { gsap, ScrollTrigger, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv, PRIORITY } from '../../lib/scene';
import { splitLines, revealOnEnter } from '../../lib/motionKit';
import styles from './Contact.module.css';

/**
 * §07 The Threshold. The hero's portal returns as a doorway at the end of the corridor.
 * Desktop/tablet: pinned; the camera moves forward toward it while the headline rises line by
 * line, "Forward." drifts ahead, then the CTA and email arrive. Mobile: in flow, same pieces.
 */
export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const env = useSceneEnv();
  const pinned = env.pin;

  useScene(
    ref,
    (root, { still }) => {
      const q = gsap.utils.selector(root);
      const one = (s: string) => q(s)[0] as HTMLElement;
      if (still) return;

      const portal = animatePortal(root);
      const corridor = animateCorridor(root);
      // loops only run while the section is on screen
      const setPlaying = (on: boolean) => [...portal.loops, corridor.loop].forEach((t) => (on ? t.play() : t.pause()));
      setPlaying(false);
      ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: (s) => setPlaying(s.isActive) });

      const head = splitLines(one('[data-head]'), 'lines,words');
      const support = splitLines(one('[data-support]'));

      if (!pinned) {
        if (head) revealOnEnter(head.lines, one('[data-head]'), { yPercent: 110 }, { stagger: 0.1 });
        if (support) revealOnEnter(support.lines, one('[data-support]'));
        revealOnEnter(q('[data-act]'), one('[data-actions]'), { opacity: 0, y: 20 }, { stagger: 0.1 });
        gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 60%', toggleActions: 'play none none reverse' } })
          .fromTo(one('[data-burst]'), { scale: 0.2, opacity: 0 }, { scale: 1.4, opacity: 0.9, duration: 0.35, ease: 'power2.out' })
          .to(one('[data-burst]'), { opacity: 0, scale: 2.2, duration: 0.9, ease: 'power2.in' })
          .fromTo(one('[data-shock]'), { scale: 0.3, opacity: 1 }, { scale: 3, opacity: 0, duration: 1.1, ease: 'power2.out' }, 0.1);
        return;
      }

      const lines = head?.lines ?? [];
      const forward = one('[data-forward]');
      gsap.set(lines, { yPercent: 110 });
      if (support) gsap.set(support.lines, { yPercent: 110 });
      gsap.set(q('[data-act]'), { opacity: 0, y: 20 });

      const proxy = { p: 0 };
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * (env.band === 'desktop' ? 1.2 : 0.8))}`,
          pin: true,
          scrub: 0.6,
          refreshPriority: PRIORITY.contact,
          invalidateOnRefresh: true,
        },
      });
      tl.to(proxy, {
        p: 1,
        duration: 1,
        onUpdate: () => {
          portal.setSpeed(1 + 2 * proxy.p);
          corridor.setSpeed(1 + 3 * proxy.p);
        },
      }, 0)
        // the camera moves toward the door
        .fromTo(one('[data-corridor]'), { scale: 1 }, { scale: 1.35, duration: 1, ease: 'power1.in' }, 0)
        .fromTo(one('[data-portal]'), { scale: 0.7, opacity: 0.4 }, { scale: 1.05, opacity: 1, duration: 1 }, 0)
        .fromTo(one('[data-portal-core]'), { opacity: 0.5 }, { opacity: 1, duration: 0.6 }, 0.3)
        // the words arrive
        .to(lines, { yPercent: 0, stagger: 0.08, duration: 0.25, ease: EASE.settle }, 0.05)
        .fromTo(forward, { x: 0 }, { x: () => window.innerWidth * 0.025, duration: 0.6, ease: 'power1.out' }, 0.35);
      if (support) tl.to(support.lines, { yPercent: 0, stagger: 0.04, duration: 0.2, ease: EASE.settle }, 0.45);
      tl.to(q('[data-act]'), { opacity: 1, y: 0, stagger: 0.06, duration: 0.2, ease: EASE.settle }, 0.6);
      // reaching the doorway: a flash from the core, a shockwave, the rings thrown outward
      tl.fromTo(one('[data-burst]'), { scale: 0.2, opacity: 0 }, { scale: 1.5, opacity: 1, duration: 0.12, ease: 'power2.out' }, 0.5)
        .to(one('[data-burst]'), { scale: 2.4, opacity: 0.35, duration: 0.3, ease: 'power1.in' }, 0.62)
        .fromTo(one('[data-shock]'), { scale: 0.3, opacity: 1 }, { scale: 3.2, opacity: 0, duration: 0.35, ease: 'power2.out' }, 0.52)
        .fromTo(q('[data-layer="segments"], [data-layer="orbit"]'), { scale: 1 }, { scale: 1.35, svgOrigin: '300 300', duration: 0.3, ease: 'power2.out' }, 0.52)
        .fromTo(q('[data-layer="text"], [data-layer="dial"]'), { opacity: 1 }, { opacity: 0.25, duration: 0.3 }, 0.55);

      // keyboard users tabbing to the CTA before it's revealed: jump to the end of the scene
      const onFocus = (e: FocusEvent) => {
        const st = tl.scrollTrigger;
        if (!st || !(e.target as HTMLElement).closest('[data-act]') || st.progress > 0.85) return;
        window.scrollTo({ top: st.end - 2, behavior: 'auto' });
      };
      root.addEventListener('focusin', onFocus);
      return () => root.removeEventListener('focusin', onFocus);
    },
    env,
  );

  return (
    <Section
      ref={ref}
      id="contact"
      labelledBy="contact-title"
      surface="ink-0"
      className={styles.contact}
      data-pinned={pinned ? '' : undefined}
    >
      <div className={styles.stage} aria-hidden="true">
        <Corridor />
        <Portal className={styles.portal} ringText="LET'S TALK · START A CONVERSATION · " />
        <div className={styles.burst} data-burst />
        <div className={styles.shock} data-shock />
        <div className={styles.scrim} />
      </div>

      <div className={`container ${styles.inner}`}>
        <p className="t-label">
          <span className={styles.index}>07</span> / Contact
        </p>
        <h2 id="contact-title" className={`t-display-xl ${styles.head}`} data-head>
          Let's Build Something That Moves Business <span className={styles.forward} data-forward>Forward.</span>
        </h2>
        <p className={`t-body-l ${styles.support}`} data-support>
          Have a project in mind or looking to improve your digital infrastructure? Let's talk.
        </p>
        <div className={styles.actions} data-actions>
          <span data-act>
            <MagneticButton as="a" href={mailtoHref} size="lg">
              Start a Conversation
            </MagneticButton>
          </span>
          <span className={styles.mail} data-act>
            <CopyEmail />
          </span>
          <span data-act>
            <a className={styles.resume} href="/resume/Lawrence-Valdenebro-Resume.pdf" download>
              Download resume (PDF)
            </a>
          </span>
        </div>
      </div>
    </Section>
  );
}
