import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { claimDecoder, releaseDecoder, loadBlobUrl, HttpError } from '../../lib/mediaManager';
import styles from './ScrubVideo.module.css';

export type ScrubState = 'idle' | 'loading' | 'ready' | 'fallback';

export type ScrubStats = {
  state: ScrubState;
  duration: number;
  seeks: number;
  avgSeekMs: number;
  maxSeekMs: number;
  currentTime: number;
  targetTime: number;
};

export type ScrubVideoHandle = {
  /** 0..1 progress, usually fed by a scrubbed GSAP timeline */
  setProgress: (p: number) => void;
  getStats: () => ScrubStats;
};

type Props = {
  /** null = poster only (low tier, reduced motion, paused motion) */
  src: string | null;
  poster: string;
  posterWidth?: number;
  posterHeight?: number;
  /** encoded frame rate: used to land seeks mid-frame */
  fps: number;
  /** part of the clip mapped to progress 0..1 */
  range?: [number, number];
  /** 0..1 playhead easing per frame; lower = smoother, higher = tighter */
  smoothing?: number;
  /** give up and show the poster after this long */
  timeoutMs?: number;
  /** poster is the LCP image */
  priority?: boolean;
  /** decoder-slot key (only one scrub video decodes at a time) */
  mediaKey: string;
  className?: string;
  onStateChange?: (s: ScrubState) => void;
};

/**
 * Scroll-scrubbed HTML5 video.
 *
 * - Lazy: starts loading only after the page `load` event (poster paints first).
 * - Fully buffered: fetches the (small) clip as a Blob, so seeks never wait on
 *   range requests. A non-HTTP fetch failure falls back to a direct src.
 * - Controlled seeking: one RAF loop eases the playhead toward the target and
 *   issues at most ONE seek at a time (waits for `seeked`), landing mid-frame.
 *   The loop stops when settled, so it costs nothing while you aren't scrolling.
 * - Reverse scrolling is the same path. Short-GOP encodes keep it cheap.
 * - Any failure (HTTP error, decode error, timeout) → poster fallback. The
 *   section's text timeline never depends on the video.
 * - Cleans up everything: RAF, listeners, fetch, object URL, decoder.
 */
