/**
 * Decoder budget for scroll-scrubbed videos.
 *
 * At most MAX videos hold a decoder at once (least recently claimed is released first).
 * Released videos drop their src so the browser frees the decoder; they reload from
 * the in-memory blob cache (instant) when they come near the viewport again.
 */
type Releaser = () => void;

const MAX = 2;
let holders: { key: string; release: Releaser }[] = [];

export function claimDecoder(key: string, release: Releaser) {
  holders = holders.filter((h) => h.key !== key);
  holders.push({ key, release });
  while (holders.length > MAX) holders.shift()!.release();
}

export function releaseDecoder(key: string) {
  holders = holders.filter((h) => h.key !== key);
}

/** One fetch per clip for the page's lifetime: src → object URL. */
const blobs = new Map<string, Promise<string>>();

export class HttpError extends Error {}

export function loadBlobUrl(src: string): Promise<string> {
  let p = blobs.get(src);
  if (!p) {
    p = fetch(src).then(async (res) => {
      if (!res.ok) throw new HttpError(`HTTP ${res.status}`);
      const type = res.headers.get('content-type') ?? '';
      if (type.includes('text/html')) throw new HttpError('not a video (SPA fallback page)');
      return URL.createObjectURL(await res.blob());
    });
    // failures aren't cached: a later visit may succeed
    p.catch(() => blobs.delete(src));
    blobs.set(src, p);
  }
  return p;
}
