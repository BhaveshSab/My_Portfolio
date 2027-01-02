import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight, FiDownload } from 'react-icons/fi';
import { TextShimmer } from './ui/text-shimmer';
import HeroBackground from './HeroBackground';

/**
 * Hero — midnight-navy rooftop night video plays at the start of the site.
 *
 * NO scroll-linked animation anymore: the copy is fully visible the moment
 * the page loads, staged by one short timed stagger (disabled for
 * prefers-reduced-motion). Darkness only sits behind the text column —
 * the video itself plays clean and bright everywhere else.
 *
 * The old 117-frame person scrub is gone (removed along with
 * public/hero-frames); the background is HeroBackground: a looping muted
 * rooftop clip with a static-keyframe fallback for reduced motion / video
 * load failure.
 */

/** Role accent dots — periwinkle / violet / warm amber (skyline lights echo). */
const ROLE_DOTS = ['#6ca6ff', '#7b6dff', '#f0b36a'];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

function RoleLine({ dot, children }) {
  return (
    <span
      className="inline-flex items-center gap-2 text-[#eef4ff] font-mono text-[10.5px] sm:text-xs md:text-sm font-medium uppercase tracking-[0.18em] md:tracking-[0.24em] whitespace-nowrap"
      style={{ textShadow: '0 1px 3px rgba(5,9,20,0.9), 0 2px 10px rgba(5,9,20,0.7)' }}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: dot, boxShadow: `0 0 8px ${dot}aa` }}
      />
      {children}
    </span>
  );
}

