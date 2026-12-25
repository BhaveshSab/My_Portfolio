/**
 * Progressive frame loader for scroll-scrubbed canvas sequences.
 *
 * The previous approach created every Image at once and only painted after the
 * LAST frame arrived, so a 117- or 240-frame clip kept a full-screen loader up
 * for seconds and queued hundreds of simultaneous requests. This loader:
 *
 *  - fetches frame 0 first at high priority, so the canvas can paint at once;
 *  - streams the remaining frames in scroll order through a small concurrency
 *    pool (default 6, the per-origin connection budget) so the frames the user
 *    is about to scroll to arrive first instead of competing with all the rest;
 *  - exposes `get(index)`, which falls back to the nearest decoded frame, so
 *    scrubbing never stalls on a frame that is still in flight;
 *  - throttles progress callbacks (~10/s) instead of firing one React state
 *    update per frame.
 */
export function createFrameSequence({
  count,
  urlFor,
  concurrency = 6,
  onFirstFrame,
  onProgress,
}) {
  const images = new Array(count).fill(null);
  let next = 0;
  let settled = 0;
  let active = 0;
  let cancelled = false;
  let firstFired = false;
  let lastProgressAt = 0;

  const now = () =>
    typeof performance !== 'undefined' ? performance.now() : Date.now();

  const emitProgress = (force = false) => {
    if (!onProgress) return;
    const t = now();
    if (!force && t - lastProgressAt < 100) return;
    lastProgressAt = t;
    onProgress(settled, count);
  };

  const pump = () => {
    if (cancelled) return;
    while (active < concurrency && next < count) {
      const index = next;
      next += 1;
      active += 1;

      const img = new Image();
      img.decoding = 'async';
      if (index === 0) img.fetchPriority = 'high';

      const finish = () => {
        active -= 1;
        if (cancelled) return;
        if (img.naturalWidth > 0) {
          images[index] = img;
          if (!firstFired) {
            firstFired = true;
            if (onFirstFrame) onFirstFrame(img);
          }
        }
        settled += 1;
        emitProgress(settled >= count);
        pump();
      };

      img.onload = finish;
      img.onerror = finish; // count failures too — never hang on a missing frame
      img.src = urlFor(index);
    }
  };

  pump();

  return {
    images,
    /** Exact frame when decoded, otherwise the nearest decoded neighbour. */
    get(index) {
      if (images[index]) return images[index];
      for (let d = 1; d < count; d += 1) {
        const before = index - d;
        const after = index + d;
        if (before >= 0 && images[before]) return images[before];
        if (after < count && images[after]) return images[after];
      }
      return null;
    },
    get settled() {
      return settled;
    },
    cancel() {
      cancelled = true;
    },
  };
}

export default createFrameSequence;
