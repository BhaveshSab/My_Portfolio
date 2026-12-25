import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import useIsMobile from '../utils/useIsMobile';
import { createFrameSequence } from '../utils/frameSequence';
import { FiArrowRight, FiDownload } from 'react-icons/fi';
import { TextShimmer } from './ui/text-shimmer';

/**
 * Person cinematic — 117 exported frames (1920×1080 upscaled export,
 * Gemini watermark removed), scrubbed by scroll.
 * One scrollYProgress drives the frames AND the copy, so nothing
 * ever plays on its own, jumps, or fights a second animation.
 *
 * Sequence while you scroll the 300vh track (the whole clip + copy finishes
 * in ~3 viewport heights of scrolling):
 *   0.00–0.60  brand + title (title always visible), then the three role
 *              lines stage in one by one
 *   0.58–0.72  quote + name (right side)
 *   0.72–0.82  CTAs + gold stamp (bottom)
 *   0.88–1.00  the whole hero dims, blurs and hands off to the next section
 *
 * NOTE: opacity/filter values are applied imperatively instead of through
 * framer's `style={{ opacity: motionValue }}` path. Scroll-linked
 * opacity/filter styles are animated via the Web Animations API, and on
 * framer-motion 12.38.x AND 13.2.x those animations scrub against WHOLE-PAGE
 * scroll instead of the tracked element's offset (verified empirically). The
 * `useScroll` MotionValue itself IS section-scoped (transforms update
 * correctly), so scrubbing opacity/filter from that MotionValue keeps every
 * property locked to the hero's own track.
 */
const FRAME_COUNT = 117;
// Clean upscaled clip (Downloads/ezgif-2673827a9709ae4d-jpg.zip) — 1920×1080
// with the Gemini watermark removed from the source, so the full frame is
// used with no corner masking.
const frameUrl = (index) =>
  `/hero-frames/ezgif-frame-${String(index + 1).padStart(3, '0')}.jpg?v=7`;

/**
 * Scroll windows (fraction of hero scroll progress 0..1).
 */
const REVEAL = {
  roleOne: [0.0, 0.2], // SOFTWARE ENGINEER
  roleTwo: [0.2, 0.4], // FULL STACK DEVELOPMENT
  roleThree: [0.4, 0.6], // AI ORCHESTRATION
  quote: [0.58, 0.66],
  name: [0.62, 0.72],
  buttons: [0.72, 0.82],
  stamp: [0.72, 0.82],
};

/**
 * Reveal wrapper — opacity + y scrubbed from the hero's own scroll progress.
 * Written imperatively so the reveal is locked to the section progress
 * (see the note at the top of this file).
 */
function Reveal({ progress, range, className, children, y = 30 }) {
  const ref = useRef(null);
  const opacity = useTransform(progress, range, [0, 1]);
  const translateY = useTransform(progress, range, [y, 0]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      el.style.opacity = opacity.get().toFixed(4);
      el.style.transform = `translateY(${translateY.get().toFixed(2)}px)`;
    };
    apply();
    const un1 = opacity.on('change', apply);
    const un2 = translateY.on('change', apply);
    return () => {
      un1();
      un2();
    };
  }, [opacity, translateY]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

