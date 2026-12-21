import { useEffect, useSyncExternalStore } from 'react';
import { ScrollTrigger } from '../lib/gsap';
import { SECTIONS, type SectionId } from '../content/site';

/**
 * Tiny external store for "which section is in view".
 * One page-wide ScrollTrigger feeds every subscriber (nav, rail), and React only
 * re-renders when the active section actually changes: never per scroll frame.
 */
let active: SectionId = 'top';
const listeners = new Set<() => void>();
const set = (id: SectionId) => {
  if (id === active) return;
  active = id;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useActiveSection() {
  return useSyncExternalStore(subscribe, () => active, () => active);
}

/**
 * Mount once (in App). The active section is the last one whose top has crossed 55% of the
 * viewport. Pinned sections are measured by their pin-spacer, which holds their real place in
 * the page (the pinned element itself moves while pinned).
 */
export function useActiveSectionTracker() {
  useEffect(() => {
    const evaluate = () => {
      const line = window.innerHeight * 0.55;
      let current: SectionId = 'top';
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        const box = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
        if (box.getBoundingClientRect().top <= line) current = s.id;
      }
      set(current);
    };
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: evaluate, onRefresh: evaluate });
    evaluate();
    return () => st.kill();
  }, []);
}
