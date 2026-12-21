import { useRef, type MouseEvent } from 'react';
import { gsap, useGSAP, MQ } from '../../lib/gsap';
import { SECTIONS, SITE } from '../../content/site';
import { useMotion } from '../../providers/MotionProvider';
import { useLocalTime } from '../../hooks/useLocalTime';
import { CopyEmail } from '../ui/CopyEmail';
import styles from './Footer.module.css';

/**
 * Curtain-reveal footer: <main> scrolls up and uncovers it (CSS sticky, no JS needed).
 * On desktop the content also rises slightly out of depth as it's uncovered.
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollTo } = useMotion();
  const time = useLocalTime();
  const year = new Date().getFullYear();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        gsap.fromTo(
          '[data-footer-inner]',
          { yPercent: -18, autoAlpha: 0.2 },
          {
            yPercent: 0,
            autoAlpha: 1,
            ease: 'none',
            scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollTo(`#${id}`);
  };

  return (
    <footer ref={ref} className={styles.footer}>
      <div className={`container ${styles.inner}`} data-footer-inner>
        <div className={styles.identity}>
          <p className={`t-display-l ${styles.name}`}>{SITE.name}</p>
          <p className="t-label">{SITE.title}</p>
        </div>

        <div className={styles.cols}>
          <nav aria-label="Footer">
            <p className={`t-label ${styles.colTitle}`}>Index</p>
            <ul className={styles.list} role="list">
              {SECTIONS.filter((s) => s.nav).map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} onClick={(e) => go(e, s.id)} className={styles.link}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className={`t-label ${styles.colTitle}`}>Contact</p>
            <CopyEmail />
            {SITE.socials.length > 0 && (
              <ul className={styles.list} role="list">
                {SITE.socials.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} className={styles.link} rel="me noopener" target="_blank">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <p className={`t-label ${styles.colTitle}`}>Based in</p>
            <p className={styles.meta}>{SITE.location}</p>
            <p className={`t-mono ${styles.meta}`}>
              <span className="sr-only">Local time </span>
              {time} {SITE.timezoneLabel}
            </p>
          </div>
        </div>

        <div className={styles.base}>
          <p className={styles.small}>
            © {year} {SITE.name}. All rights reserved.
          </p>
          <a href="#top" className={styles.top} onClick={(e) => go(e, 'top')}>
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
