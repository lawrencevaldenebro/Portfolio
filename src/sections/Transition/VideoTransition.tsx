import { useRef } from 'react';
import { ScrubVideo, type ScrubVideoHandle } from '../../components/media/ScrubVideo';
import { gsap } from '../../lib/gsap';
import { useScene, useSceneEnv } from '../../lib/scene';
import styles from './VideoTransition.module.css';

type Props = {
  mediaKey: string;
  src: string;
  poster: string;
  fps: number;
  /** short mono caption shown mid-transition */
  caption: string;
  priority: number;
};

/**
 * A scrubbed video passage between two sections (desktop/tablet: pinned 100vh).
 * Mobile and still mode show the poster only: no decoder, no pin.
 * Decorative: hidden from assistive tech; it carries no information.
 */
export function VideoTransition({ mediaKey, src, poster, fps, caption, priority }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const video = useRef<ScrubVideoHandle>(null);
  const env = useSceneEnv();

  useScene(
    ref,
    (root, { pin }) => {
      if (!pin) return;
      const q = gsap.utils.selector(root);
      const proxy = { p: 0 };
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: () => `+=${window.innerHeight}`,
            pin: true,
            scrub: 0.5,
            refreshPriority: priority,
          },
        })
        .to(proxy, { p: 1, duration: 1, onUpdate: () => video.current?.setProgress(proxy.p) }, 0)
        .fromTo(q('[data-caption]'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.2 }, 0.2)
        .to(q('[data-caption]'), { opacity: 0, y: -20, duration: 0.2 }, 0.7)
        .fromTo(q('[data-media]'), { scale: 1.08 }, { scale: 1, duration: 1 }, 0);
    },
    env,
  );

  return (
    <div ref={ref} className={styles.fx} data-pin={env.pin ? '' : undefined} aria-hidden="true">
      <div className={styles.media} data-media>
        <ScrubVideo ref={video} src={env.pin ? src : null} poster={poster} fps={fps} mediaKey={mediaKey} />
      </div>
      <div className={styles.edges} />
      <p className={`t-label ${styles.caption}`} data-caption>
        {caption}
      </p>
    </div>
  );
}
