/**
 * Progressive frame loader for scroll-scrubbed canvas sequences.
 *
 *  - fetches frame 0 first at high priority, so the canvas can paint at once;
 *  - loads the first `eagerCount` frames up front (defaults to every frame —
 *    the laptop cinematic preloads its full 240-frame set at page load, with
 *    only the first 8 at high priority so the hero still wins the first bytes);
 *  - `prefetch(index, ahead)` queues the frames the user is about to scroll to,
 *    nearest to the scrubbed frame first (only needed when eagerCount < count);
 *  - exposes `get(index)`, which falls back to the nearest decoded frame, so
 *    scrubbing never stalls on a frame that is still in flight;
 *  - throttles progress callbacks (~10/s) instead of firing one React state
 *    update per frame.
 */
export function createFrameSequence({
  count,
  urlFor,
  concurrency = 6,
  eagerCount = count,
  highPriorityCount = 8,
  onFirstFrame,
  onProgress,
}) {
  const images = new Array(count).fill(null);
  const started = new Array(count).fill(false);
  const pending = new Set(); // requested by prefetch, not started yet
  const eagerLimit = Math.max(1, Math.min(eagerCount, count));
  let eagerNext = 0;
  let focus = 0;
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

  const pickNext = () => {
    // Eager frames load first, in order.
    if (eagerNext < eagerLimit) {
      const index = eagerNext;
      eagerNext += 1;
      return index;
    }
    if (pending.size === 0) return -1;
    // Then the queued frame nearest to where the scroll currently is.
    let best = -1;
    let bestDistance = Infinity;
    for (const index of pending) {
      const distance = Math.abs(index - focus);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    }
    pending.delete(best);
    return best;
  };

  const pump = () => {
    if (cancelled) return;
    while (active < concurrency) {
      const index = pickNext();
      if (index < 0) break;
      started[index] = true;
      active += 1;

      const img = new Image();
      img.decoding = 'async';
      // The first frames are urgent (paint the canvas now); the rest stay at
      // normal priority so they are not starved behind other low-priority work.
      img.fetchPriority = index < highPriorityCount ? 'high' : 'auto';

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
    /** Ask the loader for the frames around `index` (up to `ahead` past it). */
    prefetch(index, ahead = 28) {
      if (cancelled) return;
      focus = Math.max(0, Math.min(count - 1, index));
      const target = Math.min(count - 1, focus + ahead);
      let added = false;
      for (let i = eagerLimit; i <= target; i += 1) {
        if (!started[i] && !pending.has(i)) {
          pending.add(i);
          added = true;
        }
      }
      if (added) pump();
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
