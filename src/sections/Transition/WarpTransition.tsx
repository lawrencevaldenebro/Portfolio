import { useRef } from 'react';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { gsap, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv, PRIORITY } from '../../lib/scene';
import styles from './WarpTransition.module.css';

gsap.registerPlugin(ScrambleTextPlugin);

const FRAMES = 7;
const LABEL = 'ENTERING THE SYSTEM';

/**
 * 02 → 03, rendered in code: a flythrough into the system.
 * Canvas: data points streak past; their speed follows scroll progress AND scroll velocity,
 * so flicking the wheel punches you forward. DOM: workflow frames rush toward the camera,
 * the label decodes, then the light at the end blooms into the next section.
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

      const count = band === 'mobile' || tier !== 'high' ? 220 : 420;
      const pts = Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: Math.random(),
        hue: Math.random() < 0.18 ? 1 : 0,
      }));
      const state = { speed: 0.004, kick: 0, glow: 0 };

      const draw = (dt: number) => {
        ctx.fillStyle = 'rgba(3,5,9,0.35)';
        ctx.fillRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        const fov = Math.min(w, h) * 0.6;
        const v = (state.speed + state.kick) * dt;
        ctx.lineCap = 'round';
        for (const p of pts) {
          const z0 = p.z;
          p.z -= v;
          if (p.z <= 0.02) {
            p.x = (Math.random() - 0.5) * 2;
            p.y = (Math.random() - 0.5) * 2;
            p.z = 1;
            continue;
          }
          const x1 = cx + (p.x / z0) * fov * 0.5;
          const y1 = cy + (p.y / z0) * fov * 0.5;
          const x2 = cx + (p.x / p.z) * fov * 0.5;
          const y2 = cy + (p.y / p.z) * fov * 0.5;
          const a = Math.min(1, (1 - p.z) * 1.4);
          ctx.strokeStyle = p.hue ? `rgba(127,227,240,${a})` : `rgba(91,140,255,${a * 0.85})`;
          ctx.lineWidth = Math.max(0.6, (1 - p.z) * 2.4);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        if (state.glow > 0.01) {
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.6);
          g.addColorStop(0, `rgba(238,242,248,${0.9 * state.glow})`);
          g.addColorStop(0.25, `rgba(91,140,255,${0.45 * state.glow})`);
          g.addColorStop(1, 'rgba(3,5,9,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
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
      const kickTo = gsap.quickTo(state, 'kick', { duration: 0.5, ease: 'power3.out' });
      const onResize = () => size();
      window.addEventListener('resize', onResize);

      const frames = q('[data-frame]');
      const label = q('[data-label]')[0];
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: pin ? 'top top' : 'top bottom',
          end: pin ? () => `+=${Math.round(window.innerHeight * 1.5)}` : 'bottom top',
          pin,
          scrub: 0.5,
          refreshPriority: PRIORITY.automation,
          invalidateOnRefresh: true,
          onToggle: (self) => run(self.isActive),
          onUpdate: (self) => kickTo(Math.min(0.05, Math.abs(self.getVelocity()) / 60000)),
        },
      });
      tl.fromTo(state, { speed: 0.003 }, { speed: 0.02, duration: 1, ease: 'power2.in' }, 0);
      // frames: each one starts tiny at the vanishing point and rushes past the camera
      frames.forEach((f, i) => {
        const at = (i / FRAMES) * 0.7;
        tl.fromTo(f, { scale: 0.05, rotation: i % 2 ? -8 : 8 }, { scale: 5, rotation: 0, duration: 0.45, ease: 'power2.in' }, at)
          .fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.08 }, at)
          .to(f, { opacity: 0, duration: 0.1 }, at + 0.35);
      });
      tl.fromTo(label, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.15, ease: EASE.settle }, 0.15)
        .to(label, { duration: 0.3, scrambleText: { text: LABEL, chars: '01<>/#_', speed: 0.5 } }, 0.15)
        .to(label, { scale: 3, opacity: 0, letterSpacing: '0.6em', duration: 0.2, ease: 'power2.in' }, 0.72)
        .to(state, { glow: 1, duration: 0.15, ease: 'power2.in' }, 0.82)
        .to(state, { glow: 0, duration: 0.03 }, 0.97);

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
