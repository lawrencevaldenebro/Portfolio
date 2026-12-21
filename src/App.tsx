import { lazy, Suspense, useEffect } from 'react';
import { MotionProvider, useMotion } from './providers/MotionProvider';
import { useActiveSectionTracker } from './hooks/useActiveSection';
import { SkipLink } from './components/layout/SkipLink';
import { Nav } from './components/layout/Nav';
import { SignalRail } from './components/layout/SignalRail';
import { Grain } from './components/fx/Grain';
import { Hero } from './sections/Hero/Hero';

const BelowFold = lazy(() => import('./sections/BelowFold'));
const FooterLazy = lazy(() => import('./components/layout/Footer').then((m) => ({ default: m.Footer })));

/** lands a /#section deep link once the late sections have mounted and been measured */
function useDeepLink() {
  const { scrollTo } = useMotion();
  useEffect(() => {
    const go = (e: Event) => scrollTo((e as CustomEvent<string>).detail, { immediate: true });
    window.addEventListener('lv:deeplink', go);
    return () => window.removeEventListener('lv:deeplink', go);
  }, [scrollTo]);
}

function Page() {
  useActiveSectionTracker();
  useDeepLink();
  return (
    <>
      <SkipLink />
      <Nav />
      <SignalRail />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Suspense fallback={<div className="below-fold-pending" aria-busy="true" />}>
          <BelowFold />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <FooterLazy />
      </Suspense>
      <Grain />
    </>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <Page />
    </MotionProvider>
  );
}
