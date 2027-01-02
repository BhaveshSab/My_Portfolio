import { createFrameSequence } from './frameSequence';

/**
 * Shared, app-wide preload of the laptop cinematic's 240 frames.
 *
 * The frames live in /public/laptop-frames (plain static URLs, no bundler
 * asset map), so the download can start the moment the app's entry module
 * runs — before React mounts and long before the laptop section scrolls into
 * view. FrameScrollAnimation subscribes to this one sequence instead of
 * creating its own, so the preload and the scrub always share the same
 * decoded images.
 */
export const LAPTOP_FRAME_COUNT = 240;

export const laptopFrameUrl = (index) =>
  `/laptop-frames/ezgif-frame-${String(index + 1).padStart(3, '0')}.jpg`;

let sequence = null;
let firstReady = false;
const listeners = new Set();
const emit = (event) => {
  for (const fn of listeners) {
    try {
      fn(event);
    } catch {
      /* a listener must never break the loader */
    }
  }
};

/** Same gate as FrameScrollAnimation: phones and slow/save-data networks skip the cinematic. */
export function shouldLoadLaptopFrames() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(max-width: 767px)').matches) return false;
  const conn = navigator.connection;
  if (conn && (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g')) {
    return false;
  }
  return true;
}

/** Start (or reuse) the single shared preload of all frames. */
export function startLaptopFramePreload() {
  if (sequence || !shouldLoadLaptopFrames()) return sequence;
  sequence = createFrameSequence({
    count: LAPTOP_FRAME_COUNT,
    urlFor: laptopFrameUrl,
    concurrency: 16,
    eagerCount: LAPTOP_FRAME_COUNT,
    // Only the opening frames are urgent; the rest stay at normal priority so
    // the hero video and API calls are not starved on slow connections.
    highPriorityCount: 8,
    onFirstFrame: () => {
      firstReady = true;
      emit({ first: true });
    },
    onProgress: (settled, total) => {
      emit({ settled, total });
    },
  });
  return sequence;
}

export const getLaptopFrameSequence = () => sequence || startLaptopFramePreload();

export const isLaptopFirstFrameReady = () => firstReady;

/** Subscribe to preload progress. Returns an unsubscribe function. */
export function subscribeLaptopFrames(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
