import { useEffect, useState, type RefObject } from 'react';
import { gsap, ScrollTrigger } from './gsap';
import { useMotion } from '../providers/MotionProvider';
import type { Tier } from './tiers';

export type Band = 'desktop' | 'tablet' | 'mobile';
export type SceneEnv = {
  band: Band;
  tier: Tier;
  /** reduced motion, "Pause motion" or low tier: no pins, no scrubs, content static */
  still: boolean;
  /** desktop or tablet with motion: pinned scenes allowed */
  pin: boolean;
};

const bandOf = (): Band => (window.innerWidth >= 1024 ? 'desktop' : window.innerWidth >= 768 ? 'tablet' : 'mobile');

export function useBand() {
  const [band, setBand] = useState<Band>(bandOf);
  useEffect(() => {
    const a = window.matchMedia('(min-width: 1024px)');
    const b = window.matchMedia('(min-width: 768px)');
    const on = () => setBand(bandOf());
    a.addEventListener('change', on);
    b.addEventListener('change', on);
    return () => {
      a.removeEventListener('change', on);
      b.removeEventListener('change', on);
    };
  }, []);
  return band;
}

export function useSceneEnv(): SceneEnv {
  const { tier, reducedMotion, motionPaused } = useMotion();
  const band = useBand();
  const still = reducedMotion || motionPaused || tier === 'low';
  return { band, tier, still, pin: !still && band !== 'mobile' };
}

/** Pinned scenes refresh in page order: higher = earlier. */
export const PRIORITY = {
  hero: 10,
  about: 9,
  automation: 8,
  capabilities: 7,
  work: 6,
  process: 5,
  experienceFx: 4,
  experience: 3,
  contact: 2,
} as const;

let refreshTimer = 0;
/** Coalesce refresh requests from many sections into one sort + refresh. */
export function queueRefresh() {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, 60);
}

export const fontsReady = (() => {
  let p: Promise<unknown> | null = null;
  return () => (p ??= Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1200))]));
})();

/**
 * Runs a section's GSAP build inside a context once webfonts are in (so line splits are right),
 * rebuilds it when the width changes or the motion environment changes, and reverts everything on unmount.
 * `build` may return a cleanup function for non-GSAP listeners.
 */
export function useScene(
  ref: RefObject<HTMLElement | null>,
  build: (root: HTMLElement, env: SceneEnv) => void | (() => void),
  env: SceneEnv,
) {
  const { band, tier, still, pin } = env;
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let ctx: gsap.Context | null = null;
    let disposed = false;
    let lastWidth = window.innerWidth;
    let timer = 0;
    const run = () => {
      ctx?.revert();
      ctx = gsap.context(() => build(root, { band, tier, still, pin }), root);
      queueRefresh();
    };
    fontsReady().then(() => !disposed && run());
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;
        run();
      }, 200);
    };
    window.addEventListener('resize', onResize);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      ctx?.revert();
    };
    // build is defined inline by each section; its inputs are the env values
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [band, tier, still, pin]);
}
