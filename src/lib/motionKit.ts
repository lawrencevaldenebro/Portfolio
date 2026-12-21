import { gsap, SplitText, EASE } from './gsap';

/** Lines rising through masks. aria:'auto' keeps the sentence readable for screen readers. */
export function splitLines(el: Element | null, type: 'lines' | 'lines,words' | 'lines,words,chars' = 'lines') {
  if (!el) return null;
  return SplitText.create(el, { type, mask: 'lines', aria: 'auto', linesClass: 'split-line', wordsClass: 'split-word' });
}

/**
 * Plays a reveal once the trigger enters (reverses when scrolled back above).
 * Used on mobile / non-pinned layouts, where nothing is scrubbed.
 */
export function revealOnEnter(
  targets: gsap.TweenTarget,
  trigger: Element,
  from: gsap.TweenVars = { yPercent: 110 },
  opts: { start?: string; stagger?: number; duration?: number; delay?: number } = {},
) {
  return gsap.from(targets, {
    ...from,
    duration: opts.duration ?? 1,
    stagger: opts.stagger ?? 0.08,
    delay: opts.delay ?? 0,
    ease: EASE.reveal,
    scrollTrigger: { trigger, start: opts.start ?? 'top 82%', toggleActions: 'play none none reverse' },
  });
}
