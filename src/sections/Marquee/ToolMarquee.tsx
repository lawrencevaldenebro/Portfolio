import { useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { useScene, useSceneEnv } from '../../lib/scene';
import styles from './ToolMarquee.module.css';

/** platforms and skills named in the brief / fact strip, nothing added */
// from the Skills list on Lawrence's existing site
const TOOLS = ['GoHighLevel', 'ActiveCampaign', 'Zapier', 'Meta Ads', 'Microsoft Ads', 'Replit', 'Cloudflare', 'Shopify', 'Photoshop', 'Canva', 'AI chatbots', 'API integrations'];
const STAGES = ['Capture', 'Organize', 'Nurture', 'Qualify', 'Deliver', 'Present'];

/**
 * Two counter-scrolling bands. Idle they drift; scroll velocity throws them faster
 * (direction follows your scroll) and leans the type, then they ease back.
 * The visible list is plain text for screen readers; the duplicate copies are aria-hidden.
 */
export function ToolMarquee() {
  const ref = useRef<HTMLDivElement>(null);
  const env = useSceneEnv();

  useScene(
    ref,
    (root, { still }) => {
      if (still) return;
      const q = gsap.utils.selector(root);
      const rows = q('[data-row]');
      const loops = rows.map((row, i) =>
        gsap.fromTo(row, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: i % 2 ? 46 : 38, ease: 'none', repeat: -1, paused: true }),
      );
      const skewTo = gsap.quickTo(q('[data-skew]'), 'skewX', { duration: 0.6, ease: 'power3.out' });
      const boost = { v: 1 };
      let dir = 1;
      ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => loops.forEach((l) => (self.isActive ? l.play() : l.pause())),
        onUpdate: (self) => {
          const vel = self.getVelocity();
          dir = self.direction;
          const k = gsap.utils.clamp(1, 9, 1 + Math.abs(vel) / 400);
          gsap.to(boost, {
            v: k,
            duration: 0.25,
            overwrite: true,
            onUpdate: () => loops.forEach((l) => l.timeScale(boost.v * dir)),
            onComplete: () => {
              gsap.to(boost, { v: 1, duration: 1.2, ease: 'power2.out', onUpdate: () => loops.forEach((l) => l.timeScale(boost.v * dir)) });
            },
          });
          skewTo(gsap.utils.clamp(-12, 12, vel / -250));
        },
      });
    },
    env,
  );

  const row = (items: string[], cls: string) => (
    <>
      {[0, 1].map((copy) => (
        <span key={copy} className={styles.set} aria-hidden={copy === 1 ? 'true' : undefined}>
          {items.map((t) => (
            <span key={t} className={cls}>
              {t}
              <span className={styles.sep} aria-hidden="true" />
            </span>
          ))}
        </span>
      ))}
    </>
  );

  return (
    <div ref={ref} className={styles.marquee} data-still={env.still ? '' : undefined}>
      <h2 className="sr-only">Tools and stages</h2>
      <div className={styles.band} data-skew>
        <div className={styles.row} data-row>
          {row(TOOLS, styles.tool)}
        </div>
      </div>
      <div className={`${styles.band} ${styles.bandAlt}`} data-skew>
        <div className={styles.row} data-row>
          {row(STAGES, styles.stage)}
        </div>
      </div>
    </div>
  );
}
