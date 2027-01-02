import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from "framer-motion";
import useIsMobile from '../utils/useIsMobile';
import { createFrameSequence } from '../utils/frameSequence';

/**
 * "Welcome to my Portfolio" — the laptop cinematic.
 * A 450vh scroll track keeps a full-screen canvas pinned while scrolling
 * scrubs the 240-frame laptop-opening clip — gradual enough to still feel
 * cinematic, but short enough that About arrives noticeably sooner than the
 * original 600vh pacing.
 * The laptop video lives in src/assets/image2 (240 frames) — the person
 * footage in the hero (public/images, 63 frames) is separate and untouched.
 *
 * Reliability fixes vs. the original implementation:
 *  - opacity/blur are scrubbed imperatively from the section-scoped progress
 *    (framer-motion 12.38/13.x animates style-prop opacity/filter via WAAPI
 *    against whole-page scroll, which desynced the title from this section).
 *  - preload counts failures, resets safely, and never hangs the loader.
 */
const DEFAULT_FRAME_COUNT = 240;
const frameUrl = (index) =>
  new URL(
    `../assets/image2/ezgif-frame-${String(index + 1).padStart(3, "0")}.jpg`,
    import.meta.url
  ).href;

const DesktopFrame = ({ frameCount = DEFAULT_FRAME_COUNT }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const headingRef = useRef(null);
  const sequenceRef = useRef(null);
  const renderRef = useRef(null);
  // `ready` flips on the first decoded frame; the remaining frames stream in
  // behind the already-painted canvas instead of blocking a full-screen loader.
  const [ready, setReady] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  // The loader only appears when loading takes more than one second.
  const [showLoader, setShowLoader] = useState(false);
  const [chapter, setChapter] = useState('Welcome');
  // "Play intro" auto-scroll state (click the laptop to play, any input stops it).
  const [playing, setPlaying] = useState(false);
  const playRaf = useRef(0);
  const reduceMotion = useReducedMotion();

  // 1. Scroll tracking, scoped to this section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // 2. Smooth eased progress
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // 3. Progress → laptop frame index (hold the last frames at the end)
  const frameIndex = useTransform(smoothProgress, [0, 0.92], [0, frameCount - 1]);

  // 4. Anti-gravity 3D drift (transforms update inline, so framer is fine)
  const y = useTransform(smoothProgress, [0, 1], ["0%", "-10%"]);
  const rotateX = useTransform(smoothProgress, [0, 0.5, 1], [0, 15, 0]);
  const rotateY = useTransform(smoothProgress, [0, 0.3, 0.7, 1], [0, -10, 10, 0]);
  const scale = useTransform(smoothProgress, [0, 0.8, 0.95], [1, 1.05, 1.2]);
  const z = useTransform(smoothProgress, [0, 1], [0, 100]);

  // 5. Final scene fade (opacity only — a full-screen blur filter on a
  //    high-DPR canvas is what made the scrub stutter/hang on first load)
  const opacity = useTransform(smoothProgress, [0.85, 0.96], [1, 0]);

  // 6. Heading — appears over the laptop as it opens, holds, then hands off
  const headingOpacity = useTransform(
    smoothProgress,
    [0.15, 0.3, 0.68, 0.82],
    [0, 1, 1, 0]
  );
  const headingY = useTransform(smoothProgress, [0.15, 0.3], [36, 0]);

  useEffect(() => {
    const sync = () => {
      if (canvasWrapRef.current) {
        canvasWrapRef.current.style.opacity = opacity.get().toFixed(4);
      }
      if (headingRef.current) {
        headingRef.current.style.opacity = headingOpacity.get().toFixed(4);
        headingRef.current.style.transform = `translateY(${headingY.get().toFixed(2)}px)`;
      }
    };
    sync();
    const unsubs = [opacity, headingOpacity, headingY].map((mv) =>
      mv.on("change", sync)
    );
    // Chapter bar: Welcome while the laptop plays, About as it hands off.
    const unsubChapter = smoothProgress.on("change", (v) => {
      const next = v >= 0.85 ? 'About' : 'Welcome';
      setChapter((current) => (current === next ? current : next));
    });
    return () => {
      unsubs.forEach((un) => un());
      unsubChapter();
    };
  }, [opacity, headingOpacity, headingY, smoothProgress]);

  // Near-viewport flag: this cinematic sits ~300vh down the page (after the
  // hero's scroll track), so preloading its 240 frames at page load wastes
  // bandwidth and starves everything else (the hero frames, the laptop frames)
  // for no benefit. Preloading starts only once the section approaches.
  const [nearViewport, setNearViewport] = useState(false);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let done = false;
    const check = () => {
      if (done) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (r.top < vh * 2.2 && r.bottom > -vh) {
        done = true;
        setNearViewport(true);
        window.removeEventListener('scroll', check);
        window.removeEventListener('resize', check);
      }
    };
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  // Show the loader only if the first frame has not arrived after one second.
  useEffect(() => {
    if (!nearViewport || ready) {
      setShowLoader(false);
      return;
    }
    const timer = setTimeout(() => setShowLoader(true), 1000);
    return () => clearTimeout(timer);
  }, [nearViewport, ready]);

  // Streaming preload — starts when the section approaches (the very next
  // section after the hero, so effectively right after load). The whole set
  // is only ~4.5MB of small 720p JPEGs, so ALL frames are queued up front
  // (low priority, 10 at a time) instead of waiting for scroll to request
  // them — by the time the visitor reaches this section the scrub is instant.
  useEffect(() => {
    if (!nearViewport) return;
    const sequence = createFrameSequence({
      count: frameCount,
      urlFor: frameUrl,
      concurrency: 10,
      eagerCount: frameCount,
      onFirstFrame: () => setReady(true),
      onProgress: (settled, total) => {
        setLoadingProgress(Math.floor((settled / total) * 100));
        // Never hang on the loader: if every frame has settled (even all
        // failed), release the overlay instead of sitting at 100% forever.
        if (settled >= total) setReady(true);
        if (renderRef.current) renderRef.current();
      },
    });
    sequenceRef.current = sequence;
    return () => {
      sequence.cancel();
      if (sequenceRef.current === sequence) sequenceRef.current = null;
    };
  }, [frameCount, nearViewport]);

  // Canvas rendering — redraw whenever the scrubbed frame changes
  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let lastKey = "";
    const render = (force = false) => {
      const index = Math.max(
        0,
        Math.min(frameCount - 1, Math.round(frameIndex.get()))
      );
      // Queue the frames just ahead of the scroll position.
      sequenceRef.current?.prefetch(index, 28);
      // Nearest decoded frame — scrubbing never stalls on an in-flight one.
      const img = sequenceRef.current?.get(index);
      if (!img || !img.complete || img.naturalHeight === 0) return;

      // Skip redundant repaints: same frame at the same canvas size is a
      // no-op — the spring fires many intermediate values per scroll tick.
      const key = `${img.src}|${canvas.width}x${canvas.height}`;
      if (!force && key === lastKey) return;
      lastKey = key;

      const { clientWidth: cw, clientHeight: ch } = canvas;
      ctx.clearRect(0, 0, cw, ch);
      // Responsive cover fit — coordinates are in CSS-pixel space; the DPR
      // transform below maps them onto the higher-resolution backing store.
      const scaleFit = Math.max(cw / img.width, ch / img.height);
      const dw = img.width * scaleFit;
      const dh = img.height * scaleFit;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    };

    const resizeCanvas = () => {
      // Cap the backing store at 2x DPR (and 2560px wide): 3x on a 4K/Retina
      // screen meant a ~20-megapixel canvas repainted on every scroll tick,
      // which is what made the scrub hang on first load. 2x is still crisp.
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2,
        2560 / Math.max(1, window.innerWidth)
      );
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      const bw = Math.max(1, Math.round(cw * dpr));
      const bh = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      render(true);
    };

    renderRef.current = render;
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    const unsubscribe = frameIndex.on("change", () => render());

    return () => {
      renderRef.current = null;
      window.removeEventListener("resize", resizeCanvas);
      unsubscribe();
    };
  }, [ready, frameIndex, frameCount]);

  const sectionEndY = () => {
    const el = containerRef.current;
    if (!el) return 0;
    return el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
  };

  const stopPlay = () => {
    if (playRaf.current) {
      cancelAnimationFrame(playRaf.current);
      playRaf.current = 0;
    }
    setPlaying(false);
  };

  // Click the laptop: auto-scroll through the whole intro at a steady pace.
  const playIntro = () => {
    if (playing) {
      stopPlay();
      return;
    }
    if (reduceMotion) {
      window.scrollTo({ top: sectionEndY(), behavior: 'smooth' });
      return;
    }
    const from = window.scrollY;
    const distance = sectionEndY() - from;
    if (distance <= 4) return;
    setPlaying(true);
    const duration = Math.max(1800, (distance / 950) * 1000); // ~950 px per second
    const startedAt = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - startedAt) / duration);
      window.scrollTo({ top: from + distance * t, behavior: 'instant' });
      if (t < 1) {
        playRaf.current = requestAnimationFrame(tick);
      } else {
        playRaf.current = 0;
        setPlaying(false);
      }
    };
    playRaf.current = requestAnimationFrame(tick);
  };

  // Any manual input stops the auto-scroll.
  useEffect(() => {
    if (!playing) return;
    const cancel = () => stopPlay();
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', cancel);
    window.addEventListener('mousedown', cancel);
    return () => {
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('keydown', cancel);
      window.removeEventListener('mousedown', cancel);
    };
  }, [playing]);

  useEffect(() => () => cancelAnimationFrame(playRaf.current), []);

  // "Skip intro" jumps past the cinematic to the About section.
  const skipIntro = () => {
    stopPlay();
    const about = document.getElementById('about');
    if (about) {
      const top = about.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({
        top,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    } else {
      window.scrollTo({ top: sectionEndY(), behavior: 'smooth' });
    }
  };

  const activeChapter = chapter;

  return (
    <section
      ref={containerRef}
      aria-label="Welcome to my portfolio — laptop cinematic"
      className="relative h-[450vh] bg-[#050914]"
    >
      {/* Sticky full-screen viewport: canvas pinned while the track scrolls */}
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden flex items-center justify-center perspective-2000">
        {/* Loading overlay — only until the FIRST frame decodes; the rest of
            the sequence streams in behind the already-painted canvas. */}
        {!ready && showLoader && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#050914]">
            <div className="text-[#a6b6d4] font-mono text-[10px] uppercase tracking-[0.5em] mb-4">
              Syncing Core Frames... {loadingProgress}%
            </div>
            <div className="w-1/4 h-[1px] bg-[#a6b6d4]/10 overflow-hidden">
              <div
                className="h-full bg-[#a6b6d4] transition-all duration-300 ease-out"
                style={{ width: `${Math.max(6, loadingProgress)}%` }}
              />
            </div>
          </div>
        )}

        {/* The laptop frames, drifting in 3D while they scrub */}
        <motion.div
          ref={canvasWrapRef}
          role="button"
          tabIndex={0}
          aria-label={playing ? 'Stop the welcome intro' : 'Play the welcome intro'}
          onClick={playIntro}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              playIntro();
            }
          }}
          style={{
            y,
            rotateX,
            rotateY,
            scale,
            z,
            transformStyle: "preserve-3d",
            cursor: playing ? 'default' : 'pointer',
          }}
          className="relative w-full h-full overflow-hidden will-change-transform focus-visible:outline-none"
        >
          <canvas ref={canvasRef} className="w-full h-full object-cover" />
        </motion.div>

        {/* Cinematic vignette */}
        <div className="absolute inset-0 pointer-events-none bg-radial-vignette opacity-40 z-10" />
        {/* Legibility scrim behind the heading */}
        <div className="absolute inset-0 pointer-events-none z-20 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.55)_0%,rgba(0,0,0,0)_70%)]" />

        {/* Welcome title, centered over the laptop */}
        <div
          ref={headingRef}
          style={{ opacity: 0 }}
          className="absolute inset-x-0 top-[46%] -translate-y-1/2 z-30 flex flex-col items-center justify-center text-center pointer-events-none px-6"
        >
          <h3 className="text-[#eef4ff] text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tighter leading-[0.95] drop-shadow-[0_4px_22px_rgba(0,0,0,0.9)]">
            Welcome to my <span className="text-[#a6b6d4]">Portfolio</span>
          </h3>
          <p className="mt-5 md:mt-7 text-[#a6b6d4] font-mono text-[10px] md:text-xs uppercase tracking-[0.6em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            Core System Interface
          </p>
        </div>

        {/* Chapter bar — shows the visitor where this long scroll is going */}
        <nav
          aria-label="Intro chapters"
          className="absolute bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[#64789c]/50 bg-black/65 px-2 py-1.5 backdrop-blur-md"
        >
          <ol className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] sm:text-[11px]">
            {[
              { label: 'Welcome', href: null },
              { label: 'About', href: '#about' },
              { label: 'Work', href: '#projects' },
            ].map((chapter, i) => {
              const active = activeChapter === chapter.label;
              const cls = `rounded-full px-3 py-1.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] ${
                active
                  ? 'bg-[#6ca6ff] text-[#080d1a]'
                  : 'text-[#a6b6d4] hover:text-[#e6eeff]'
              }`;
              return (
                <li key={chapter.label} className="flex items-center gap-1">
                  {i > 0 && (
                    <span aria-hidden className="px-0.5 text-[#64789c]">
                      ·
                    </span>
                  )}
                  {chapter.href ? (
                    <a
                      href={chapter.href}
                      aria-current={active ? 'step' : undefined}
                      className={cls}
                    >
                      {chapter.label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      aria-current={active ? 'step' : undefined}
                      onClick={() => {
                        stopPlay();
                        const el = containerRef.current;
                        if (el) {
                          const top = el.getBoundingClientRect().top + window.scrollY;
                          window.scrollTo({
                            top,
                            behavior: reduceMotion ? 'auto' : 'smooth',
                          });
                        }
                      }}
                      className={cls}
                    >
                      {chapter.label}
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Skip intro — straight to About for visitors in a hurry */}
        <button
          type="button"
          onClick={skipIntro}
          className="absolute bottom-6 right-4 z-40 rounded-full border border-[#64789c]/60 bg-black/65 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#eef4ff] backdrop-blur-md transition-colors duration-200 hover:border-[#6ca6ff]/80 hover:text-[#8fbeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] sm:right-6 sm:text-[11px]"
        >
          Skip intro ↓
        </button>
      </div>
    </section>
  );
};

export default function FrameScrollAnimation(props) {
  // Phones skip this cinematic entirely (removed per design) so the page
  // flows Hero → About without a heavy section — desktop keeps the full
  // 240-frame laptop sequence exactly as built.
  const isMobile = useIsMobile();
  // Save-Data users and 2G / slow-2G connections also skip the 240 frames,
  // so the page stays fast on slow networks.
  const conn = typeof navigator !== 'undefined' ? navigator.connection : null;
  const slowNetwork = Boolean(
    conn && (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g')
  );
  return isMobile || slowNetwork ? null : <DesktopFrame {...props} />;
}
