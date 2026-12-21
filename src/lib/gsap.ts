/**
 * Single place where GSAP core plugins are registered.
 * Every component imports gsap from here so plugins are always available.
 *
 * Section-specific plugins (DrawSVG, MorphSVG, MotionPath, Flip) are registered
 * in the section modules that use them, so the JS budget only pays for what ships.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase);

/** Motion vocabulary. Names describe intent, not curves. */
export const EASE = {
  /** scene-scale moves and section transitions */
  cine: CustomEase.create('cine', '0.7,0,0.2,1'),
  /** masked text and image reveals */
  reveal: 'expo.out',
  /** elements arriving at rest */
  settle: 'power3.out',
  /** hover / pointer feedback */
  hover: 'power2.out',
  /** scrubbed tweens: let scroll be the easing */
  linear: 'none',
} as const;

export const DUR = {
  fast: 0.2,
  base: 0.45,
  slow: 0.9,
  reveal: 1.1,
  scene: 1.4,
} as const;

gsap.defaults({ ease: EASE.settle, duration: DUR.base });

ScrollTrigger.config({
  // Mobile URL-bar show/hide must not trigger a full refresh (prevents jumps).
  ignoreMobileResize: true,
});

/** Media queries shared by every section's gsap.matchMedia() call. */
export const MQ = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  tablet: '(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const;

export type MQConditions = { [K in keyof typeof MQ]: boolean };

export { gsap, ScrollTrigger, SplitText, useGSAP };
