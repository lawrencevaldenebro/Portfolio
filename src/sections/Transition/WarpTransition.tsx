import { useRef } from 'react';
import { gsap, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv, PRIORITY } from '../../lib/scene';
import styles from './WarpTransition.module.css';

const FRAMES = 3;
const LABEL = 'ENTERING THE SYSTEM';

/**
 * 02 → 03, rendered in code: a gentle drift into the system.
 * Canvas: soft points of light float slowly toward you (dots, not streaks, and no speed
 * jumps from fast scrolling, so it stays easy on the eyes). DOM: three workflow frames
 * ease forward and fade, the label fades in and out. Seizure-safe: no flashes, flicker or fast brightness changes.
 * Decorative: aria-hidden. Still mode draws one calm frame.
 */
export function WarpTransition() {
  const ref = useRef<HTMLDivElement>(null);
  const env = useSceneEnv();

  useScene(
    ref,
    (root, { still, pin, band, tier }) => {
      const q = gsap.utils.selector(root);
      const canvas = q('canvas')[0] as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      let w = 0;
      let h = 0;
      const size = () => {
        w = root.clientWidth;
        h = root.clientHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      size();

      const count = band === 'mobile' || tier !== 'high' ? 90 : 160;
      const pts = Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: Math.random(),
        hue: Math.random() < 0.18 ? 1 : 0,
      }));
      const state = { speed: 0.0004 };

      const draw = (dt: number) => {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        const fov = Math.min(w, h) * 0.6;
        const v = state.speed * dt * 0.06;
        for (const p of pts) {
          p.z -= v;
          if (p.z <= 0.15) {
            p.x = (Math.random() - 0.5) * 2;
            p.y = (Math.random() - 0.5) * 2;
            p.z = 1;
          }
          const x = cx + (p.x / p.z) * fov * 0.5;
          const y = cy + (p.y / p.z) * fov * 0.5;
          const near = 1 - p.z;
          // fade in from far away and out again before getting close
          const a = Math.min(near * 2.2, (p.z - 0.15) * 3, 1) * 0.55;
          if (a <= 0) continue;
          ctx.fillStyle = p.hue ? `rgba(127,227,240,${a})` : `rgba(148,182,255,${a})`;
          ctx.beginPath();
          ctx.arc(x, y, 0.8 + near * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      if (still) {
        // one calm frame, no loop
        for (let i = 0; i < 12; i++) draw(16);
        return;
      }

      const tick = (_t: number, dt: number) => draw(Math.min(dt, 40));
      let running = false;
      const run = (on: boolean) => {
        if (on === running) return;
        running = on;
        if (on) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      };
      const onResize = () => size();
      window.addEventListener('resize', onResize);

      const frames = q('[data-frame]');
      const label = q('[data-label]')[0];
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: pin ? 'top top' : 'top bottom',
          end: pin ? () => `+=${Math.round(window.innerHeight * 1.2)}` : 'bottom top',
          pin,
          scrub: 1,
          refreshPriority: PRIORITY.automation,
          invalidateOnRefresh: true,
          onToggle: (self) => run(self.isActive),
        },
      });
      tl.fromTo(state, { speed: 0.4 }, { speed: 1, duration: 1, ease: 'sine.inOut' }, 0);
      // frames: ease gently forward and fade, no spinning
      frames.forEach((f, i) => {
        const at = 0.08 + i * 0.22;
        tl.fromTo(f, { scale: 0.55 }, { scale: 1.6, duration: 0.5, ease: 'sine.inOut' }, at)
          .fromTo(f, { opacity: 0 }, { opacity: 0.7, duration: 0.18, ease: 'sine.out' }, at)
          .to(f, { opacity: 0, duration: 0.2, ease: 'sine.in' }, at + 0.3);
      });
      // seizure-safe: the label fades in and out slowly; nothing flashes or flickers
      tl.fromTo(label, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, ease: EASE.settle }, 0.15)
        .to(label, { opacity: 0, y: -12, duration: 0.25, ease: 'sine.in' }, 0.68);

      // first paint so the canvas isn't empty before scroll starts
      draw(16);
      return () => {
        run(false);
        window.removeEventListener('resize', onResize);
      };
    },
    env,
  );

  return (
    <div ref={ref} className={styles.warp} data-pin={env.pin ? '' : undefined} aria-hidden="true">
      <canvas className={styles.canvas} />
      <div className={styles.frames}>
        {Array.from({ length: FRAMES }, (_, i) => (
          <span key={i} className={styles.frame} data-frame data-kind={i % 3}>
            <i />
            <i />
          </span>
        ))}
      </div>
      <p className={styles.label} data-label>
        {LABEL}
      </p>
      <div className={styles.edges} />
    </div>
  );
}