function DesktopHero() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const sequenceRef = useRef(null);
  const renderRef = useRef(null);
  const bgWrapRef = useRef(null);
  const canvasFadeRef = useRef(null);
  const brandRef = useRef(null);
  const titleRef = useRef(null);
  const uiRef = useRef(null);
  const hintRef = useRef(null);
  // `ready` flips on the FIRST decoded frame (not the last), so the hero
  // paints immediately and the rest of the clip streams in behind it.
  const [ready, setReady] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // --- ONE scroll source of truth for the whole section ---
  const { scrollYProgress: rawProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  // Smooth the raw progress with a spring so the scrubbed frames glide but
  // track the wheel closely on the short 3-screen track (snappier than the
  // old 560vh pacing).
  const scrollYProgress = useSpring(rawProgress, {
    stiffness: 150,
    damping: 32,
    mass: 0.55,
    restDelta: 0.0005,
  });

  // --- Background sync: scrub the frames + breathe the scene ---
  const frame = useTransform(scrollYProgress, [0, 0.92], [0, FRAME_COUNT - 1]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);
  const bgBrightness = useTransform(scrollYProgress, [0.5, 1], [1, 0.4]);
  const canvasBlur = useTransform(
    scrollYProgress,
    [0.9, 1],
    ['blur(0px)', 'blur(14px)']
  );

  // --- Copy staging ---
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const brandY = useTransform(scrollYProgress, [0, 1], [0, -12]);
  const uiOpacity = useTransform(scrollYProgress, [0.88, 1], [1, 0]);
  const canvasOpacity = useTransform(scrollYProgress, [0.92, 1], [1, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.1], [0.6, 0]);

  // Apply every opacity / filter / extra transform from the MotionValues so
  // they all follow the hero's section progress (not the page's).
  useEffect(() => {
    const sync = () => {
      if (bgWrapRef.current) {
        bgWrapRef.current.style.transform = `scale(${bgScale.get().toFixed(4)})`;
        // Only attach a filter when it actually changes the pixels — an
        // identity `brightness(1)` filter still forces a full-screen filter
        // pass on every scroll frame.
        const brightness = bgBrightness.get();
        bgWrapRef.current.style.filter =
          brightness < 0.999 ? `brightness(${brightness.toFixed(4)})` : '';
      }
      if (canvasFadeRef.current) {
        canvasFadeRef.current.style.opacity = canvasOpacity.get().toFixed(3);
        const blurValue = canvasBlur.get();
        canvasFadeRef.current.style.filter =
          blurValue === 'blur(0px)' ? '' : blurValue;
      }
      if (brandRef.current) brandRef.current.style.transform = `translateY(${brandY.get().toFixed(2)}px)`;
      if (titleRef.current) titleRef.current.style.transform = `translateY(${titleY.get().toFixed(2)}px)`;
      if (uiRef.current) uiRef.current.style.opacity = uiOpacity.get().toFixed(3);
      if (hintRef.current) hintRef.current.style.opacity = hintOpacity.get().toFixed(3);
    };
    sync();
    const mvs = [
      bgScale,
      bgBrightness,
      canvasOpacity,
      canvasBlur,
      brandY,
      titleY,
      uiOpacity,
      hintOpacity,
    ];
    const unsubs = mvs.map((mv) => mv.on('change', sync));
    return () => unsubs.forEach((un) => un());
  }, [
    bgScale,
    bgBrightness,
    canvasOpacity,
    canvasBlur,
    brandY,
    titleY,
    uiOpacity,
    hintOpacity,
  ]);

  // Stream the frames in: frame 0 first at high priority, the rest through a
  // 6-connection pool. Painting starts on the first decoded frame.
  useEffect(() => {
    const sequence = createFrameSequence({
      count: FRAME_COUNT,
      urlFor: frameUrl,
      concurrency: 6,
      onFirstFrame: () => setReady(true),
      onProgress: (settled, total) => {
        setLoadingProgress(Math.floor((settled / total) * 100));
        if (renderRef.current) renderRef.current();
      },
    });
    sequenceRef.current = sequence;
    return () => {
      sequence.cancel();
      if (sequenceRef.current === sequence) sequenceRef.current = null;
    };
  }, []);

  // Draw frames onto the canvas whenever the scroll-driven frame changes
  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const render = () => {
      if (!canvasRef.current || !sequenceRef.current) return;
      const index = Math.max(
        0,
        Math.min(FRAME_COUNT - 1, Math.round(frame.get()))
      );
      // Nearest decoded frame — scrubbing never stalls on an in-flight one.
      const img = sequenceRef.current.get(index);
      if (!img || !img.complete || img.naturalHeight === 0) return;

      const { clientWidth: cw, clientHeight: ch } = canvasRef.current;
      // Size the backing store to the display's REAL pixel density. The old
      // 1.5x cap meant any screen above that (Retina Macs = 2x, most Windows
      // laptops at 150-200% scaling, phones at 2-3x) forced the browser to
      // upscale this already-lower-res canvas a SECOND time to fill the
      // physical screen — a double blur. Capped at 3x only as a sane ceiling
      // against pathological values, not to save resolution.
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const bw = Math.max(1, Math.round(cw * dpr));
      const bh = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      // No filter chain — the 1920x1080 export is already clean, and a
      // contrast/saturation lift here softened fine detail. Keep the frame a
      // plain, unfiltered draw so it reads crisp instead of processed.

      ctx.clearRect(0, 0, cw, ch);
      // Exact cover fit — no extra push-in zoom. The clip is a clean
      // 1920×1080 upscaled export with the Gemini watermark already removed,
      // so the whole frame is used; any extra ZOOM factor here only magnifies
      // the source past its native resolution for no visual benefit.
      const scale = Math.max(cw / img.width, ch / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const x = (cw - dw) / 2;
      const y = (ch - dh) / 2;
      ctx.drawImage(img, x, y, dw, dh);
    };

    renderRef.current = render;
    const onResize = () => render();
    render();

    const unsubscribe = frame.on('change', render);
    window.addEventListener('resize', onResize);
    return () => {
      renderRef.current = null;
      unsubscribe();
      window.removeEventListener('resize', onResize);
    };
  }, [ready, frame]);

  return (
    <section
      ref={sectionRef}
      data-hero
      id="hero"
      aria-label="Hero — Engineering scalable systems & agentic AI"
      className="relative h-[300vh] bg-black font-sans tracking-wide"
    >
      {/* Sticky viewport: the content is pinned while you scroll the 300vh
          track — the full 117-frame clip + all copy now complete in ~3
          viewport heights of scrolling, with a light spring smoothing the
          scrub so the frames still glide rather than snap. */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Loading state — only until the FIRST frame decodes; the rest of the
            clip streams in behind the already-visible hero. */}
        {!ready && (
          <div className="absolute inset-0 z-[70] flex flex-col items-center justify-center bg-black">
            <div className="text-[#E8DFD8]/70 font-mono text-xs uppercase tracking-[0.3em] mb-4">
              &gt; INITIALIZING_CORE_SYSTEM
            </div>
            <div className="w-64 h-[1px] bg-[#cbb59d]/10 overflow-hidden">
              <div
                className="h-full bg-[#cbb59d] transition-all duration-300 ease-out"
                style={{ width: `${Math.max(8, loadingProgress)}%` }}
              />
            </div>
          </div>
        )}

        {/* --- AMBIENT BACKGROUND (z-0) --- */}
        <div
          className="absolute inset-0 z-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* --- PERSON FRAME ANIMATION (z-10), scrubbed by scroll --- */}
        <div
          ref={bgWrapRef}
          className="absolute inset-0 z-10 will-change-transform"
          style={{ transform: 'scale(1)' }}
        >
          <div
            ref={canvasFadeRef}
            className="absolute inset-0 will-change-[opacity,filter]"
            style={{ opacity: 1 }}
          >
            <canvas ref={canvasRef} className="h-full w-full object-cover" />
          </div>
        </div>

        {/* Cinematic vignette — pulls the eye to the subject, tightens the edges */}
        <div
          className="absolute inset-0 z-[15] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 125% 95% at 50% 40%, transparent 42%, rgba(0,0,0,0.65) 100%)',
          }}
        />

        {/* Legibility scrim — hugs the LEFT copy column (brand / title / roles
            / CTAs) and fades out across the open middle of the frame instead
            of sweeping the full width, so the subject's face is not shaded.
            Text keeps its backing from this band plus its own drop-shadows. */}
        <div
          className="absolute inset-y-0 left-0 z-20 w-[62%] pointer-events-none"
          style={{
            background:
              'linear-gradient(to right, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.6) 24%, rgba(0,0,0,0.34) 48%, rgba(0,0,0,0.08) 78%, rgba(0,0,0,0) 100%)',
          }}
        />
        {/* Bottom fade — shortened so it only cushions the bottom CTAs, not the
            lower-middle of the subject */}
        <div className="absolute inset-x-0 bottom-0 z-20 h-32 pointer-events-none bg-gradient-to-t from-black/60 to-transparent" />

        {/* Right-edge melt — the frame's right boundary dissolves into the
            black canvas instead of stopping on a hard edge */}
        <div
          className="absolute inset-y-0 right-0 z-20 w-[14vw] pointer-events-none hidden lg:block"
          style={{
            background:
              'linear-gradient(to left, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.18) 45%, transparent 100%)',
          }}
        />

        {/* --- TEXT OVERLAY (z-50, strictly above the canvas) --- */}
        <div
          ref={uiRef}
          className="portfolio-ui absolute inset-0 z-50 px-8 md:px-[6%] lg:px-[7%] pointer-events-none"
          style={{ opacity: 1 }}
        >
          {/* LEFT — branding + title (always visible, high contrast) */}
          <div className="absolute left-8 md:left-[6%] lg:left-[7%] top-1/2 -translate-y-1/2 max-w-[60vw] md:max-w-[50%] lg:max-w-[52%]">
            <div ref={brandRef} className="mb-5 will-change-transform">
              <p
                className="text-[#F0E9E1] text-sm md:text-lg tracking-[0.3em] uppercase"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 14px rgba(0,0,0,0.8)' }}
              >
                Bhavesh Sabnani.
              </p>
            </div>

            <div ref={titleRef} className="will-change-transform">
              <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-6xl xl:text-[clamp(3.5rem,4.2vw,5.25rem)] font-black tracking-tight leading-[0.98] uppercase drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]">
                <TextShimmer
                  className="whitespace-pre-line [--base-gradient-color:#FFF3D0]"
                  duration={3.2}
                  baseGradient="linear-gradient(to right, #D4AF37, #E8DFD8)"
                >
                  {'Engineering\nScalable Systems\n& Agentic AI'}
                </TextShimmer>
              </h1>
              <p
                className="mt-4 md:mt-5 text-sm md:text-base lg:text-lg text-[#F0E9E1] max-w-xl lg:max-w-2xl leading-relaxed"
                style={{
                  textShadow:
                    '0 1px 2px rgba(0,0,0,0.95), 0 2px 16px rgba(0,0,0,0.85)',
                }}
              >
                <span className="font-semibold text-[#F7F2EB]">Full-Stack Engineer</span>{' '}
                shipping high-concurrency{' '}
                <span className="font-medium text-[#E9C767]">Node.js &amp; NestJS</span>{' '}
                backends, fluid{' '}
                <span className="font-medium text-[#E9C767]">React &amp; TypeScript</span>{' '}
                interfaces, and autonomous{' '}
                <span className="font-medium text-[#E9C767]">LLM orchestration</span>{' '}
                pipelines &mdash; secure, real-time systems built to scale.
              </p>
            </div>

            {/* Sequential role lines, staged one scroll window at a time */}
            <div className="mt-6 md:mt-8 flex flex-wrap gap-x-8 gap-y-4">
              <Reveal progress={scrollYProgress} range={REVEAL.roleOne} y={40}>
                <span
                  className="inline-flex items-center gap-2.5 text-[#F0E9E1] font-mono text-xs md:text-sm lg:text-base font-medium uppercase tracking-[0.28em]"
                  style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 14px rgba(0,0,0,0.85)' }}
                >
                  <span className="h-2 w-2 bg-[#D4AF37]" />
                  Software Engineer
                </span>
              </Reveal>
              <Reveal progress={scrollYProgress} range={REVEAL.roleTwo} y={40}>
                <span
                  className="inline-flex items-center gap-2.5 text-[#F0E9E1] font-mono text-xs md:text-sm lg:text-base font-medium uppercase tracking-[0.28em]"
                  style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 14px rgba(0,0,0,0.85)' }}
                >
                  <span className="h-2 w-2 bg-[#D4AF37]" />
                  Full Stack Development
                </span>
              </Reveal>
              <Reveal progress={scrollYProgress} range={REVEAL.roleThree} y={40}>
                <span
                  className="inline-flex items-center gap-2.5 text-[#F0E9E1] font-mono text-xs md:text-sm lg:text-base font-medium uppercase tracking-[0.28em]"
                  style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 14px rgba(0,0,0,0.85)' }}
                >
                  <span className="h-2 w-2 bg-[#D4AF37]" />
                  AI Orchestration
                </span>
              </Reveal>
            </div>
          </div>

          {/* RIGHT — quote + name */}
          <div className="absolute right-8 md:right-[6%] lg:right-[7%] top-1/2 -translate-y-1/2 max-w-[32vw] md:max-w-[26%] text-right">
            <Reveal progress={scrollYProgress} range={REVEAL.quote} y={26}>
              <p
                className="text-[#F0E9E1] text-base md:text-lg lg:text-xl italic leading-relaxed tracking-wide"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 16px rgba(0,0,0,0.9)' }}
              >
                &ldquo;Code is my craft. Impact is my goal.&rdquo;
              </p>
            </Reveal>
            <Reveal
              progress={scrollYProgress}
              range={REVEAL.name}
              className="mt-4 flex items-center justify-end gap-2"
              y={22}
            >
              <span
                className="text-[#E9C767] font-mono text-base md:text-lg"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}
              >
                &lt; /&gt;
              </span>
              <span
                className="text-[#F0E9E1] text-base md:text-lg font-medium tracking-wide"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 14px rgba(0,0,0,0.85)' }}
              >
                Bhavesh
              </span>
            </Reveal>
          </div>

          {/* BOTTOM LEFT — CTAs */}
          <div className="absolute left-8 md:left-[6%] lg:left-[7%] bottom-10 md:bottom-14 flex flex-wrap gap-5 pointer-events-auto">
            <Reveal progress={scrollYProgress} range={REVEAL.buttons} y={24}>
              <a
                href="#projects"
                className="group inline-flex items-center gap-3 px-8 py-3 border border-[#E8DFD8]/40 bg-black/30 text-[#E8DFD8] font-mono text-xs md:text-sm uppercase tracking-[0.22em] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all duration-300 rounded-sm backdrop-blur-md"
              >
                Explore My Work
                <FiArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </a>
            </Reveal>
            <Reveal progress={scrollYProgress} range={REVEAL.buttons} y={24}>
              <a
                href="/resume.pdf"
                className="group inline-flex items-center gap-3 px-8 py-3 border border-[#E8DFD8]/40 bg-black/30 text-[#E8DFD8] font-mono text-xs md:text-sm uppercase tracking-[0.22em] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all duration-300 rounded-sm backdrop-blur-md"
              >
                Download Resume
                <FiDownload size={18} className="transition-transform group-hover:translate-y-0.5" />
              </a>
            </Reveal>
          </div>

          {/* BOTTOM RIGHT — gold code stamp */}
          <div className="absolute right-8 md:right-[6%] lg:right-[7%] bottom-10 md:bottom-14 text-[#D4AF37]">
            <Reveal progress={scrollYProgress} range={REVEAL.stamp} y={22}>
              <span className="font-mono text-3xl md:text-4xl">&lt; /&gt;</span>
            </Reveal>
          </div>
        </div>

        {/* Scroll hint — fades away once the sequence starts */}
        <div
          ref={hintRef}
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 text-[#E8DFD8]/70 font-mono text-[11px] uppercase tracking-[0.4em] pointer-events-none"
          style={{ opacity: 0.6 }}
        >
          Scroll
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* MOBILE — phones get a lightweight hero: ONE static frame instead of */
/* the 117-frame canvas scrub (which fights touch scrolling and stalls  */
/* on phones), and the copy sits in normal flow with a single timed     */
/* stagger entrance instead of scroll-scrubbed reveals. Nothing heavy,  */
/* nothing scroll-linked — everything is readable the moment it lands.  */
/* Desktop keeps the full cinematic above, untouched.                   */
/* ------------------------------------------------------------------ */
const MOBILE_STATIC_FRAME = frameUrl(55);

const mobileStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } },
};

