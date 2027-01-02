import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiAward,
  FiBookOpen,
  FiCode,
  FiDownload,
  FiGithub,
  FiInstagram,
  FiLayers,
  FiLinkedin,
} from 'react-icons/fi';
import { TextShimmer } from './ui/text-shimmer';
import ContributionsHeatmap from './ContributionsHeatmap';

// Shared ease so every reveal in this section moves with the same rhythm.
const EASE = [0.22, 1, 0.36, 1];

// Per-letter reveal of the big heading — each glyph rises on its own beat so
// the title reads as an animated cascade the moment it scrolls into view.
const HEADING_LEAD = 'About';
const HEADING_ACCENT = 'Me.';

// Social row under the portrait CTA (same profiles as the rest of the site).
const SOCIALS = [
  { Icon: FiGithub, label: 'GitHub', url: 'https://github.com/BhaveshSab' },
  {
    Icon: FiLinkedin,
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/bhavesh-sabnani-256946372/',
  },
  { Icon: FiInstagram, label: 'Instagram', url: 'https://www.instagram.com/bhaveshsab184' },
];

/**
 * In-view detector with a scroll fallback. IntersectionObserver is the fast
 * path, but embedded webviews / throttled tabs can starve it (the original
 * About reveal used explicit scroll listeners for exactly this reason), so a
 * cheap scroll+resize check guarantees the reveal always fires once the
 * element is genuinely on screen.
 */
function useInViewOnce() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let done = false;
    let io = null;
    const reveal = () => {
      if (done) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Trigger once the element has clearly entered the lower viewport
      // (top above 92% of the screen, bottom past 8%) — never at a 1px peek.
      if (r.top < vh * 0.92 && r.bottom > vh * 0.08) {
        done = true;
        setShown(true);
        if (io) io.disconnect();
        window.removeEventListener('scroll', reveal);
        window.removeEventListener('resize', reveal);
      }
    };
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) reveal();
        },
        { threshold: 0.08 }
      );
      io.observe(el);
    }
    window.addEventListener('scroll', reveal, { passive: true });
    window.addEventListener('resize', reveal);
    reveal(); // in case the element is already on screen
    return () => {
      if (io) io.disconnect();
      window.removeEventListener('scroll', reveal);
      window.removeEventListener('resize', reveal);
    };
  }, []);
  return [ref, shown];
}

/** Rising text/card wrapper — fades and slides up when it comes into view. */
function Rise({ as = 'div', delay = 0, y = 30, className, children, style }) {
  const [ref, shown] = useInViewOnce();
  const M = motion[as];
  return (
    <M
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={shown ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: EASE, delay }}
      className={className}
      style={style}
    >
      {children}
    </M>
  );
}

