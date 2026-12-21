import { useRef } from 'react';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Section } from '../../components/Section';
import { CAPABILITIES } from '../../content/capabilities';
import { gsap, ScrollTrigger, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv, PRIORITY } from '../../lib/scene';
import { splitLines, revealOnEnter } from '../../lib/motionKit';
import styles from './Capabilities.module.css';

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin);

/** Workflow-canvas layout: an orthogonal flow, the way a GHL workflow reads. */
const NODES = [
  { x: 130, y: 90 },
  { x: 420, y: 90 },
  { x: 420, y: 280 },
  { x: 690, y: 280 },
  { x: 690, y: 470 },
  { x: 130, y: 470 },
];
const W = 180;
const H = 56;
const EDGES = ['M220 90 H330', 'M420 118 V252', 'M510 280 H600', 'M690 308 V442', 'M600 470 H220'];
/** decorative branch: an if/else split off the automation step */
const BRANCH = 'M330 280 H160 V442';

/**
 * §03 The Circuit. Desktop: pinned; a lead travels the system node by node: the edge draws,
 * a pulse runs along it, the node pings and its panel swaps in. All six panels stay in the
 * accessibility tree (opacity only), so the list reads normally with a screen reader.
 * Tablet / mobile: a vertical list on a drawn rail.
 */
