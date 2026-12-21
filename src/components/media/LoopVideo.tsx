import { useEffect, useRef, useState } from 'react';
import styles from './ScrubVideo.module.css';

type Props = {
  src: string;
  poster: string;
  posterWidth?: number;
  posterHeight?: number;
  /** false = poster only (reduced motion, paused motion, low tier) */
  playing: boolean;
  priority?: boolean;
  className?: string;
};

/**
 * Muted, inline, looping background video (mobile hero / closing).
 * Plays only while on screen and while `playing` is true; any error leaves the poster.
 */
export function LoopVideo({ src, poster, posterWidth = 720, posterHeight = 1280, playing, priority, className = '' }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'idle' | 'ready' | 'fallback'>('idle');

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playing) return;
    let visible = false;
    const tryPlay = () => {
      if (visible && !document.hidden) video.play().catch(() => setState('fallback'));
      else video.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      tryPlay();
    });
    const onPlaying = () => setState('ready');
    const onError = () => setState('fallback');
    video.addEventListener('playing', onPlaying);
    video.addEventListener('error', onError);
    document.addEventListener('visibilitychange', tryPlay);
    video.src = src;
    io.observe(video);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', tryPlay);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('error', onError);
      video.pause();
      video.removeAttribute('src');
      video.load();
      setState('idle');
    };
  }, [src, playing]);

  return (
    <div className={`${styles.root} ${className}`} data-state={state}>
      <img
        className={styles.poster}
        src={poster}
        alt=""
        width={posterWidth}
        height={posterHeight}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
      />
      {playing && (
        <video
          ref={videoRef}
          className={styles.video}
          muted
          loop
          playsInline
          autoPlay={false}
          preload="metadata"
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
        />
      )}
    </div>
  );
}
