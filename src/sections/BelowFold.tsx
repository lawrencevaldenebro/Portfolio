import { useEffect } from 'react';
import { Intro } from './Intro/Intro';
import { WarpTransition } from './Transition/WarpTransition';
import { SkylineTransition } from './Transition/SkylineTransition';
import { ToolMarquee } from './Marquee/ToolMarquee';
import { Capabilities } from './Capabilities/Capabilities';
import { Work } from './Work/Work';
import { Process } from './Process/Process';
import { Experience } from './Experience/Experience';
import { Contact } from './Contact/Contact';
import { ScrollTrigger } from '../lib/gsap';

/**
 * Everything after the hero, in its own chunk (with the SVG plugins it needs), so the first
 * screen parses less JavaScript. App starts loading it as soon as the page renders.
 */
export default function BelowFold() {
  // a deep link such as /#contact can only land once these sections exist and pins are measured
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id || !/^[\w-]+$/.test(id) || id === 'top' || id === 'main') return;
    // jump once pin measurements have settled: no further refresh for 300ms (cap at 4s)
    let settle = 0;
    const jump = () => {
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      window.clearTimeout(settle);
      window.clearTimeout(cap);
      window.dispatchEvent(new CustomEvent('lv:deeplink', { detail: `#${id}` }));
    };
    const onRefresh = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(jump, 300);
    };
    ScrollTrigger.addEventListener('refresh', onRefresh);
    const cap = window.setTimeout(jump, 4000);
    return () => {
      window.clearTimeout(settle);
      window.clearTimeout(cap);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
    };
  }, []);

  return (
    <>
      <Intro />
      <WarpTransition />
      <Capabilities />
      <ToolMarquee />
      <Work />
      <Process />
      <SkylineTransition />
      <Experience />
      <Contact />
    </>
  );
}