export const ScrubVideo = forwardRef<ScrubVideoHandle, Props>(function ScrubVideo(
  {
    src,
    poster,
    posterWidth = 1920,
    posterHeight = 1080,
    fps,
    range = [0, 1],
    smoothing = 0.3,
    timeoutMs = 12000,
    priority = false,
    mediaKey,
    className = '',
    onStateChange,
  },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<ScrubState>(src ? 'idle' : 'fallback');
  const stateRef = useRef<ScrubState>(state);
  const rangeRef = useRef(range);
  const smoothingRef = useRef(smoothing);
  rangeRef.current = range;
  smoothingRef.current = smoothing;

  // mutable playback state: never triggers React renders
  const s = useRef({
    progress: 0,
    target: 0,
    shown: 0,
    duration: 0,
    ready: false,
    raf: 0,
    seeks: 0,
    seekStart: 0,
    latencySum: 0,
    latencyN: 0,
    latencyMax: 0,
  }).current;
  const kickRef = useRef<() => void>(() => {});

  const updateState = useCallback(
    (next: ScrubState) => {
      if (stateRef.current === next) return;
      stateRef.current = next;
      setState(next);
      onStateChange?.(next);
    },
    [onStateChange],
  );

  const toTime = (p: number) => {
    const [a, b] = rangeRef.current;
    const t = (a + Math.min(Math.max(p, 0), 1) * (b - a)) * s.duration;
    return Math.min(Math.max(t, 0), Math.max(0, s.duration - 0.5 / fps));
  };

  useImperativeHandle(
    ref,
    () => ({
      setProgress(p: number) {
        s.progress = p;
        if (!s.ready) return;
        s.target = toTime(p);
        kickRef.current();
      },
      getStats: () => ({
        state: stateRef.current,
        duration: s.duration,
        seeks: s.seeks,
        avgSeekMs: s.latencyN ? s.latencySum / s.latencyN : 0,
        maxSeekMs: s.latencyMax,
        currentTime: videoRef.current?.currentTime ?? 0,
        targetTime: s.target,
      }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fps],
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!src) {
      updateState('fallback');
      return;
    }

    let disposed = false;
    let timeout = 0;
    let idleHandle = 0;
    let near = false;
    let pageLoaded = document.readyState === 'complete';
    let attached = false; // holds a src (and a decoder)
    let failed = false;
    const halfFrame = 0.5 / fps;

    s.ready = false;
    s.duration = 0;

    const tick = () => {
      s.raf = 0;
      if (!s.ready || document.hidden) return;
      const diff = s.target - s.shown;
      s.shown += diff * smoothingRef.current;
      if (Math.abs(s.target - s.shown) < halfFrame) s.shown = s.target;
      // land in the middle of a frame: avoids flicker between two frames at boundaries
      const t = Math.min((Math.floor(s.shown * fps) + 0.5) / fps, s.duration - halfFrame);
      if (!video.seeking && Math.abs(video.currentTime - t) >= halfFrame) {
        s.seekStart = performance.now();
        s.seeks++;
        video.currentTime = t;
      }
      if (s.shown !== s.target || video.seeking) s.raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!s.raf && s.ready) s.raf = requestAnimationFrame(tick);
    };
    kickRef.current = kick;

    const unload = () => {
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.ready = false;
      attached = false;
      window.clearTimeout(timeout);
      video.removeAttribute('src');
      video.load(); // releases the decoder
    };
    // another video took the decoder slot: show the poster until we're near again
    const release = () => {
      unload();
      if (!disposed && !failed) updateState('idle');
    };

    const fail = (why: string) => {
      if (disposed) return;
      if (import.meta.env.DEV) console.warn(`[ScrubVideo:${mediaKey}] fallback to poster: ${why}`);
      failed = true;
      unload();
      releaseDecoder(mediaKey);
      updateState('fallback');
    };

    const onMeta = () => {
      s.duration = video.duration;
    };
    const onData = () => {
      if (disposed || !s.duration) return;
      window.clearTimeout(timeout);
      s.ready = true;
      s.target = toTime(s.progress);
      s.shown = s.target;
      video.currentTime = Math.min((Math.floor(s.target * fps) + 0.5) / fps, s.duration - halfFrame);
      updateState('ready');
    };
    const onSeeked = () => {
      if (s.seekStart) {
        const ms = performance.now() - s.seekStart;
        s.latencySum += ms;
        s.latencyN++;
        s.latencyMax = Math.max(s.latencyMax, ms);
        s.seekStart = 0;
      }
      kick();
    };
    const onError = () => fail(`media error ${video.error?.code ?? ''}`);
    const onVisible = () => !document.hidden && kick();
    // iPadOS Safari renders seeks reliably only after one play() from a gesture
    const unlock = () => {
      video.play().then(() => video.pause()).catch(() => {});
      window.removeEventListener('pointerdown', unlock);
    };

    video.addEventListener('loadedmetadata', onMeta);
    video.addEventListener('loadeddata', onData);
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pointerdown', unlock, { once: true });

    const start = async () => {
      if (disposed || attached || failed) return;
      attached = true;
      claimDecoder(mediaKey, release);
      if (stateRef.current !== 'ready') updateState('loading');
      timeout = window.setTimeout(() => fail('timeout'), timeoutMs);
      let url = src;
      try {
        url = await loadBlobUrl(src);
      } catch (err) {
        if (disposed) return;
        if (err instanceof HttpError) return fail(err.message);
        // network/CORS oddity: let the media element try the URL directly
      }
      if (disposed || !attached) return;
      video.src = url;
      video.load();
    };

    // poster (LCP) first; video work waits for page load + idle, and for the clip to be near the viewport
    const maybeStart = () => {
      if (!near || !pageLoaded || attached || failed) return;
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
        .requestIdleCallback;
      window.clearTimeout(idleHandle);
      if (ric) idleHandle = ric(() => void start(), { timeout: 800 });
      else idleHandle = window.setTimeout(() => void start(), 120);
    };
    const onLoad = () => {
      pageLoaded = true;
      maybeStart();
    };
    if (!pageLoaded) window.addEventListener('load', onLoad, { once: true });
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        maybeStart();
      },
      { rootMargin: '100% 0px 100% 0px' },
    );
    if (rootRef.current) io.observe(rootRef.current);

    return () => {
      disposed = true;
      io.disconnect();
      window.clearTimeout(timeout);
      window.clearTimeout(idleHandle);
      (window as Window & { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback?.(idleHandle);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('pointerdown', unlock);
      document.removeEventListener('visibilitychange', onVisible);
      video.removeEventListener('loadedmetadata', onMeta);
      video.removeEventListener('loadeddata', onData);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      unload();
      releaseDecoder(mediaKey);
      kickRef.current = () => {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, fps, mediaKey, timeoutMs]);

  return (
    <div ref={rootRef} className={`${styles.root} ${className}`} data-state={state}>
      <img
        className={styles.poster}
        src={poster}
        alt=""
        width={posterWidth}
        height={posterHeight}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        loading={priority ? 'eager' : 'lazy'}
      />
      <video
        ref={videoRef}
        className={styles.video}
        muted
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
      />
    </div>
  );
});