export default function Hero() {
  // One hero for desktop AND phones — same video, same layout, same timing.
  const [reduceMotion, setReduceMotion] = useState(false);
  // Background-first reveal: the copy waits for the rooftop scene (poster or
  // video) to be on screen so text never appears on a bare dark panel.
  const [bgReady, setBgReady] = useState(false);
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    const onChange = (e) => setReduceMotion(e.matches);
    mq.addEventListener ? mq.addEventListener('change', onChange) : mq.addListener(onChange);
    return () => {
      mq.removeEventListener ? mq.removeEventListener('change', onChange) : mq.removeListener(onChange);
    };
  }, []);

  useEffect(() => {
    if (reduceMotion || bgReady) {
      setReveal(true);
      return undefined;
    }
    // Safety net: never hold the copy back for more than 1.2s.
    const t = setTimeout(() => setReveal(true), 1200);
    return () => clearTimeout(t);
  }, [bgReady, reduceMotion]);

  return (
    <section
      data-hero
      id="hero"
      aria-label="Hero — Engineering scalable systems & agentic AI"
      className="relative flex min-h-screen items-center overflow-hidden bg-[#050914] font-sans tracking-wide"
    >
      {/* --- ROOFTOP NIGHT VIDEO BACKGROUND (z-0): dots + navbar blend only,
          no full-screen darkness --- */}
      <HeroBackground onReady={() => setBgReady(true)} />

      {/* Darkness ONLY behind the text column (left on desktop, soft ellipse
          behind the copy on mobile) — the video stays bright everywhere else */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_60%_75%_at_28%_55%,rgba(8,13,26,0.72)_0%,rgba(8,13,26,0.35)_45%,transparent_72%)] md:bg-[linear-gradient(90deg,rgba(8,13,26,0.82)_0%,rgba(8,13,26,0.62)_30%,rgba(8,13,26,0.18)_58%,transparent_80%)]" />

      {/* --- COPY — visible immediately, one short stagger, no scroll link --- */}
      <motion.div
        initial={reduceMotion ? false : 'hidden'}
        animate={reduceMotion || reveal ? 'show' : 'hidden'}
        variants={stagger}
        className="relative z-50 flex w-full max-w-[860px] flex-col px-6 py-24 sm:px-10 md:px-[6%] lg:px-[6%]"
      >
        {/* Role tags — phones: under the paragraph; desktop: on top of the headline */}
        <motion.div
          variants={item}
          className="order-2 mt-6 flex flex-nowrap items-center gap-x-5 md:order-1 md:mt-0 md:mb-5 md:gap-x-8"
        >
          {['Software Engineer', 'Full Stack Development'].map(
            (role, i) => (
              <RoleLine key={role} dot={ROLE_DOTS[i % ROLE_DOTS.length]}>
                {role}
              </RoleLine>
            )
          )}
        </motion.div>

        <motion.div variants={item} className="order-1 md:order-2">
          <h1 className="text-3xl sm:text-4xl md:text-6xl xl:text-[clamp(3.5rem,4.2vw,5.25rem)] font-black tracking-tight leading-[0.98] uppercase drop-shadow-[0_4px_18px_rgba(5,9,20,0.8)]">
            <TextShimmer
              className="whitespace-pre-line [--base-gradient-color:#cfe3ff]"
              duration={3.2}
              baseGradient="linear-gradient(to right, #6ca6ff, #cfe3ff)"
            >
              {'Engineering\nScalable Systems\n& Agentic AI'}
            </TextShimmer>
          </h1>
          <p
            className="mt-4 md:mt-5 text-sm md:text-base lg:text-lg text-[#a6b6d4] max-w-xl lg:max-w-2xl leading-relaxed"
            style={{ textShadow: '0 1px 2px rgba(5,9,20,0.9), 0 2px 14px rgba(5,9,20,0.7)' }}
          >
            <span className="font-semibold text-[#eef4ff]">Full-Stack Engineer</span>{' '}
            shipping high-concurrency{' '}
            <span className="font-medium text-[#8fbeff]">Node.js &amp; NestJS</span>{' '}
            backends, fluid{' '}
            <span className="font-medium text-[#9c92ff]">React &amp; TypeScript</span>{' '}
            interfaces, and autonomous{' '}
            <span className="font-medium text-[#8fbeff]">LLM orchestration</span>{' '}
            pipelines &mdash; secure, real-time systems built to scale.
          </p>
        </motion.div>

        {/* CTAs — larger, rounded, side by side */}
        <motion.div
          variants={item}
          className="order-4 mt-8 flex flex-nowrap items-center gap-2.5 sm:gap-4 md:order-3 md:mt-7 md:gap-5"
        >
          <a
            href="#projects"
            className="group inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap px-4 py-2.5 sm:px-7 sm:py-3 md:px-8 md:py-3.5 bg-[#6ca6ff] text-[#080d1a] font-mono text-[10.5px] sm:text-xs md:text-sm uppercase tracking-[0.16em] md:tracking-[0.2em] hover:bg-[#8fbeff] transition-all duration-300 rounded-xl shadow-[0_0_28px_rgba(108,166,255,0.22)] hover:shadow-[0_0_36px_rgba(108,166,255,0.4)] font-semibold"
          >
            Explore My Work
            <FiArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="/resume.pdf"
            className="group inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap px-4 py-2.5 sm:px-7 sm:py-3 md:px-8 md:py-3.5 border border-[rgba(143,193,255,0.22)] bg-[rgba(14,23,42,0.58)] backdrop-blur-md text-[#eef4ff] font-mono text-[10.5px] sm:text-xs md:text-sm uppercase tracking-[0.16em] md:tracking-[0.2em] hover:border-[rgba(123,109,255,0.52)] hover:text-[#cfe3ff] hover:shadow-[0_0_28px_rgba(123,109,255,0.2)] transition-all duration-300 rounded-xl"
          >
            Download Resume
            <FiDownload size={18} className="transition-transform group-hover:translate-y-0.5" />
          </a>
        </motion.div>

        {/* Quote — phones: between roles and CTAs; desktop: under the CTAs */}
        <motion.div variants={item} className="order-3 mt-7 md:order-4 md:mt-6">
          <p
            className="text-[#eef4ff] text-base md:text-lg lg:text-xl italic leading-relaxed tracking-wide"
            style={{ textShadow: '0 1px 3px rgba(5,9,20,0.9), 0 2px 14px rgba(5,9,20,0.75)' }}
          >
            &ldquo;Code is my craft. Impact is my goal.&rdquo;
          </p>
        </motion.div>
      </motion.div>

      {/* Scroll hint */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 text-[#8296ba] font-mono text-[11px] uppercase tracking-[0.4em] pointer-events-none animate-[heroHintPulse_2.6s_ease-in-out_infinite]">
        Scroll
      </div>
    </section>
  );
}
