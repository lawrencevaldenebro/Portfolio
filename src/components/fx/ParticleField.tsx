import { useEffect, useRef } from 'react';

type Props = {
  active: boolean;
  count?: number;
  className?: string;
};

type P = { x: number; y: number; z: number; vx: number; vy: number; tw: number; cyan: boolean };

/**
 * Atmospheric dust in the light: a 2D canvas (no WebGL), ≤150 motes, DPR ≤ 1.5.
 * Near motes are bigger, brighter and faster (depth parallax).
 * Stops completely when off screen, when the tab is hidden, or when `active` is false.
 */
export function ParticleField({ active, count = 120, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !active) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const n = Math.min(count, 150);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    const ps: P[] = [];

    const seed = (p?: P): P => {
      const z = 0.25 + Math.random() * 0.75;
      const q = p ?? ({} as P);
      q.x = Math.random() * w;
      q.y = p ? h + 10 : Math.random() * h;
      q.z = z;
      q.vx = (Math.random() - 0.5) * 6 * z;
      q.vy = -(4 + Math.random() * 10) * z;
      q.tw = Math.random() * Math.PI * 2;
      q.cyan = Math.random() < 0.06;
      return q;
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!ps.length) for (let i = 0; i < n; i++) ps.push(seed());
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.tw += dt * (0.6 + p.z);
        if (p.y < -10 || p.x < -10 || p.x > w + 10) seed(p);
        const a = (0.15 + 0.45 * p.z) * (0.65 + 0.35 * Math.sin(p.tw));
        ctx.fillStyle = p.cyan ? `rgba(127,227,240,${a})` : `rgba(170,196,255,${a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 0.4 + p.z * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      schedule();
    };
    const schedule = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) schedule();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(canvas);
    const onVis = () => schedule();
    document.addEventListener('visibilitychange', onVis);
    resize();
    schedule();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      ctx.clearRect(0, 0, w, h);
    };
  }, [active, count]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
