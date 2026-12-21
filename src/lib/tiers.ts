/**
 * Device tier decides how much cinema a device gets.
 *  high: full experience (desktop, capable hardware)
 *  mid:  tablets / modest laptops: pins kept but shorter, 720p media, no particles
 *  low:  phones on slow data, Save-Data, low memory or reduced motion: posters, no pins
 * Mobile layout is decided by viewport separately (gsap.matchMedia); tier only
 * decides media weight and optional effects.
 */
export type Tier = 'high' | 'mid' | 'low';

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

export function detectTier(): Tier {
  if (typeof window === 'undefined') return 'mid';
  const nav = navigator as NavigatorExtras;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = nav.connection?.saveData === true;
  const slowNet = /(^|-)2g|3g/.test(nav.connection?.effectiveType ?? '');
  const mem = nav.deviceMemory ?? 8; // unknown (Safari/Firefox) → assume capable
  const cores = nav.hardwareConcurrency ?? 4;
  const width = window.innerWidth;

  if (reduce || saveData || slowNet || mem <= 2) return 'low';
  if (width >= 1024 && mem >= 4 && cores >= 6) return 'high';
  return 'mid';
}

export const isTouch = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: none), (pointer: coarse)').matches;
