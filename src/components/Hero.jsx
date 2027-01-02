import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight, FiDownload, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';
import { TextShimmer } from './ui/text-shimmer';
import HeroBackground from './HeroBackground';

/**
 * Hero — midnight-navy rooftop night video plays at the start of the site.
 *
 * Same copy on every breakpoint, two layouts:
 *   • phones  — bottom-anchored stack over the full-bleed scene: availability
 *               pill, big headline, accent role line, bio, pill CTAs, quote,
 *               then a bottom row of social links.
 *   • md+     — role tags on top, headline, bio, CTAs, quote under them.
 *
 * NO scroll-linked animation: the copy is fully visible the moment the page
 * loads, staged by one short timed stagger (disabled for prefers-reduced-motion).
 */

/** Role accent dots — periwinkle / violet / warm amber (skyline lights echo). */
const ROLE_DOTS = ['#6ca6ff', '#7b6dff', '#f0b36a'];

const SOCIALS = [
  { Icon: FiGithub, label: 'GitHub', href: 'https://github.com/BhaveshSab' },
  {
    Icon: FiLinkedin,
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/bhavesh-sabnani-256946372/',
  },
  { Icon: FiMail, label: 'Email', href: 'mailto:bhavesh.sabnani2005@gmail.com' },
];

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
  // One hero for desktop AND phones — same video, same copy, same timing.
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
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#050914] font-sans tracking-wide md:min-h-screen md:justify-center"
    >
      {/* --- ROOFTOP NIGHT VIDEO BACKGROUND (z-0) --- */}
      <HeroBackground onReady={() => setBgReady(true)} />

      {/* Scrim — phones: darkens the top bar and bottom copy zone so the
          scene stays bright mid-frame; desktop: darkness only on the left */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(5,9,20,0.5)_0%,rgba(5,9,20,0.06)_20%,rgba(5,9,20,0.3)_46%,rgba(5,9,20,0.82)_72%,#050914_100%)] md:bg-[linear-gradient(90deg,rgba(8,13,26,0.82)_0%,rgba(8,13,26,0.62)_30%,rgba(8,13,26,0.18)_58%,transparent_80%)]" />

      {/* --- COPY — visible immediately, one short stagger, no scroll link --- */}
      <motion.div
        initial={reduceMotion ? false : 'hidden'}
        animate={reduceMotion || reveal ? 'show' : 'hidden'}
        variants={stagger}
        className="relative z-50 flex w-full flex-1 flex-col justify-end px-6 pb-7 pt-24 sm:px-10 md:max-w-[860px] md:flex-none md:justify-center md:px-[6%] md:py-24"
      >
        {/* Desktop — role tags on top */}
        <motion.div
          variants={item}
          className="order-1 hidden flex-nowrap items-center gap-x-8 md:order-1 md:mb-5 md:flex"
        >
          {['Software Engineer', 'Full Stack Development'].map((role, i) => (
            <RoleLine key={role} dot={ROLE_DOTS[i % ROLE_DOTS.length]}>
              {role}
            </RoleLine>
          ))}
        </motion.div>

        {/* Headline */}
        <motion.div variants={item} className="order-2">
          <h1 className="text-[34px] font-black uppercase leading-[1.04] tracking-tight text-[#f4f8ff] drop-shadow-[0_4px_18px_rgba(5,9,20,0.8)] sm:text-[42px] md:text-6xl md:leading-[0.98] xl:text-[clamp(3.5rem,4.2vw,5.25rem)]">
            {/* Phones — solid white with the last line in the accent gradient */}
            <span className="md:hidden">
              Engineering
              <br />
              Scalable Systems
              <br />
              &amp;{' '}
              <span className="bg-gradient-to-r from-[#cfe3ff] via-[#6ca6ff] to-[#7b6dff] bg-clip-text text-transparent">
                Agentic AI
              </span>
            </span>
            {/* Desktop — shimmering headline (unchanged) */}
            <span className="hidden md:block">
              <TextShimmer
                className="whitespace-pre-line [--base-gradient-color:#cfe3ff]"
                duration={3.2}
                baseGradient="linear-gradient(to right, #6ca6ff, #cfe3ff)"
              >
                {'Engineering\nScalable Systems\n& Agentic AI'}
              </TextShimmer>
            </span>
          </h1>
        </motion.div>

        {/* Phones — accent role line with a typing caret */}
        <motion.div variants={item} className="order-3 mt-3 md:hidden">
          <p className="flex flex-wrap items-center gap-x-1.5 text-[19px] font-bold leading-snug tracking-tight">
            <span className="bg-gradient-to-r from-[#e6eeff] via-[#8fbeff] to-[#6ca6ff] bg-clip-text text-transparent">
              Software Engineer
            </span>
            <span className="text-[#6ca6ff]/60">·</span>
            <span className="bg-gradient-to-r from-[#8fbeff] via-[#7b6dff] to-[#a99bff] bg-clip-text text-transparent">
              Full Stack Development
            </span>
            <span
              aria-hidden
              className="inline-block h-[1.05em] w-[2.5px] animate-pulse rounded-full bg-[#8fbeff]"
            />
          </p>
        </motion.div>

        {/* Bio */}
        <motion.p
          variants={item}
          className="order-4 mt-4 max-w-xl text-[15px] leading-relaxed text-[#a6b6d4] md:order-3 md:mt-5 md:text-base lg:max-w-2xl lg:text-lg"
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
        </motion.p>

        {/* CTAs — phones: full pill buttons side by side; desktop: rounded rects */}
        <motion.div
          variants={item}
          className="order-5 mt-6 flex flex-nowrap items-center gap-3 md:order-4 md:mt-7 md:gap-5"
        >
          <a
            href="#projects"
            className="group inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#6ca6ff] px-3.5 py-3.5 text-[13px] font-semibold tracking-normal text-[#080d1a] shadow-[0_0_28px_rgba(108,166,255,0.28)] transition-all duration-300 hover:bg-[#8fbeff] hover:shadow-[0_0_36px_rgba(108,166,255,0.45)] md:flex-none md:gap-2.5 md:rounded-xl md:px-8 md:py-3.5 md:font-mono md:text-sm md:uppercase md:tracking-[0.2em]"
          >
            Explore My Work
            <FiArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="/resume.pdf"
            className="group inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[rgba(143,193,255,0.3)] bg-[rgba(14,23,42,0.58)] px-3.5 py-3.5 text-[13px] font-semibold tracking-normal text-[#eef4ff] backdrop-blur-md transition-all duration-300 hover:border-[rgba(123,109,255,0.52)] hover:text-[#cfe3ff] hover:shadow-[0_0_28px_rgba(123,109,255,0.2)] md:flex-none md:gap-2.5 md:rounded-xl md:border-[rgba(143,193,255,0.22)] md:px-8 md:py-3.5 md:font-mono md:text-sm md:uppercase md:tracking-[0.2em]"
          >
            Download Resume
            <FiDownload size={18} className="transition-transform group-hover:translate-y-0.5" />
          </a>
        </motion.div>

        {/* Quote */}
        <motion.div variants={item} className="order-6 mt-4 md:order-5 md:mt-6">
          <p
            className="text-[13.5px] italic leading-relaxed tracking-wide text-[#a6b6d4] md:text-lg lg:text-xl"
            style={{ textShadow: '0 1px 3px rgba(5,9,20,0.9), 0 2px 14px rgba(5,9,20,0.75)' }}
          >
            &ldquo;Code is my craft. Impact is my goal.&rdquo;
          </p>
        </motion.div>

        {/* Phones — bottom row: socials left, scroll hint right */}
        <motion.div
          variants={item}
          className="order-7 mt-6 flex items-center justify-between md:hidden"
        >
          <div className="flex items-center gap-2.5">
            {SOCIALS.map(({ Icon: SocialIcon, label, href }) => (
              <a
                key={label}
                href={href}
                {...(href.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                aria-label={label}
                title={label}
                className="grid h-10 w-10 place-items-center rounded-full border border-[#8fb2d8]/25 bg-[#0b1424]/60 text-[#dfe8f8] backdrop-blur-md transition-colors duration-300 hover:border-[#6ca6ff]/60 hover:text-[#6ca6ff]"
              >
                <SocialIcon size={18} aria-hidden />
              </a>
            ))}
          </div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.34em] text-[#8296ba]">
            Scroll
          </span>
        </motion.div>
      </motion.div>

      {/* Scroll hint — desktop only (phones carry it in the bottom row) */}
      <div className="absolute bottom-5 left-1/2 z-50 hidden -translate-x-1/2 font-mono text-[11px] uppercase tracking-[0.4em] text-[#8296ba] pointer-events-none animate-[heroHintPulse_2.6s_ease-in-out_infinite] md:block">
        Scroll
      </div>
    </section>
  );
}
