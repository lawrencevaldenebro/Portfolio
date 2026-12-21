import { useRef, useState, type MouseEvent } from 'react';
import { gsap, ScrollTrigger, useGSAP, EASE } from '../../lib/gsap';
import { SECTIONS, SITE } from '../../content/site';
import { useMotion } from '../../providers/MotionProvider';
import { useActiveSection } from '../../hooks/useActiveSection';
import { MotionToggle } from './MotionToggle';
import { MobileMenu } from './MobileMenu';
import { MagneticButton } from '../ui/MagneticButton';
import styles from './Nav.module.css';

const NAV_ITEMS = SECTIONS.filter((s) => s.nav);

export function Nav() {
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollTo } = useMotion();
  const activeId = useActiveSection();

  // Hide on scroll down, reveal on scroll up. Transform only, so no layout work.
  useGSAP(
    () => {
      const header = headerRef.current!;
      const show = gsap.quickTo(header, 'yPercent', { duration: 0.45, ease: EASE.settle });
      const st = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const pastHero = self.scroll() > window.innerHeight * 0.6;
          show(self.direction === 1 && pastHero ? -110 : 0);
        },
      });
      // Keyboard users: anything focused in the header forces it visible.
      const onFocus = () => show(0);
      header.addEventListener('focusin', onFocus);
      return () => {
        st.kill();
        header.removeEventListener('focusin', onFocus);
      };
    },
    { scope: headerRef },
  );

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollTo(`#${id}`);
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <>
      <header ref={headerRef} className={styles.header}>
        <nav className={styles.nav} aria-label="Primary">
          <a className={styles.brand} href="#top" onClick={(e) => go(e, 'top')} aria-label={`${SITE.name}, back to top`}>
            <svg className={styles.mark} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
              {/* Lawrence's logo mark, from his existing site (favicon.svg) */}
              <defs>
                <linearGradient id="lvm-bg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#0b2a5c" />
                  <stop offset="1" stopColor="#061631" />
                </linearGradient>
                <linearGradient id="lvm-lite" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#9fd0ff" />
                  <stop offset="1" stopColor="#3f8cf0" />
                </linearGradient>
                <linearGradient id="lvm-mid" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#4f9bff" />
                  <stop offset="1" stopColor="#2160c9" />
                </linearGradient>
                <linearGradient id="lvm-dark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#2a63c4" />
                  <stop offset="1" stopColor="#123c8a" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" rx="14" fill="url(#lvm-bg)" />
              <polygon points="7,16 19,16 33,49 27,49" fill="url(#lvm-lite)" />
              <polygon points="19,16 22,19 34.5,47 33,49" fill="url(#lvm-dark)" />
              <polygon points="23,16 29,16 38,36 35,41" fill="url(#lvm-mid)" />
              <polygon points="33,49 50,17 56,17 39,49" fill="url(#lvm-mid)" />
              <polygon points="48,14 58,14 56,17 50,17" fill="url(#lvm-lite)" />
            </svg>
            <span className={styles.brandName}>{SITE.name}</span>
          </a>

          <ol className={styles.links} role="list">
            {NAV_ITEMS.map((s) => {
              const index = SECTIONS.findIndex((x) => x.id === s.id) + 1;
              return (
                <li key={s.id}>
                  <a
                    className={styles.link}
                    href={`#${s.id}`}
                    onClick={(e) => go(e, s.id)}
                    aria-current={activeId === s.id ? 'true' : undefined}
                  >
                    <span className={styles.index} aria-hidden="true">
                      {String(index).padStart(2, '0')}
                    </span>
                    <span className={styles.linkLabel}>{s.label}</span>
                  </a>
                </li>
              );
            })}
          </ol>

          <div className={styles.actions}>
            <MotionToggle className={styles.motionToggle} />
            <MagneticButton
              as="a"
              href="#contact"
              onClick={(e) => go(e as MouseEvent<HTMLAnchorElement>, 'contact')}
              variant="ghost"
              size="sm"
              className={styles.cta}
            >
              Let's Connect
            </MagneticButton>
            <button
              ref={menuButtonRef}
              type="button"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <span className={styles.menuLines} aria-hidden="true" />
              <span className="sr-only">Open menu</span>
              <span className={styles.menuText} aria-hidden="true">
                Menu
              </span>
            </button>
          </div>
        </nav>
      </header>
      <MobileMenu
        open={menuOpen}
        onClose={() => {
          setMenuOpen(false);
          menuButtonRef.current?.focus();
        }}
        onNavigate={(id) => {
          setMenuOpen(false);
          scrollTo(`#${id}`);
        }}
        activeId={activeId}
      />
    </>
  );
}