const mobileItem = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

function MobileHero() {
  return (
    <section
      data-hero
      id="hero"
      aria-label="Hero — Engineering scalable systems & agentic AI"
      className="relative min-h-screen bg-black font-sans tracking-wide overflow-hidden"
    >
      {/* Static frame — one image, object-cover, no canvas, no preload storm */}
      <div className="absolute inset-0">
        <img
          src={MOBILE_STATIC_FRAME}
          alt=""
          aria-hidden
          className="h-full w-full object-cover"
          loading="eager"
        />
        {/* Legibility scrims — lightened so the portrait subject stays visible
            on phones (the copy carries its own drop-shadows) */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/10" />
      </div>

      {/* Cinematic vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 125% 95% at 50% 40%, transparent 42%, rgba(0,0,0,0.65) 100%)',
        }}
      />

      {/* Copy — normal flow, one-time staggered entrance */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={mobileStagger}
        className="relative z-50 flex min-h-screen flex-col justify-center px-6 sm:px-10 pb-16 pt-24"
      >
        <motion.div variants={mobileItem}>
          <p
            className="text-[#F0E9E1] text-sm tracking-[0.3em] uppercase"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 14px rgba(0,0,0,0.8)' }}
          >
            Bhavesh Sabnani.
          </p>
        </motion.div>

        <motion.div variants={mobileItem} className="mt-4">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-[1.02] uppercase drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]">
            <TextShimmer
              className="whitespace-pre-line [--base-gradient-color:#FFF3D0]"
              duration={3.2}
              baseGradient="linear-gradient(to right, #D4AF37, #E8DFD8)"
            >
              {'Engineering\nScalable Systems\n& Agentic AI'}
            </TextShimmer>
          </h1>
          <p
            className="mt-4 text-sm text-[#F0E9E1] max-w-xl leading-relaxed"
            style={{
              textShadow: '0 1px 2px rgba(0,0,0,0.95), 0 2px 16px rgba(0,0,0,0.85)',
            }}
          >
            <span className="font-semibold text-[#F7F2EB]">Full-Stack Engineer</span>{' '}
            shipping high-concurrency{' '}
            <span className="font-medium text-[#E9C767]">Node.js &amp; NestJS</span>{' '}
            backends, fluid{' '}
            <span className="font-medium text-[#E9C767]">React &amp; TypeScript</span>{' '}
            interfaces, and autonomous{' '}
            <span className="font-medium text-[#E9C767]">LLM orchestration</span>{' '}
            pipelines &mdash; secure, real-time systems built to scale.
          </p>
        </motion.div>

        {/* Role tags — all three visible at once on mobile (no scroll staging) */}
        <motion.div
          variants={mobileItem}
          className="mt-6 flex flex-wrap gap-x-5 gap-y-3"
        >
          {['Software Engineer', 'Full Stack Development', 'AI Orchestration'].map(
            (role) => (
              <span
                key={role}
                className="inline-flex items-center gap-2.5 text-[#F0E9E1] font-mono text-xs font-medium uppercase tracking-[0.28em]"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 14px rgba(0,0,0,0.85)' }}
              >
                <span className="h-2 w-2 bg-[#D4AF37]" />
                {role}
              </span>
            )
          )}
        </motion.div>

        {/* Quote + name */}
        <motion.div variants={mobileItem} className="mt-7">
          <p
            className="text-[#F0E9E1] text-base italic leading-relaxed tracking-wide"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 16px rgba(0,0,0,0.9)' }}
          >
            &ldquo;Code is my craft. Impact is my goal.&rdquo;
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[#E9C767] font-mono text-base">&lt; /&gt;</span>
            <span
              className="text-[#F0E9E1] text-base font-medium tracking-wide"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95), 0 2px 14px rgba(0,0,0,0.85)' }}
            >
              Bhavesh
            </span>
          </div>
        </motion.div>

        {/* CTAs */}
        <motion.div variants={mobileItem} className="mt-8 flex flex-wrap gap-4">
          <a
            href="#projects"
            className="inline-flex items-center gap-3 px-7 py-3 border border-[#E8DFD8]/40 bg-black/30 text-[#E8DFD8] font-mono text-xs uppercase tracking-[0.22em] rounded-sm backdrop-blur-md transition-colors"
          >
            Explore My Work
            <FiArrowRight size={18} />
          </a>
          <a
            href="/resume.pdf"
            className="inline-flex items-center gap-3 px-7 py-3 border border-[#E8DFD8]/40 bg-black/30 text-[#E8DFD8] font-mono text-xs uppercase tracking-[0.22em] rounded-sm backdrop-blur-md transition-colors"
          >
            Download Resume
            <FiDownload size={18} />
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}

export default function Hero() {
  // Phones render the lightweight variant; tablets & desktop keep the full
  // 117-frame scroll-scrubbed cinematic exactly as built.
  const isMobile = useIsMobile();
  return isMobile ? <MobileHero /> : <DesktopHero />;
}
