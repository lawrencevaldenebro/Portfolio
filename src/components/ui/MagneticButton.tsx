import { useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { gsap, useGSAP, EASE } from '../../lib/gsap';
import { isTouch } from '../../lib/tiers';
import styles from './MagneticButton.module.css';

type Common = {
  children: ReactNode;
  variant?: 'solid' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  /** 0–1: how far the button follows the pointer */
  strength?: number;
  className?: string;
};
type AsButton = Common & { as?: 'button' } & ButtonHTMLAttributes<HTMLButtonElement>;
type AsLink = Common & { as: 'a' } & AnchorHTMLAttributes<HTMLAnchorElement>;

/**
 * Primary CTA. Desktop: magnetic pull + label roll + glass light sweep.
 * Touch / reduced motion: a plain, solid, 44px+ target.
 */
export function MagneticButton(props: AsButton | AsLink) {
  const { children, variant = 'solid', size = 'md', strength = 0.3, className = '', as, ...rest } = props;
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current!;
      if (isTouch() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const inner = el.querySelector('[data-inner]');
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: EASE.hover });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: EASE.hover });
      const ixTo = gsap.quickTo(inner, 'x', { duration: 0.6, ease: EASE.hover });
      const iyTo = gsap.quickTo(inner, 'y', { duration: 0.6, ease: EASE.hover });

      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        xTo(dx * strength);
        yTo(dy * strength);
        ixTo(dx * strength * 0.35);
        iyTo(dy * strength * 0.35);
        el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
        ixTo(0);
        iyTo(0);
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    },
    { scope: ref },
  );

  const cls = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`;
  const content = (
    <span className={styles.inner} data-inner>
      <span className={styles.roll}>
        <span className={styles.label}>{children}</span>
        <span className={`${styles.label} ${styles.clone}`} aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );

  if (as === 'a') {
    return (
      <a ref={ref as React.Ref<HTMLAnchorElement>} className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </a>
    );
  }
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      className={cls}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {content}
    </button>
  );
}