export default function About() {
  const portraitRef = useRef(null);

  // Reveal triggers: portrait + header block each fire once truly visible.
  const [portraitBox, portraitShown] = useInViewOnce();
  const [headerBox, headerShown] = useInViewOnce();

  // Subtle parallax drift for the portrait card as the page scrolls past it
  useEffect(() => {
    const el = portraitRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centerY = rect.top + rect.height / 2;
      // +1 when the card is above viewport center, -1 below; card lags behind the scroll
      const norm = Math.max(-0.7, Math.min(0.7, (vh / 2 - centerY) / vh));
      el.style.transform = `translate3d(0, ${(norm * 26).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const HOW_I_WORK = [
    { step: '01', title: 'Understand the problem', text: 'edge cases first.' },
    { step: '02', title: 'Shape the data first', text: 'schema before endpoints.' },
    { step: '03', title: 'Build the thin slice', text: 'one path, end to end.' },
    { step: '04', title: 'Prove it, then deploy', text: 'tests, CI, rollback.' },
  ];

  const LEARNING = [
    'Rust services',
    'Raft consensus',
    'Kubernetes + Helm',
    'LLM evals & guardrails',
  ];

  const Aboutdata = [
    {
      icon: <FiCode size={22} />,
      title: 'Languages',
      desc: 'C++, TypeScript, Python, SQL',
    },
    {
      icon: <FiBookOpen size={22} />,
      title: 'Education',
      desc: 'B.Tech EE, PEC Chandigarh · GPA 7.69',
    },
    {
      icon: <FiLayers size={22} />,
      title: 'Projects',
      desc: 'VendorBridge · AssetFlow · AuditLens · Cuebolt',
    },
    {
      icon: <FiAward size={22} />,
      title: 'Achievements',
      desc: 'Microsoft SQL AI Developer (DP-800) · Redis dev (92%) · NPTEL C++ Elite (Top 5%) · 250+ LeetCode',
    },
  ];


  return (
    <div
      id="about"
      className="snap-stop relative w-full min-h-screen bg-[#050914] overflow-hidden flex flex-col items-center justify-center font-sans tracking-wide py-20 px-6 md:px-12"
    >
      {/* --- BG EFFECTS --- */}
      <div
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />
      <div
        className="absolute inset-0 z-[15] pointer-events-none"
        style={{ background: 'radial-gradient(circle at 30% 50%, transparent 20%, rgba(0,0,0,0.9) 100%)' }}
      />

      {/* --- CONTENT (each element reveals the moment it scrolls into view:
          portrait, header, bio, stat cards and CTA rise on their own beat) --- */}
      <div className="relative z-[50] flex w-full flex-col items-center gap-12 md:flex-row md:items-start md:justify-between md:gap-8 lg:w-[92%] lg:gap-14">
        {/* ---------- LEFT — portrait frame, resume CTA, socials ---------- */}
        <div className="flex w-full shrink-0 flex-col items-center gap-5 md:w-[38%] lg:w-[36%] xl:w-[34%]">
          <div
            ref={portraitRef}
            className="relative aspect-[3/4] w-64 shrink-0 will-change-transform sm:w-80 md:w-full"
          >
            {/* Entrance — portrait tilts upright and rises in as it scrolls into
                view (outer div is owned by the scroll parallax; this inner
                layer animates) */}
            <motion.div
              ref={portraitBox}
              initial={{ opacity: 0, y: 64, rotate: -2.5, scale: 0.96 }}
              animate={portraitShown ? { opacity: 1, y: 0, rotate: 0, scale: 1 } : {}}
              transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
              className="relative h-full w-full rounded-2xl border border-[#6ca6ff]/25 bg-[#081120]/50 p-1.5 shadow-[0_0_44px_rgba(108,166,255,0.10)]"
            >
              {/* corner brackets — slow breathing glow, phase-shifted so they pulse independently */}
              <div
                className="absolute -top-1.5 -left-1.5 h-9 w-9 rounded-tl-lg border-t-2 border-l-2 border-[#6ca6ff] animate-bracketBreath"
                style={{ animationDelay: '-0.4s' }}
              />
              <div
                className="absolute -top-1.5 -right-1.5 h-9 w-9 rounded-tr-lg border-t-2 border-r-2 border-[#6ca6ff] animate-bracketBreath"
                style={{ animationDelay: '-1.6s' }}
              />
              <div
                className="absolute -bottom-1.5 -left-1.5 h-9 w-9 rounded-bl-lg border-b-2 border-l-2 border-[#6ca6ff] animate-bracketBreath"
                style={{ animationDelay: '-3.1s' }}
              />
              <div
                className="absolute -bottom-1.5 -right-1.5 h-9 w-9 rounded-br-lg border-b-2 border-r-2 border-[#6ca6ff] animate-bracketBreath"
                style={{ animationDelay: '-2.2s' }}
              />
              {/* photo + caption bar inside the frame */}
              <div className="relative h-full w-full overflow-hidden rounded-xl">
                <img
                  src="/images/bhavesh-portrait.png"
                  alt="Bhavesh Sabnani — Software Engineer"
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-md border border-[#8fb2d8]/15 bg-[#050914]/70 px-3 py-2 text-center font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#cfe3ff] backdrop-blur-sm md:text-[10.5px]">
                  Bhavesh Sabnani · Software Engineer
                </div>
              </div>
            </motion.div>
          </div>

          {/* Resume CTA — full width under the portrait */}
          <Rise delay={0.05} className="w-full max-w-[420px] md:max-w-none">
            <a
              href="/resume.pdf"
              download="Bhavesh_Sabnani_Resume.pdf"
              className="group flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#8fb2d8]/20 bg-[#0b1424]/70 px-5 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-[#eef4ff] transition-all duration-300 hover:border-[#6ca6ff]/60 hover:text-[#cfe3ff] hover:shadow-[0_0_28px_rgba(108,166,255,0.18)] md:text-xs"
            >
              Download Resume
              <FiDownload
                size={16}
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              />
            </a>
          </Rise>

          {/* Social row */}
          <Rise delay={0.1} className="flex items-center gap-7 pb-1">
            {SOCIALS.map(({ Icon: SocialIcon, label, url }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="text-[#8296ba] transition-colors duration-300 hover:text-[#6ca6ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff]"
              >
                <SocialIcon size={19} aria-hidden />
              </a>
            ))}
          </Rise>
        </div>

        {/* ---------- RIGHT — bio, proof strip, cards, process, learning ---------- */}
        <div className="flex w-full min-w-0 flex-1 flex-col gap-5 md:pt-2">
          {/* Header — label + per-letter heading */}
          <motion.div
            ref={headerBox}
            initial={{ opacity: 0, y: 24 }}
            animate={headerShown ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: EASE }}
            className="space-y-3"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#9fb6d8] md:text-xs">
              01 / System Info
            </p>

            <motion.h2
              aria-label="About Me."
              className="text-4xl font-black uppercase leading-none tracking-tight md:text-5xl lg:text-[56px]"
            >
              <span aria-hidden className="inline-flex text-[#f4f8ff]">
                {HEADING_LEAD.split('').map((ch, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 30, rotate: 6 }}
                    animate={headerShown ? { opacity: 1, y: 0, rotate: 0 } : {}}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.1 + i * 0.045 }}
                    className="inline-block"
                  >
                    {ch}
                  </motion.span>
                ))}
              </span>
              <span aria-hidden className="ml-[0.22em] inline-flex">
                <TextShimmer
                  as="span"
                  duration={2.8}
                  baseGradient="linear-gradient(to right, #cfe3ff 0%, #8fbeff 40%, #6ca6ff 75%, #5e93f0 100%)"
                >
                  {HEADING_ACCENT.split('').map((ch, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, y: 30, rotate: 6 }}
                      animate={headerShown ? { opacity: 1, y: 0, rotate: 0 } : {}}
                      transition={{
                        duration: 0.5,
                        ease: EASE,
                        delay: 0.1 + (HEADING_LEAD.length + i) * 0.045,
                      }}
                      className="inline-block"
                    >
                      {ch}
                    </motion.span>
                  ))}
                </TextShimmer>
              </span>
            </motion.h2>
          </motion.div>

          {/* Bio — one scannable paragraph */}
          <Rise as="p" delay={0.05} className="max-w-2xl text-[15px] leading-relaxed text-[#a6b6d4] md:text-base">
            I build <span className="font-semibold text-[#eef4ff]">scalable backends</span> and{' '}
            <span className="font-semibold text-[#eef4ff]">accessible interfaces</span> — Node.js and
            NestJS services, React front ends, and evidence-grounded LLM pipelines, shipped on AWS.
          </Rise>

          {/* Proof strip — glowing stat band */}
          <Rise
            delay={0.08}
            className="rounded-xl border border-[#6ca6ff]/30 bg-[linear-gradient(180deg,rgba(22,36,62,0.72),rgba(10,18,34,0.72))] px-4 py-3.5 text-[12.5px] leading-relaxed text-[#a6b6d4] shadow-[0_0_30px_rgba(108,166,255,0.14),inset_0_1px_0_rgba(143,193,255,0.14)] md:px-5 md:text-[13.5px]"
          >
            <span className="font-semibold text-[#eef4ff]">692</span> checks on VendorBridge
            <span className="mx-1.5 text-[#6ca6ff]/70">·</span>
            <span className="font-semibold text-[#eef4ff]">451</span> on AssetFlow
            <span className="mx-1.5 text-[#6ca6ff]/70">·</span>
            <span className="font-semibold text-[#eef4ff]">p95 35.4 ms</span> at 25 VUs
            <span className="mx-1.5 text-[#6ca6ff]/70">·</span>
            <span className="font-semibold text-[#eef4ff]">88.2%</span> single-agent accuracy on AuditLens
            <span className="mx-1.5 text-[#6ca6ff]/70">·</span>
            <span className="font-semibold text-[#eef4ff]">Full Stack Intern</span> at Kagnus
            <span className="mx-1.5 text-[#6ca6ff]/70">·</span>
            <span className="font-semibold text-[#eef4ff]">B.Tech</span> at PEC, Chandigarh (GPA 7.69)
          </Rise>

          {/* Cards Grid — each card springs up the moment it scrolls in */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Aboutdata.map((item) => (
              <Rise
                key={item.title}
                delay={0.08}
                y={40}
                className="group rounded-xl border border-[#8fb2d8]/12 bg-[#0a1324]/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#6ca6ff]/35 hover:bg-[#0d1a30]/70 md:p-5"
              >
                <div className="mb-3 text-[#6ca6ff] transition-transform duration-300 group-hover:scale-110">
                  {item.icon}
                </div>
                <h4 className="mb-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-[#eef4ff]">
                  {item.title}
                </h4>
                <p className="text-xs leading-relaxed text-[#8296ba] md:text-[13px]">{item.desc}</p>
              </Rise>
            ))}
          </div>

          {/* How I work — four short steps from idea to deploy */}
          <Rise
            delay={0.05}
            className="rounded-xl border border-[#8fb2d8]/15 bg-[#0a1324]/50 px-4 py-3.5 md:px-5"
          >
            <ol className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {HOW_I_WORK.map((item) => (
                <li key={item.step} className="flex items-baseline gap-2 text-xs md:text-[13px]">
                  <span className="font-mono text-[10px] text-[#6ca6ff]">{item.step}</span>
                  <span>
                    <span className="font-semibold text-[#eef4ff]">{item.title}</span>
                    <span className="text-[#8296ba]"> — {item.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Rise>

          {/* Currently learning — keeps the page current */}
          <Rise delay={0.05} className="pt-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#8296ba] md:text-[11px]">
              Currently learning
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {LEARNING.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#8fb2d8]/15 bg-[#0b1424]/70 px-3.5 py-1.5 text-[11.5px] text-[#c9d6ee] md:text-xs"
                >
                  {item}
                </span>
              ))}
            </div>
          </Rise>
        </div>
      </div>

      {/* --- CONTRIBUTIONS IN THE LAST YEAR — live GitHub skyline inside About Me --- */}
      <div className="relative z-[50] mt-16 w-full lg:mt-24 lg:w-[92%]">
        <ContributionsHeatmap embedded />
      </div>
    </div>
  );
}
