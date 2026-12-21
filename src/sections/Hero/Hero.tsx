import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Section } from '../../components/Section';
import { MagneticButton } from '../../components/ui/MagneticButton';
import { ScrubVideo, type ScrubVideoHandle } from '../../components/media/ScrubVideo';
import { LoopVideo } from '../../components/media/LoopVideo';
import { ParticleField } from '../../components/fx/ParticleField';
import { Portal, animatePortal } from '../../components/fx/Portal';
import { Corridor, animateCorridor } from '../../components/fx/Corridor';
import { PRIORITY } from '../../lib/scene';
import { SITE } from '../../content/site';
import { useMotion } from '../../providers/MotionProvider';
import { useLocalTime } from '../../hooks/useLocalTime';
import { gsap, ScrollTrigger, SplitText, EASE } from '../../lib/gsap';
import type { Tier } from '../../lib/tiers';
import styles from './Hero.module.css';

/**
 * How the hero behaves on this device:
 * - pinned-desktop: 250vh pin, 1080p (720p on mid tier) scrubbed video, particles, mouse parallax
 * - pinned-tablet:  180vh pin, 720p scrubbed video
 * - flow:           mobile, no pin, autoplay 9:16 loop + time-based text intro
 * - static:         reduced motion, "Pause motion", or low tier: poster, everything visible
 */
type Mode = 'pinned-desktop' | 'pinned-tablet' | 'flow' | 'static';

const VIDEO_FPS = 32;

/**
 * The hero scene is rendered in code (corridor + portal), driven by ScrollTrigger.
 * Optional extra: set these to layer a rendered clip under the code scene (scrubbed on
 * desktop/tablet, looped on mobile). null = pure code scene, no video download at all.
 */
const HERO_VIDEO: { desktop: string; tablet: string; mobile: string } | null = null;

function useWidthBand() {
  const get = () => (window.innerWidth >= 1024 ? 'desktop' : window.innerWidth >= 768 ? 'tablet' : 'mobile');
  const [band, setBand] = useState<'desktop' | 'tablet' | 'mobile'>(get);
  useEffect(() => {
    const a = window.matchMedia('(min-width: 1024px)');
    const b = window.matchMedia('(min-width: 768px)');
    const on = () => setBand(get());
    a.addEventListener('change', on);
    b.addEventListener('change', on);
    return () => {
      a.removeEventListener('change', on);
      b.removeEventListener('change', on);
    };
  }, []);
  return band;
}

function pickMode(band: string, tier: Tier, still: boolean): Mode {
  if (still || tier === 'low') return 'static';
  if (band === 'desktop') return 'pinned-desktop';
  if (band === 'tablet') return 'pinned-tablet';
  return 'flow';
}

