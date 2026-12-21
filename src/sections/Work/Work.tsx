import { useEffect, useRef } from 'react';
import { Section } from '../../components/Section';
import { FEATURED, ARCHIVE, JOB_BOT, type Project } from '../../content/work';
import { gsap, EASE } from '../../lib/gsap';
import { useScene, useSceneEnv, PRIORITY } from '../../lib/scene';
import { splitLines, revealOnEnter } from '../../lib/motionKit';
import styles from './Work.module.css';

function FeaturedMedia({ p, still }: { p: Project; still: boolean }) {
  if (p.video) {
    return (
      <video
        data-autoplay={still ? undefined : ''}
        poster={p.image}
        muted
        loop
        playsInline
        preload="none"
        controls={still}
        aria-label={`${p.title} (video)`}
      >
        {p.av1 && <source src={p.av1} type='video/mp4; codecs="av01.0.05M.08"' />}
        <source src={p.video} type="video/mp4" />
      </video>
    );
  }
  return <img src={p.image} alt={p.title} width={p.w} height={p.h} loading="lazy" decoding="async" />;
}

function Featured({ p, i, still }: { p: Project; i: number; still: boolean }) {
  return (
    <article className={styles.card} data-card aria-labelledby={`work-${p.id}`}>
      <div className={styles.cardMedia} data-card-media data-tall={p.h > p.w * 0.8 ? '' : undefined}>
        <FeaturedMedia p={p} still={still} />
        <span className={styles.scanlines} aria-hidden="true" />
        <span className={styles.rgb} data-rgb aria-hidden="true" />
        <span className={styles.scan} data-scan aria-hidden="true" />
      </div>
      <div className={styles.cardInfo} data-card-info>
        <p className="t-label">
          <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span> {p.category}
        </p>
        <h3 id={`work-${p.id}`} className={`t-display-l ${styles.cardTitle}`}>
          {p.title}
        </h3>
        {p.summary && <p className={styles.cardText}>{p.summary}</p>}
        {p.tools && (
          <ul className={styles.tools}>
            {p.tools.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

function Tile({ p }: { p: Project }) {
  const style = { aspectRatio: `${p.w} / ${p.h}` };
  const inner = (
    <>
      <img src={p.thumb ?? p.image} alt="" width={p.w} height={p.h} loading="lazy" decoding="async" />
      <span className={styles.tileCap}>
        <span className={styles.tileCat}>{p.category}</span>
        <span className={styles.tileTitle}>{p.title}</span>
      </span>
      {p.video && (
        <span className={styles.play} aria-hidden="true">
          ▶
        </span>
      )}
    </>
  );
  return (
    <li className={styles.tile} data-tile data-wide={p.w > p.h ? '' : undefined} style={style}>
      {p.video ? (
        <a className={styles.tileLink} href={p.video} target="_blank" rel="noreferrer" aria-label={`Play video: ${p.title} (opens in a new tab)`}>
          {inner}
        </a>
      ) : (
        <a className={styles.tileLink} href={p.image} target="_blank" rel="noreferrer" aria-label={`View full size: ${p.title} (opens in a new tab)`}>
          {inner}
        </a>
      )}
    </li>
  );
}

function JobBot() {
  return (
    <div className={`container ${styles.bot}`} data-bot>
      <div className={styles.botHead}>
        <p className="t-label">{JOB_BOT.tag}</p>
        <h3 className={`t-display-l ${styles.cardTitle}`}>{JOB_BOT.title}</h3>
        <p className={styles.cardText}>{JOB_BOT.summary}</p>
      </div>
      <ol className={styles.botSteps}>
        {JOB_BOT.steps.map(([k, v], i) => (
          <li key={k} data-bot-step>
            <span className={styles.botNum}>{String(i + 1).padStart(2, '0')}</span>
            <span className={styles.botKey}>{k}</span>
            <span className={styles.botVal}>{v}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * §04 The Proof. Desktop: featured cards stack like a deck (each new one rises over the last,
 * which scales back and darkens), then the archive scrolls sideways. Mobile: cards in flow,
 * archive as a swipeable strip. Contents are placeholders until real work is supplied.
 */
export function Work() {
  const ref = useRef<HTMLElement>(null);
  const env = useSceneEnv();
  const pinned = env.pin && env.band === 'desktop';

  // featured videos play only while on screen (never under reduced / paused motion)
  useEffect(() => {
    const root = ref.current;
    if (!root || env.still) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) v.play().catch(() => {});
          else v.pause();
        }),
      { threshold: 0.35 },
    );
    root.querySelectorAll<HTMLVideoElement>('video[data-autoplay]').forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, [env.still]);

  useScene(
    ref,
    (root, { still }) => {
      const q = gsap.utils.selector(root);
      if (still) return;

      revealOnEnter(q('[data-bot-step]'), q('[data-bot]')[0], { opacity: 0, x: -24 }, { stagger: 0.08 });
      const title = splitLines(q('[data-work-title]')[0], 'lines,words');

      if (!pinned) {
        if (title) revealOnEnter(title.words, q('[data-work-title]')[0], { yPercent: 110 }, { stagger: 0.05 });
        q('[data-card]').forEach((card) => {
          revealOnEnter(card.querySelector('[data-card-media]'), card, { clipPath: 'inset(100% 0% 0% 0%)' }, { duration: 1.1 });
          revealOnEnter(card.querySelector('[data-card-info]')!.children, card, { opacity: 0, y: 20 }, { delay: 0.2 });
        });
        return;
      }

      if (title) revealOnEnter(title.words, q('[data-work-title]')[0], { yPercent: 110 }, { stagger: 0.05, start: 'top 75%' });

      // ---- the deck ----
      const deck = q('[data-deck]')[0];
      const cards = q('[data-card]');
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: deck,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * (cards.length - 0.4))}`,
          pin: true,
          scrub: 0.6,
          refreshPriority: PRIORITY.work,
          invalidateOnRefresh: true,
        },
      });
      cards.forEach((card, i) => {
        const media = card.querySelector('[data-card-media]');
        const info = card.querySelector('[data-card-info]')!.children;
        if (i > 0) {
          tl.fromTo(card, { yPercent: 105 }, { yPercent: 0, duration: 1, ease: EASE.cine }, i - 1);
          tl.to(cards[i - 1], { scale: 0.9, filter: 'brightness(0.35)', duration: 1, ease: EASE.cine }, i - 1);
        }
        // zoom the picture inside its frame, not the frame itself
        tl.fromTo(media!.firstElementChild, { scale: 1.25 }, { scale: 1, duration: 1.2 }, Math.max(0, i - 1));
        // signal lock: a scan bar sweeps the frame while the image jitters and colour-splits
        if (i > 0) {
          const at = i - 1 + 0.55;
          const scan = card.querySelector('[data-scan]');
          tl.fromTo(scan, { yPercent: -100, opacity: 1 }, { yPercent: 100, opacity: 0.2, duration: 0.4, ease: 'power1.inOut' }, at)
            .fromTo(media, { x: -10, filter: 'hue-rotate(35deg) saturate(1.8) contrast(1.3)' }, { x: 0, filter: 'hue-rotate(0deg) saturate(1) contrast(1)', duration: 0.3, ease: 'steps(6)', immediateRender: false }, at)
            .fromTo(card.querySelector('[data-rgb]'), { opacity: 0.9, x: 8 }, { opacity: 0, x: 0, duration: 0.3, ease: 'steps(5)', immediateRender: false }, at);
        }
        tl.fromTo(info, { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.3, ease: EASE.settle }, i === 0 ? 0 : i - 0.4);
      });
      tl.to({}, { duration: 0.4 });

      // ---- the archive: horizontal ----
      const track = q('[data-track]')[0];
      const wrap = q('[data-archive]')[0];
      const dist = () => track.scrollWidth - wrap.clientWidth;
      gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.6,
          refreshPriority: PRIORITY.work - 0.5,
          invalidateOnRefresh: true,
        },
      });
      // each tile leans with its speed, then settles
      const tiles = q('[data-tile]');
      gsap.fromTo(
        tiles,
        { yPercent: (i) => (i % 2 ? 8 : -8) },
        {
          yPercent: (i) => (i % 2 ? -8 : 8),
          ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top top', end: () => `+=${dist()}`, scrub: true },
        },
      );
    },
    env,
  );

  return (
    <Section
      ref={ref}
      id="work"
      labelledBy="work-title"
      surface="ink-1"
      className={styles.work}
      data-pinned={pinned ? '' : undefined}
    >
      <div className={`container ${styles.head}`}>
        <p className="t-label">
          <span className={styles.index}>04</span> / Selected Work
        </p>
        <h2 id="work-title" className={`t-display-xl ${styles.title}`} data-work-title>
          Selected Work
        </h2>
      </div>

      <div className={styles.deck} data-deck>
        <div className={`container ${styles.deckInner}`}>
          {FEATURED.map((p, i) => (
            <Featured key={p.id} p={p} i={i} still={env.still} />
          ))}
        </div>
      </div>

      <JobBot />

      <div className={styles.archive} data-archive>
        <div className={`container ${styles.archiveHead}`}>
          <h3 className="t-label">More work · Ads, social, web &amp; video</h3>
        </div>
        <ul className={styles.track} data-track>
          {ARCHIVE.map((p) => (
            <Tile key={p.id} p={p} />
          ))}
        </ul>
      </div>
    </Section>
  );
}