export function Capabilities() {
  const ref = useRef<HTMLElement>(null);
  const env = useSceneEnv();
  const pinned = env.pin && env.band === 'desktop';

  useScene(
    ref,
    (root, { still }) => {
      const q = gsap.utils.selector(root);
      if (still) return;
      const items = q('[data-cap]');

      if (!pinned) {
        items.forEach((el) => {
          const title = splitLines(el.querySelector('[data-cap-title]'));
          if (title) revealOnEnter(title.lines, el);
          revealOnEnter(el.querySelectorAll('[data-port]'), el, { opacity: 0, x: -12 }, { stagger: 0.05, delay: 0.15 });
        });
        gsap.fromTo(q('[data-list-rail]'), { scaleY: 0 }, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: q('[data-list]')[0], start: 'top 70%', end: 'bottom 70%', scrub: true },
        });
        return;
      }

      const nodes = q('[data-node]');
      const rects = q('[data-node] rect');
      const pings = q('[data-ping]');
      const edges = q('[data-edge-live]') as unknown as SVGPathElement[];
      const pulse = q('[data-pulse]')[0];
      const titles = items.map((el) => splitLines(el.querySelector('[data-cap-title]')));
      const ports = items.map((el) => el.querySelectorAll('[data-port]'));
      const counter = q('[data-counter]')[0];
      const flows = q('[data-edge-flow]');

      // packets: once an edge is lit, data keeps flowing along it (loops pause off-screen)
      gsap.set(flows, { opacity: 0 });
      const flowLoop = gsap.fromTo(flows, { strokeDashoffset: 0 }, { strokeDashoffset: -48, duration: 1.1, ease: 'none', repeat: -1, paused: true });
      ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? flowLoop.play() : flowLoop.pause()) });

      // opening state: step 1 active
      gsap.set(nodes, { opacity: 0.35 });
      gsap.set(nodes[0], { opacity: 1 });
      gsap.set(rects[0], { attr: { stroke: '#5B8CFF' } });
      gsap.set(edges, { drawSVG: '0%' });
      gsap.set(pulse, { opacity: 0 });
      items.forEach((el, i) => {
        if (i === 0) return;
        gsap.set(el, { opacity: 0 });
        if (titles[i]) gsap.set(titles[i]!.lines, { yPercent: 110 });
        gsap.set(ports[i], { opacity: 0, x: -12 });
      });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 3.2)}`,
          pin: true,
          scrub: 0.6,
          refreshPriority: PRIORITY.capabilities,
          invalidateOnRefresh: true,
        },
      });

      for (let i = 0; i < CAPABILITIES.length; i++) {
        // the lead travels to the next node
        if (i < EDGES.length) {
          const at = i + 0.4;
          tl.fromTo(edges[i], { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5, ease: EASE.cine }, at)
            .set(pulse, { opacity: 1 }, at)
            .to(pulse, { motionPath: { path: edges[i], align: edges[i], alignOrigin: [0.5, 0.5] }, duration: 0.5, ease: EASE.cine }, at)
            .set(pulse, { opacity: 0 }, at + 0.5)
            .to(flows[i], { opacity: 1, duration: 0.15 }, at + 0.45);
        }
        if (i === 0) continue;
        const t = i;
        // focus moves: previous node dims, this one lights and pings
        tl.to(nodes[i - 1], { opacity: 0.35, duration: 0.15 }, t)
          .to(rects[i - 1], { attr: { stroke: 'rgba(148,182,255,0.24)' }, duration: 0.15 }, t)
          .to(nodes[i], { opacity: 1, duration: 0.15 }, t)
          .to(rects[i], { attr: { stroke: '#5B8CFF' }, duration: 0.15 }, t)
          .fromTo(pings[i], { scale: 0.6, opacity: 0.9, svgOrigin: `${NODES[i].x} ${NODES[i].y}` }, { scale: 1.9, opacity: 0, duration: 0.4, svgOrigin: `${NODES[i].x} ${NODES[i].y}` }, t + 0.02);
        // panel swap: the old title leaves upward, the new one rises in
        if (titles[i - 1]) tl.to(titles[i - 1]!.lines, { yPercent: -110, duration: 0.15, ease: 'power2.in' }, t - 0.1);
        tl.to(ports[i - 1], { opacity: 0, x: 12, stagger: 0.01, duration: 0.1 }, t - 0.1)
          .to(items[i - 1], { opacity: 0, duration: 0.05 }, t + 0.05)
          .to(items[i], { opacity: 1, duration: 0.01 }, t);
        if (titles[i]) tl.to(titles[i]!.lines, { yPercent: 0, duration: 0.2, ease: EASE.settle }, t + 0.05);
        tl.to(ports[i], { opacity: 1, x: 0, stagger: 0.03, duration: 0.15, ease: EASE.settle }, t + 0.12);
        if (counter) tl.to(counter, { yPercent: (-100 * i) / CAPABILITIES.length, duration: 0.2, ease: EASE.cine }, t);
      }
      tl.to({}, { duration: 0.6 }, CAPABILITIES.length - 1);
    },
    env,
  );

  return (
    <Section
      ref={ref}
      id="capabilities"
      labelledBy="capabilities-title"
      surface="ink-0"
      className={styles.caps}
      data-pinned={pinned ? '' : undefined}
    >
      <div className={`container ${styles.inner}`}>
        <header className={styles.head}>
          <p className="t-label">
            <span className={styles.index}>03</span> / What I Build
          </p>
          <h2 id="capabilities-title" className={`t-display-l ${styles.title}`}>
            What I Build
          </h2>
          <p className={styles.sub}>Six capabilities, connected in the order a lead travels through them.</p>
        </header>

        <div className={styles.stage}>
          <svg className={styles.graph} viewBox="0 0 820 560" aria-hidden="true">
            <defs>
              <pattern id="cap-dots" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="1" fill="rgba(148,182,255,0.14)" />
              </pattern>
            </defs>
            <rect width="820" height="560" fill="url(#cap-dots)" />
            <path d={BRANCH} className={styles.branch} />
            <g transform="translate(230 280) rotate(45)">
              <rect x="-9" y="-9" width="18" height="18" className={styles.diamond} />
            </g>
            <text x="246" y="268" className={styles.branchLabel}>
              IF / ELSE
            </text>
            {EDGES.map((d, i) => (
              <g key={i}>
                <path d={d} className={styles.edgeBase} />
                <path d={d} className={styles.edgeLive} data-edge-live />
                <path d={d} className={styles.edgeFlow} data-edge-flow />
              </g>
            ))}
            {CAPABILITIES.map((c, i) => {
              const n = NODES[i];
              return (
                <g key={c.id} data-node>
                  <circle cx={n.x} cy={n.y} r="60" className={styles.ping} data-ping />
                  <rect x={n.x - W / 2} y={n.y - H / 2} width={W} height={H} rx="6" className={styles.node} stroke="rgba(148,182,255,0.24)" />
                  <circle cx={n.x - W / 2} cy={n.y} r="3.5" className={styles.port} />
                  <circle cx={n.x + W / 2} cy={n.y} r="3.5" className={styles.port} />
                  <text x={n.x - W / 2 + 14} y={n.y - 6} className={styles.nodeIndex}>
                    {String(i + 1).padStart(2, '0')} · {c.verb.toUpperCase()}
                  </text>
                  <text x={n.x - W / 2 + 14} y={n.y + 14} className={styles.nodeTitle}>
                    {c.title}
                  </text>
                </g>
              );
            })}
            <circle r="6" className={styles.pulse} data-pulse />
          </svg>

          <div className={styles.panels}>
            {pinned && (
              <p className={`t-label ${styles.counter}`} aria-hidden="true">
                <span className={styles.counterWin}>
                  <span className={styles.counterReel} data-counter>
                    {CAPABILITIES.map((_, i) => (
                      <span key={i}>{String(i + 1).padStart(2, '0')}</span>
                    ))}
                  </span>
                </span>
                <span>/ 06</span>
              </p>
            )}
            <span className={styles.listRail} data-list-rail aria-hidden="true" />
            <ol className={styles.list} data-list>
              {CAPABILITIES.map((c, i) => (
                <li key={c.id} className={styles.cap} data-cap>
                  <p className={`t-label ${styles.verb}`}>
                    <span className={styles.dot} aria-hidden="true" />
                    {String(i + 1).padStart(2, '0')} · {c.verb}
                  </p>
                  <h3 className={`t-display-l ${styles.capTitle}`} data-cap-title>
                    {c.title}
                  </h3>
                  <ul className={styles.ports}>
                    {c.items.map((it) => (
                      <li key={it} data-port>
                        {it}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Section>
  );
}