export function Hero() {
  const { tier, reducedMotion, motionPaused, scrollTo } = useMotion();
  const time = useLocalTime();
  const band = useWidthBand();
  const mode = pickMode(band, tier, reducedMotion || motionPaused);
  const pinned = mode === 'pinned-desktop' || mode === 'pinned-tablet';

  const rootRef = useRef<HTMLElement>(null);
  const scrubRef = useRef<ScrubVideoHandle>(null);
  const introDone = useRef(false);

  const devSrc = import.meta.env.DEV ? new URLSearchParams(location.search).get('heroSrc') : null;
  const video = devSrc ? { desktop: devSrc, tablet: devSrc, mobile: devSrc } : HERO_VIDEO;
  const videoSrc = !pinned || !video ? null : mode === 'pinned-desktop' && tier === 'high' ? video.desktop : video.tablet;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (mode === 'static') {
      introDone.current = true;
      return;
    }

    let ctx: gsap.Context | null = null;
    let disposed = false;
    let lastWidth = window.innerWidth;
    let resizeTimer = 0;

    const build = () => {
      ctx?.revert();
      // landed part-way down (reload, deep link): no intro. Must be decided before the
      // scroll timeline records its start values, or the two fight over the same letters.
      if (window.scrollY > 2) introDone.current = true;
      ctx = gsap.context(() => {
        const q = gsap.utils.selector(root);
        const one = (sel: string) => q(sel)[0] as HTMLElement;

        const nameSplit = SplitText.create(q('[data-name-line]'), {
          type: 'lines,chars',
          mask: 'lines',
          charsClass: 'split-char',
          linesClass: 'split-line',
          aria: 'auto',
        });
        const headSplit = SplitText.create(one('[data-headline]'), { type: 'lines', mask: 'lines', aria: 'auto', linesClass: 'split-line' });
        const supportSplit = SplitText.create(one('[data-support]'), { type: 'lines', mask: 'lines', aria: 'auto', linesClass: 'split-line' });
        root.dataset.ready = '';

        const stage = one('[data-stage]');
        const hair = one('[data-hairline]');
        const titleWrap = one('[data-title]');
        const titleLine = one('[data-title-line]');
        const meta = one('[data-meta]');
        const hint = one('[data-hint]');
        const ctas = q('[data-cta]');

        // ---- Load intro (time-based) -------------------------------------
        const intro = gsap.timeline({
          delay: 0.15,
          onComplete: () => {
            introDone.current = true;
          },
        });
        intro
          .fromTo(hair, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.6, ease: EASE.cine })
          .fromTo(
            stage,
            { clipPath: 'inset(50% 0% 50% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.0, ease: EASE.cine },
          )
          .to(hair, { opacity: 0, duration: 0.3 }, '<0.25')
          .from(nameSplit.chars, { yPercent: 110, stagger: 0.035, duration: 1.1, ease: EASE.reveal }, '<0.1')
          .fromTo(
            titleWrap,
            { clipPath: 'inset(0% 100% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: EASE.cine },
            '<0.45',
          )
          .fromTo(titleLine, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: EASE.cine }, '<')
          .to(titleLine, { opacity: 0, duration: 0.4 }, '>-0.1')
          .from(meta, { opacity: 0, y: 12, duration: 0.6 }, '<-0.6')
          // the gateway powers up as the stage opens
          .from(one('[data-portal]'), { scale: 0.72, opacity: 0, duration: 1.6, ease: EASE.reveal }, 0.95);

        if (mode === 'flow') {
          intro
            .from(headSplit.lines, { yPercent: 110, stagger: 0.09, duration: 1, ease: EASE.reveal }, '<0.1')
            .from(supportSplit.lines, { yPercent: 110, stagger: 0.06, duration: 0.9, ease: EASE.reveal }, '<0.25')
            .from(ctas, { opacity: 0, y: 24, stagger: 0.08, duration: 0.7 }, '<0.3');
        } else {
          intro.from(hint, { opacity: 0, duration: 0.6 }, '<0.2');
        }
        if (introDone.current) intro.progress(1);

        // ambient motion of the code scene (rings, streams, corridor dolly)
        const portalFx = animatePortal(root);
        const corridorFx = animateCorridor(root);

        if (!pinned) return;

        // ---- Pinned scroll scene (single master timeline) ------------------
        const desktop = mode === 'pinned-desktop';
        const proxy = { p: 0 };
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * (desktop ? 1.5 : 0.8))}`,
            pin: true,
            scrub: desktop ? 0.6 : 0.4,
            refreshPriority: PRIORITY.hero,
            invalidateOnRefresh: true,
            onUpdate(self) {
              if (!introDone.current && self.progress > 0.002) intro.progress(1);
            },
          },
        });

        // video + slow push for the whole scene
        // scroll drives the scene: the dolly and data streams accelerate as you move in
        const drive = () => {
          scrubRef.current?.setProgress(proxy.p);
          portalFx.setSpeed(1 + proxy.p * 3.5);
          corridorFx.setSpeed(1 + proxy.p * 5);
        };
        tl.to(proxy, { p: 1, duration: 1, onUpdate: drive }, 0)
          .fromTo(one('[data-stage-inner]'), { scale: 1 }, { scale: 1.06, duration: 1 }, 0)
          .to(hint, { opacity: 0, duration: 0.05 }, 0);
        if (desktop) tl.fromTo(one('[data-particles]'), { yPercent: 0 }, { yPercent: -14, duration: 1 }, 0);

        // A · 0 → 0.30: the name drifts up and settles
        tl.to(one('[data-name-block]'), { yPercent: -18, scale: 0.92, duration: 0.3 }, 0).to(
          one('[data-name]'),
          { letterSpacing: '-0.035em', duration: 0.3 },
          0,
        );

        // B · 0.30 → 0.60: name exits through the top mask, headline rises line by line
        tl.to(nameSplit.chars, { yPercent: -110, stagger: { amount: 0.08 }, duration: 0.12, ease: 'power2.in' }, 0.3)
          .to([meta, titleWrap], { opacity: 0, duration: 0.08 }, 0.3)
          .fromTo(headSplit.lines, { yPercent: 110 }, { yPercent: 0, stagger: 0.07, duration: 0.14, ease: EASE.settle }, 0.4);

        // C · 0.60 → 0.88: supporting copy and calls to action
        tl.fromTo(
          supportSplit.lines,
          { yPercent: 110 },
          { yPercent: 0, stagger: 0.03, duration: 0.12, ease: EASE.settle },
          0.6,
        ).fromTo(ctas, { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.03, duration: 0.12, ease: EASE.settle }, 0.72);

        // the gateway: the camera closes in, the core powers up, then we pass through it at D
        const portal = one('[data-portal]');
        const layer = (n: string) => q(`[data-portal] [data-layer="${n}"]`);
        const svgO = { svgOrigin: '300 300' };
        // the corridor pushes in toward the vanishing point
        tl.fromTo(one('[data-corridor]'), { scale: 1 }, { scale: 1.6, duration: 1, ease: 'power1.in' }, 0);
        // rings open in depth: outer layers fly past the camera first
        tl.fromTo(layer('text'), { scale: 1, opacity: 1, ...svgO }, { scale: 2.6, opacity: 0, duration: 0.5, ...svgO }, 0)
          .fromTo(layer('dial'), { scale: 1, opacity: 1, ...svgO }, { scale: 2.2, opacity: 0, duration: 0.7, ...svgO }, 0.05)
          .fromTo(layer('orbit'), { scale: 1, ...svgO }, { scale: 1.9, duration: 0.8, ...svgO }, 0.1)
          .fromTo(layer('segments'), { scale: 1, ...svgO }, { scale: 1.7, duration: 0.78, ...svgO }, 0.1)
          .fromTo(layer('streams'), { scale: 1.1, opacity: 0.5, ...svgO }, { scale: 0.85, opacity: 1, duration: 0.8, ...svgO }, 0)
          .fromTo(layer('inner'), { scale: 1, ...svgO }, { scale: 1.3, duration: 0.88, ...svgO }, 0);
        tl.fromTo(portal, { scale: 1 }, { scale: 1.35, duration: 0.88 }, 0)
          .fromTo(one('[data-portal-core]'), { opacity: 0.55 }, { opacity: 1, duration: 0.28 }, 0.6)
          .to(portal, { scale: 3.4, opacity: 0, duration: 0.1, ease: 'power2.in' }, 0.88);

        // D · 0.88 → 1.0: the portal blooms, the scene settles into ink, the signal line drops
        tl.fromTo(one('[data-bloom]'), { opacity: 0, scale: 0.6 }, { opacity: 0.6, scale: 1, duration: 0.08 }, 0.88)
          .to(one('[data-bloom]'), { opacity: 0, duration: 0.04 }, 0.96)
          .fromTo(one('[data-ink]'), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.9)
          .fromTo(one('[data-seam]'), { scaleY: 0 }, { scaleY: 1, duration: 0.12 }, 0.88);

        // keyboard users tabbing to a CTA that hasn't revealed yet: jump to where it's visible
        const onFocusIn = (e: FocusEvent) => {
          const st = tl.scrollTrigger;
          if (!st || !(e.target as HTMLElement).closest('[data-cta]')) return;
          if (st.progress < 0.84) scrollTo(st.start + (st.end - st.start) * 0.9, { immediate: true, focus: false });
        };
        root.addEventListener('focusin', onFocusIn);

        // desktop: subtle mouse parallax on the type layer
        let offPointer = () => {};
        if (desktop) {
          const layer = one('[data-parallax]');
          const qx = gsap.quickTo(layer, 'x', { duration: 0.9, ease: EASE.hover });
          const qy = gsap.quickTo(layer, 'y', { duration: 0.9, ease: EASE.hover });
          // the portal leans toward the cursor and a light follows it; close to the core it flares
          const portalEl = one('[data-portal]');
          const glow = one('[data-cursor-glow]');
          gsap.set(portalEl, { transformPerspective: 900 });
          const tiltX = gsap.quickTo(portalEl, 'rotationX', { duration: 1.2, ease: EASE.hover });
          const tiltY = gsap.quickTo(portalEl, 'rotationY', { duration: 1.2, ease: EASE.hover });
          const gx = gsap.quickTo(glow, 'x', { duration: 0.6, ease: EASE.hover });
          const gy = gsap.quickTo(glow, 'y', { duration: 0.6, ease: EASE.hover });
          const gs = gsap.quickTo(glow, 'scale', { duration: 0.8, ease: EASE.hover });
          const core = one('[data-portal-core]');
          const onMove = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            qx((e.clientX / window.innerWidth - 0.5) * -16);
            qy((e.clientY / window.innerHeight - 0.5) * -16);
            const r = portalEl.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
            const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
            tiltY(gsap.utils.clamp(-1, 1, dx) * 14);
            tiltX(gsap.utils.clamp(-1, 1, dy) * -14);
            gx(e.clientX);
            gy(e.clientY);
            const near = Math.max(0, 1 - Math.hypot(dx, dy));
            gs(0.6 + near * 1.2);
            gsap.to(core, { filter: `brightness(${1 + near * 0.9})`, duration: 0.5, overwrite: 'auto' });
          };
          window.addEventListener('pointermove', onMove);
          offPointer = () => window.removeEventListener('pointermove', onMove);
        }

        if (import.meta.env.DEV) (window as unknown as { __hero: unknown }).__hero = { tl, intro, scrub: scrubRef };

        return () => {
          root.removeEventListener('focusin', onFocusIn);
          offPointer();
        };
      }, root);
    };

    // wait for webfonts (max 1.2s) so line splits match the final layout; until then
    // CSS holds the scene on its opening frame (black, stage closed)
    const fontsReady = Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1200))]);
    fontsReady.then(() => {
      if (disposed) return;
      build();
      ScrollTrigger.refresh();
    });

    // width changes re-split lines: rebuild with the intro already finished
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;
        introDone.current = true;
        build();
      }, 200);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      delete root.dataset.ready;
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      ctx?.revert();
    };
  }, [mode, pinned, scrollTo]);

  const go = (target: string) => (e: MouseEvent) => {
    e.preventDefault();
    scrollTo(target);
  };

  return (
    <Section
      ref={rootRef}
      id="top"
      labelledBy="hero-name"
      surface="ink-0"
      fullHeight
      className={styles.hero}
      data-mode={mode}
    >
      <div className={styles.stage} data-stage aria-hidden="true">
        <div className={styles.stageInner} data-stage-inner>
          <Corridor />
          {video &&
            (band === 'mobile' ? (
              <LoopVideo src={video.mobile} poster="/posters/hero-mobile.webp" playing={mode === 'flow'} className={styles.video} />
            ) : (
              videoSrc && (
                <ScrubVideo ref={scrubRef} src={videoSrc} poster="/posters/hero.webp" fps={VIDEO_FPS} mediaKey="hero" className={styles.video} />
              )
            ))}
        </div>
        {mode === 'pinned-desktop' && (
          <div className={styles.particles} data-particles>
            <ParticleField active className={styles.canvas} />
          </div>
        )}
        <div className={styles.scrim} />
        <Portal className={styles.portal} />
        <div className={styles.bloom} data-bloom />
        {mode === 'pinned-desktop' && <div className={styles.cursorGlow} data-cursor-glow />}
        <div className={styles.ink} data-ink />
      </div>
      <div className={styles.hairline} data-hairline aria-hidden="true" />
      <div className={styles.seam} data-seam aria-hidden="true" />

      <div className={`container ${styles.content}`}>
        <div className={styles.parallax} data-parallax>
          <div className={styles.slides}>
            <div className={styles.slideName} data-name-block>
              <p className={`t-label ${styles.meta}`} data-meta>
                {SITE.locationShort} · <span className="t-mono">{time}</span> {SITE.timezoneLabel}
              </p>
              <h1 id="hero-name" className={`t-display-xxl ${styles.name}`} data-name>
                <span className={styles.nameLine} data-name-line data-split-host>
                  {SITE.firstName}
                </span>{' '}
                <span className={styles.nameLine} data-name-line data-split-host>
                  {SITE.lastName}
                </span>
                <span className="sr-only">, {SITE.title}</span>
              </h1>
              <p className={`t-label ${styles.title}`} data-title aria-hidden="true">
                {SITE.title}
                <span className={styles.titleLine} data-title-line />
              </p>
            </div>

            <div className={styles.slideMessage}>
              <h2 className={`t-display-xl ${styles.headline}`} data-headline data-split-host>
                Building Digital Experiences. <em>Automating Growth.</em>
              </h2>
              <p className={`t-body-l ${styles.support}`} data-support data-split-host>
                I'm Lawrence Valdenebro, a Marketing Automation &amp; Funnel Specialist focused on building intelligent
                digital systems that turn opportunities into structured growth.
              </p>
              <div className={styles.ctas}>
                <span data-cta>
                  <MagneticButton as="a" href="#work" size="md" onClick={go('#work')}>
                    Explore My Work
                  </MagneticButton>
                </span>
                <span data-cta>
                  <MagneticButton as="a" href="#contact" variant="ghost" size="md" onClick={go('#contact')}>
                    Let's Connect
                  </MagneticButton>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className={`t-label ${styles.hint}`} data-hint aria-hidden="true">
        <span>Scroll</span>
        <span className={styles.hintLine} />
      </p>
    </Section>
  );
}
