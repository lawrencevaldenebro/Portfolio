import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CATEGORIES, WORK, type Project, type WorkCategory } from '../../content/work';
import { queueRefresh } from '../../lib/scene';
import { Play } from './icons';
import styles from './Work.module.css';

const PAGE = 9;
/** caption + gap, as a share of the column width, so columns balance */
const CAPTION = 0.2;

/** Masonry: each piece goes to the currently shortest column, so reading order stays left to right. */
function toColumns(list: Project[], cols: number) {
  const out = Array.from({ length: cols }, () => ({ height: 0, items: [] as { p: Project; i: number }[] }));
  list.forEach((p, i) => {
    const col = out.reduce((a, b) => (b.height < a.height - 0.01 ? b : a));
    col.items.push({ p, i });
    col.height += p.h / p.w + CAPTION;
  });
  return out.map((c) => c.items);
}

type Props = { still: boolean; cols: number; onOpen: (list: Project[], index: number) => void };

export function Gallery({ still, cols, onOpen }: Props) {
  const grid = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<WorkCategory | null>(null);
  const [all, setAll] = useState(false);

  const list = useMemo(() => (filter ? WORK.filter((p) => p.category === filter) : WORK), [filter]);
  const visible = useMemo(() => (all ? list : list.slice(0, PAGE)), [list, all]);
  const columns = useMemo(() => toColumns(visible, cols), [visible, cols]);

  // each picture unrolls the first time it is on screen
  useEffect(() => {
    const tiles = grid.current!.querySelectorAll<HTMLElement>('[data-tile]:not([data-in])');
    if (still) {
      tiles.forEach((t) => t.setAttribute('data-in', ''));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute('data-in', '');
          io.unobserve(e.target);
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    tiles.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [columns, still]);

  // the page got taller or shorter: scenes below need new positions
  useEffect(() => queueRefresh(), [columns]);

  const pick = (c: WorkCategory | null) => {
    setFilter(c);
    setAll(false);
  };

  return (
    <div className={`container ${styles.gallery}`}>
      <div className={styles.filters} role="group" aria-label="Filter work">
        {[null, ...CATEGORIES].map((c) => (
          <button key={c ?? 'all'} type="button" className={styles.filter} aria-pressed={filter === c} onClick={() => pick(c)}>
            {c ?? 'All'}
            <span className={styles.count}>{c ? WORK.filter((p) => p.category === c).length : WORK.length}</span>
          </button>
        ))}
      </div>

      <div ref={grid} className={styles.grid} style={{ '--cols': cols } as CSSProperties}>
        {columns.map((items, c) => (
          <ul key={c} className={styles.col}>
            {items.map(({ p, i }) => (
              <li key={`${filter}-${p.id}`} className={styles.tile} data-tile>
                <button type="button" className={styles.shot} onClick={() => onOpen(list, i)} aria-label={`${p.video ? 'Play' : 'Open'} ${p.title}`}>
                  <span className={styles.frame}>
                    <img src={p.thumb ?? p.image} alt="" width={p.w} height={p.h} loading="lazy" decoding="async" />
                    {p.video && (
                      <span className={styles.play}>
                        <Play />
                      </span>
                    )}
                  </span>
                  <span className={styles.tileCap}>
                    <span className={styles.name}>{p.title}</span>
                    <span className={styles.cat}>{p.category}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ))}
      </div>

      {visible.length < list.length && (
        <div className={styles.moreWrap}>
          <button type="button" className={styles.more} onClick={() => setAll(true)}>
            Show {list.length - visible.length} more
          </button>
        </div>
      )}
    </div>
  );
}
