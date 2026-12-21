import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { detectTier, isTouch, type Tier } from '../lib/tiers';

type ScrollTarget = string | number | HTMLElement;

type MotionContextValue = {
  tier: Tier;
  reducedMotion: boolean;
  /** user-controlled "Pause motion" (WCAG 2.2.2): stops loops, particles, swaps scrubs for posters */
  motionPaused: boolean;
  setMotionPaused: (v: boolean) => void;
  /** smooth when Lenis is active, instant otherwise; always moves focus for keyboard users */
  scrollTo: (target: ScrollTarget, opts?: { offset?: number; immediate?: boolean; focus?: boolean }) => void;
  lenis: Lenis | null;
};

const MotionContext = createContext<MotionContextValue | null>(null);

const PAUSE_KEY = 'lv:motion-paused';

export function MotionProvider({ children }: { children: ReactNode }) {
  const [tier] = useState<Tier>(() => detectTier());
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [motionPaused, setMotionPausedState] = useState(() => {
    try {
      return localStorage.getItem(PAUSE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const lenisRef = useRef<Lenis | null>(null);
  const [lenis, setLenis] = useState<Lenis | null>(null);

  const setMotionPaused = useCallback((v: boolean) => {
    setMotionPausedState(v);
    try {
      localStorage.setItem(PAUSE_KEY, v ? '1' : '0');
    } catch {
      /* storage unavailable: preference lasts for this visit only */
    }
  }, []);

  // Track OS-level reduced-motion changes live.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Reflect state on <html> so CSS can respond without React re-renders.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('js-motion');
    root.dataset.tier = tier;
    root.dataset.motion = reducedMotion || motionPaused ? 'off' : 'on';
  }, [tier, reducedMotion, motionPaused]);

  // Lenis smooth scrolling: desktop pointer devices only, never with reduced motion.
  useEffect(() => {
    if (reducedMotion || isTouch()) return;
    // loaded on demand: touch devices and reduced-motion visitors never download it
    let cancelled = false;
    let cleanup = () => {};
    import('lenis').then(({ default: LenisCtor }) => {
      if (cancelled) return;
      const instance = new LenisCtor({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
      });
      lenisRef.current = instance;
      setLenis(instance);

      instance.on('scroll', ScrollTrigger.update);
      const tick = (time: number) => instance.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        instance.destroy();
        lenisRef.current = null;
        setLenis(null);
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [reducedMotion]);

  // Refresh trigger positions once webfonts and images have settled layout.
  useEffect(() => {
    let cancelled = false;
    const refresh = () => !cancelled && ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', refresh);
    };
  }, []);

  const scrollTo = useCallback<MotionContextValue['scrollTo']>((target, opts = {}) => {
    const { offset = 0, immediate = false, focus = true } = opts;
    // the target may live in the lazily loaded part of the page: wait for it (up to 4s)
    if (typeof target === 'string' && !document.querySelector(target)) {
      const started = performance.now();
      const retry = () => {
        if (document.querySelector(target)) {
          // let the new sections build their pins before measuring
          window.setTimeout(() => scrollToRef.current(target, opts), 120);
        } else if (performance.now() - started < 4000) window.setTimeout(retry, 50);
      };
      retry();
      return;
    }
    const el: HTMLElement | null =
      typeof target === 'string'
        ? document.querySelector<HTMLElement>(target)
        : typeof target === 'number'
          ? null
          : target;
    // a pinned section moves inside its pin-spacer; the spacer holds the true document position
    const parent = el?.parentElement;
    const posEl = parent?.classList.contains('pin-spacer') ? parent : el;
    const l = lenisRef.current;
    const done = () => {
      if (focus && el instanceof HTMLElement) {
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
    };
    if (l && !immediate) {
      l.scrollTo(posEl ?? (target as number), { offset, duration: 1.4, onComplete: done });
    } else {
      const y =
        typeof target === 'number'
          ? target
          : posEl
            ? posEl.getBoundingClientRect().top + window.scrollY + offset
            : 0;
      window.scrollTo({ top: y, behavior: 'auto' });
      done();
    }
  }, []);

  const scrollToRef = useRef(scrollTo);
  scrollToRef.current = scrollTo;

  const value = useMemo(
    () => ({ tier, reducedMotion, motionPaused, setMotionPaused, scrollTo, lenis }),
    [tier, reducedMotion, motionPaused, setMotionPaused, scrollTo, lenis],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotion() {
  const ctx = useContext(MotionContext);
  if (!ctx) throw new Error('useMotion must be used inside <MotionProvider>');
  return ctx;
}
