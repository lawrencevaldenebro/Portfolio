import { useEffect, useRef, type KeyboardEvent } from 'react';
import { gsap, useGSAP, EASE } from '../../lib/gsap';
import { SECTIONS, SITE, mailtoHref, type SectionId } from '../../content/site';
import { useMotion } from '../../providers/MotionProvider';
import { useLocalTime } from '../../hooks/useLocalTime';
import { MotionToggle } from './MotionToggle';
import styles from './MobileMenu.module.css';

type Props = {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: SectionId) => void;
  activeId: SectionId;
};

const ITEMS = SECTIONS.filter((s) => s.nav);

export function MobileMenu({ open, onClose, onNavigate, activeId }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const { lenis, reducedMotion } = useMotion();
  const time = useLocalTime();

  // Build the open/close timeline once; play/reverse on state change.
  useGSAP(
    () => {
      const root = rootRef.current!;
      const links = root.querySelectorAll('[data-menu-link]');
      const meta = root.querySelectorAll('[data-menu-meta]');
      tlRef.current = gsap
        .timeline({ paused: true })
        .set(root, { autoAlpha: 1 })
        .fromTo(
          root,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: EASE.cine },
        )
        .fromTo(
          links,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.8, stagger: 0.06, ease: EASE.reveal },
          '-=0.3',
        )
        .fromTo(meta, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, '-=0.5');
    },
    { scope: rootRef },
  );

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (open) {
      lenis?.stop();
      // make the panel focusable right away; the clip-path reveal can play after
      gsap.set(rootRef.current, { autoAlpha: 1 });
      if (reducedMotion) tl.progress(1);
      else tl.timeScale(1).play();
      closeRef.current?.focus();
    } else {
      lenis?.start();
      const hide = () => gsap.set(rootRef.current, { autoAlpha: 0 });
      if (reducedMotion || tl.progress() === 0) {
        tl.progress(0);
        hide();
      } else {
        tl.eventCallback('onReverseComplete', hide).timeScale(1.6).reverse();
      }
    }
  }, [open, lenis, reducedMotion]);

  // Focus trap + Escape.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusables = rootRef.current!.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      ref={rootRef}
      id="mobile-menu"
      className={styles.menu}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      onKeyDown={onKeyDown}
      data-lenis-prevent
    >
      <div className={styles.top}>
        <span className="t-label" data-menu-meta>
          {SITE.locationShort} · {time} {SITE.timezoneLabel}
        </span>
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
          Close
        </button>
      </div>

      <nav aria-label="Mobile">
        <ol className={styles.list} role="list">
          {ITEMS.map((s) => {
            const index = SECTIONS.findIndex((x) => x.id === s.id) + 1;
            return (
              <li key={s.id} className={styles.item}>
                <a
                  href={`#${s.id}`}
                  className={styles.link}
                  data-menu-link
                  aria-current={activeId === s.id ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(s.id);
                  }}
                >
                  <span className={styles.index} aria-hidden="true">
                    {String(index).padStart(2, '0')}
                  </span>
                  {s.label}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className={styles.bottom} data-menu-meta>
        <a className={styles.email} href={mailtoHref}>
          {SITE.email}
        </a>
        <MotionToggle />
      </div>
    </div>
  );
}
