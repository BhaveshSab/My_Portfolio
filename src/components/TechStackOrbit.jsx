import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TextShimmer } from './ui/text-shimmer';
import useIsMobile from '../utils/useIsMobile';
import useInViewOnce from '../utils/useInViewOnce';
import {
  FiBox,
  FiCloud,
  FiCode,
  FiCpu,
  FiDatabase,
  FiLayout,
  FiMonitor,
  FiPause,
  FiPlay,
  FiServer,
  FiZap,
} from 'react-icons/fi';
import {
  SiCplusplus,
  SiPython,
  SiJavascript,
  SiTypescript,
  SiReact,
  SiNextdotjs,
  SiNestjs,
  SiRadixui,
  SiScikitlearn,
  SiStreamlit,
  SiMqtt,
  SiTailwindcss,
  SiRedux,
  SiFramer,
  SiShadcnui,
  SiNodedotjs,
  SiExpress,
  SiSocketdotio,
  SiRedis,
  SiJsonwebtokens,
  SiMongodb,
  SiPostgresql,
  SiPrisma,
  SiVercel,
  SiDocker,
  SiN8N,
  SiPostman,
  SiGit,
  SiGoogle,
  SiNginx,
  SiPrometheus,
  SiGrafana,
  SiReactrouter,
  SiVite,
  SiTerraform,
} from 'react-icons/si';

const SECTION_CARDS = [
  {
    id: 'languages',
    code: '01 // DOMAIN',
    title: 'Languages & Core',
    tagline: 'Algorithmic Problem Solving & Type Safety',
    categoryIcon: FiCode,
    skills: ['C++', 'Python', 'JavaScript', 'TypeScript', 'SQL', 'DSA', 'OOPs'],
    metrics: '250+ LeetCode | NPTEL C++ Elite (Top 5% of 26,183)',
    description:
      'Low-level C++ and Python fundamentals behind 250+ LeetCode problems, paired with strict TypeScript across every project.',
  },
  {
    id: 'frontend',
    code: '02 // CLIENT',
    title: 'Frontend Ecosystem',
    tagline: 'Accessible UI & Performant Web Apps',
    categoryIcon: FiLayout,
    skills: ['React.js', 'TypeScript', 'Tailwind CSS', 'shadcn/ui', 'Framer Motion', 'React Router', 'Vite'],
    metrics: '146 kB gzipped first load | 128 Vitest checks',
    description:
      'Accessible React interfaces — focus-trapped dialogs, WAI-ARIA comboboxes, light/dark token themes and code-split routes.',
  },
  {
    id: 'backend',
    code: '03 // SERVER',
    title: 'Backend & Systems',
    tagline: 'High-Concurrency APIs & Data Integrity',
    categoryIcon: FiServer,
    skills: ['Node.js', 'NestJS', 'Express.js', 'REST APIs', 'PostgreSQL', 'Prisma ORM', 'Redis', 'JWT Auth'],
    metrics: '100 HTTP handlers | 66-endpoint REST API',
    description:
      'NestJS and Express services on PostgreSQL with row locks, GiST exclusion constraints, BullMQ outboxes and Redis rate limiting.',
  },
  {
    id: 'database-cloud',
    code: '04 // INFRA',
    title: 'Database, Cloud & DevOps',
    tagline: 'Relational Schemas, Containers & Observability',
    categoryIcon: FiDatabase,
    skills: ['PostgreSQL', 'Redis', 'Docker', 'Nginx', 'AWS (EC2/S3)', 'Prometheus', 'Grafana', 'Terraform'],
    metrics: '14-service Compose stack | 18 alert rules',
    description:
      'Docker Compose on AWS EC2 with Terraform, Prometheus/Grafana alerting, nightly S3 backups and rehearsed restores (14 s from S3).',
  },
  {
    id: 'ai-tools',
    code: '05 // AGENTIC',
    title: 'AI & Agentic Systems',
    tagline: 'MCP Tools, Hybrid Retrieval & Evaluation',
    categoryIcon: FiZap,
    skills: ['LLM Integration', 'MCP', 'RAG', 'Python', 'pgvector', 'Redis', 'Docker', 'Git & GitHub'],
    metrics: '88.2% single-agent accuracy | 0 wrong non-refusal verdicts',
    description:
      'MCP tool servers, hybrid full-text + pgvector retrieval, refusal gates, verbatim citations and prompt-injection testing, scored on a 62-case synthetic harness.',
  },
];

// Brand logos for each skill chip (verified against installed react-icons)
const SKILL_ICONS = {
  'C++': SiCplusplus,
  Python: SiPython,
  JavaScript: SiJavascript,
  TypeScript: SiTypescript,
  DSA: FiCpu,
  OOPs: FiBox,
  'React.js': SiReact,
  'Next.js': SiNextdotjs,
  'Redux Toolkit': SiRedux,
  'Tailwind CSS': SiTailwindcss,
  'Framer Motion': SiFramer,
  'shadcn/ui': SiShadcnui,
  'Node.js': SiNodedotjs,
  'Express.js': SiExpress,
  WebSockets: SiSocketdotio,
  'REST APIs': FiServer,
  'JWT Auth': SiJsonwebtokens,
  Redis: SiRedis,
  PostgreSQL: SiPostgresql,
  MongoDB: SiMongodb,
  'Prisma ORM': SiPrisma,
  'Advanced SQL': FiDatabase,
  'AWS (EC2/S3)': FiCloud,
  Docker: SiDocker,
  'Google Antigravity': SiGoogle,
  NestJS: SiNestjs,
  'Radix UI': SiRadixui,
  'Scikit-learn': SiScikitlearn,
  Streamlit: SiStreamlit,
  'MQTT / ESP32': SiMqtt,
  'n8n Workflows': SiN8N,
  'LLM Integration': FiZap,
  Postman: SiPostman,
  'Git & GitHub': SiGit,
  Vercel: SiVercel,
  SQL: FiDatabase,
  'React Router': SiReactrouter,
  Vite: SiVite,
  MCP: FiCpu,
  RAG: FiZap,
  pgvector: SiPostgresql,
  Terraform: SiTerraform,
  Nginx: SiNginx,
  Prometheus: SiPrometheus,
  Grafana: SiGrafana,
};

// Official brand colors for each skill logo (dark-brand marks fall back to a light tone on the black surface)
const BRAND_COLORS = {
  'C++': '#00599C',
  Python: '#3776AB',
  JavaScript: '#F7DF1E',
  TypeScript: '#3178C6',
  'React.js': '#61DAFB',
  'Next.js': '#eef4ff',
  'Redux Toolkit': '#764ABC',
  'Tailwind CSS': '#06B6D4',
  'Framer Motion': '#0055FF',
  'shadcn/ui': '#eef4ff',
  'Node.js': '#339933',
  'Express.js': '#eef4ff',
  WebSockets: '#eef4ff',
  'JWT Auth': '#eef4ff',
  Redis: '#FF4438',
  PostgreSQL: '#4169E1',
  MongoDB: '#47A248',
  'Prisma ORM': '#eef4ff',
  'AWS (EC2/S3)': '#FF9900',
  Docker: '#2496ED',
  'Google Antigravity': '#4285F4',
  NestJS: '#E0234E',
  'Radix UI': '#eef4ff',
  'Scikit-learn': '#F7931E',
  Streamlit: '#FF4B4B',
  'MQTT / ESP32': '#B07BB0',
  'n8n Workflows': '#EA4B71',
  Postman: '#FF6C37',
  'Git & GitHub': '#F05032',
  Vercel: '#eef4ff',
  SQL: '#eef4ff',
  'React Router': '#CA4245',
  Vite: '#646CFF',
  MCP: '#6ca6ff',
  RAG: '#6ca6ff',
  pgvector: '#699ECA',
  Terraform: '#7B42BC',
  Nginx: '#009639',
  Prometheus: '#E6522C',
  Grafana: '#F46800',
};

// Dock orchestration variants — tiles stagger upward from below the dock
const dockContainerVariants = {
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};

const dockTileVariants = {
  hidden: { opacity: 0, y: 34 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 22 },
  },
};

// Large brand-logo dock row (icons + brand colors, with a warm gold fallback).
// Pass a numeric `replayKey` that changes whenever the dock should replay its
// staggered rise; `animateIn` controls whether the replay animates or snaps.
function SkillDock({ skills, className = '', replayKey, animateIn = true }) {
  const hasReplay = typeof replayKey === 'number';
  return (
    <div
      className={`inline-flex items-center p-2 rounded-xl border border-[#64789c]/25 bg-gradient-to-b from-white/[0.07] to-white/[0.02] backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_3px_10px_rgba(0,0,0,0.55),0_2px_6px_rgba(0,0,0,0.45)] ${className}`}
    >
      <motion.div
        key={hasReplay ? replayKey : 'static'}
        className="flex items-center gap-1"
        initial={animateIn ? 'hidden' : false}
        animate="show"
        variants={dockContainerVariants}
      >
        {skills.map((skill) => {
          const SkillIcon = SKILL_ICONS[skill];
          return (
            <motion.div
              key={skill}
              title={skill}
              role="img"
              aria-label={skill}
              variants={dockTileVariants}
              whileHover={{ scale: 1.1, y: -4, borderColor: 'rgba(108,166,255,0.6)' }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="w-9 h-9 rounded-lg bg-gradient-to-b from-black/40 to-black/80 border border-white/[0.09] flex items-center justify-center cursor-help shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] hover:from-[#15223d] hover:to-[#050914]"
            >
              {SkillIcon && <SkillIcon size={19} style={{ color: BRAND_COLORS[skill] || '#a6b6d4' }} />}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

// Card design size (before the card scale and the responsive orbit scale)
const CARD_W = 320; // w-80
const CARD_H = 420; // h-[420px]
// Cards render at 85% of their design size. The smaller footprint leaves
// clear space between cards on the ring and keeps the ring visible.
const CARD_SCALE = 0.85;
const CARD_DISPLAY_W = Math.round(CARD_W * CARD_SCALE); // 272
const CARD_DISPLAY_H = Math.round(CARD_H * CARD_SCALE); // 357
// Desktop orbit geometry: the full-width ellipse.
const DESKTOP_RADIUS_X = 460;
const DESKTOP_RADIUS_Y = 180;
const DESKTOP_BASE_W = 2 * DESKTOP_RADIUS_X + CARD_DISPLAY_W; // 1192
const DESKTOP_BASE_H = 2 * DESKTOP_RADIUS_Y + CARD_DISPLAY_H; // 717
// Compact orbit geometry for tablets and narrow desktops: a tighter ellipse
// keeps the cards readable on small screens. Adjacent cards stay clear.
const COMPACT_RADIUS_X = 350;
const COMPACT_RADIUS_Y = 175;
const COMPACT_BASE_W = 2 * COMPACT_RADIUS_X + CARD_DISPLAY_W; // 972
const COMPACT_BASE_H = 2 * COMPACT_RADIUS_Y + CARD_DISPLAY_H; // 707
// Room under the scaled orbit for the pause/resume button.
const CONTROL_SPACE = 64;

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function DesktopTechStackOrbit() {
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  // `compact` switches to the tighter ellipse when the stage is narrower than
  // the desktop orbit (tablets and narrow windows); `scale` fits that orbit
  // to the stage width.
  const [layout, setLayout] = useState({ compact: false, scale: 1 });
  const { compact, scale } = layout;
  const [frontIndex, setFrontIndex] = useState(0);
  const stageRef = useRef(null);
  // Card DOM nodes, comet-trail nodes and the smoothed hover scale per card.
  // The orbit positions are written straight to these nodes every animation
  // frame, so the 60fps motion never re-renders React (which was the source
  // of the stutter: a full re-render per 16ms tick could not keep up).
  const cardRefs = useRef([]);
  const trailRefs = useRef([]);
  const displayScaleRef = useRef([]);
  const frontRef = useRef(0);
  // Time-based rotation clock, driven by requestAnimationFrame so the motion
  // is locked to the screen refresh (60Hz, 120Hz, ...) with no jitter.
  const rotationRef = useRef(0);
  const lastTickRef = useRef(0);
  const RAD_PER_MS = 0.00012; // 0.12 rad/s — matches the old ~0.002 rad/frame @ 60fps
  // Whether the orbit stage is currently on screen. When the user is elsewhere
  // (scrolled to the hero or the contact section) the 60fps rotation loop must
  // not keep re-rendering this whole subtree in the background — that starves
  // the main thread and delays other content (e.g. the contact panel) from
  // loading. Off-screen ticks just keep the clock current so resuming never
  // jumps.
  const stageVisibleRef = useRef(true);
  useEffect(() => {
    const check = () => {
      const el = stageRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      stageVisibleRef.current = r.bottom > 0 && r.top < vh;
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  // Smooth continuous rotation loop (linear easing — constant-rate motion).
  // Keeps revolving at all times EXCEPT while the cursor is resting on a card
  // (hoveredId set), a modal is open, the user paused it manually, or the
  // orbit is off screen. Position, scale, opacity and z-index are written
  // directly to the card nodes inside requestAnimationFrame, so the motion is
  // synced to the display refresh and React only re-renders when the front
  // card changes (about once every 10 seconds).
  useLayoutEffect(() => {
    const totalCards = SECTION_CARDS.length;
    const angleStep = (2 * Math.PI) / totalCards;
    const radiusX = compact ? COMPACT_RADIUS_X : DESKTOP_RADIUS_X;
    const radiusY = compact ? COMPACT_RADIUS_Y : DESKTOP_RADIUS_Y;

    const apply = () => {
      const rotation = rotationRef.current;
      let topIndex = 0;
      let maxSin = -Infinity;

      SECTION_CARDS.forEach((category, index) => {
        const angle = angleStep * index + rotation;
        const x = Math.cos(angle) * radiusX;
        const y = Math.sin(angle) * radiusY;
        const sinValue = Math.sin(angle);
        const depthScale = 0.82 + 0.28 * ((sinValue + 1) / 2);
        const depthOpacity = 0.45 + 0.55 * depthScale;
        const zIndex = Math.round((sinValue + 1) * 100);
        const hovered = hoveredId === category.id;

        // Ease the card scale toward its target (hover grows to 1.12).
        const targetScale = hovered ? 1.12 : depthScale;
        const previous = displayScaleRef.current[index];
        const currentScale =
          previous === undefined ? targetScale : previous + (targetScale - previous) * 0.22;
        displayScaleRef.current[index] = currentScale;

        const el = cardRefs.current[index];
        if (el) {
          el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${currentScale.toFixed(4)})`;
          el.style.opacity = depthOpacity.toFixed(3);
          el.style.zIndex = String(hovered ? 999 : zIndex);
        }

        // Comet trail: direction opposite to the direction of travel along the ellipse
        const trails = trailRefs.current[index];
        if (trails) {
          const travelAngle = Math.atan2(
            -radiusY * Math.cos(angle),
            radiusX * Math.sin(angle)
          );
          const trailOpacity = hovered
            ? Math.min(1, 0.3 + 0.5 * depthScale + 0.25)
            : 0.3 + 0.5 * depthScale;
          trails.forEach((trail, which) => {
            if (!trail) return;
            trail.style.transform = `rotate(${travelAngle}rad)`;
            trail.style.opacity = String(trailOpacity * (which === 0 ? 0.55 : 1));
          });
        }

        if (sinValue > maxSin) {
          maxSin = sinValue;
          topIndex = index;
        }
      });

      if (topIndex !== frontRef.current) {
        frontRef.current = topIndex;
        setFrontIndex(topIndex);
      }
    };

    lastTickRef.current = performance.now();
    apply();

    let rafId = 0;
    const frame = (now) => {
      rafId = requestAnimationFrame(frame);
      if (!stageVisibleRef.current) {
        // Off screen: keep the clock current so resuming never jumps.
        lastTickRef.current = now;
        return;
      }
      if (!isPaused && !hoveredId && !selectedCategory) {
        const dt = Math.max(0, Math.min(now - lastTickRef.current, 250));
        lastTickRef.current = now;
        rotationRef.current =
          (rotationRef.current + dt * RAD_PER_MS) % (2 * Math.PI);
      } else {
        // While gated, keep the clock current so resuming never jumps.
        lastTickRef.current = now;
      }
      // Also runs while gated so the hover scale eases in and out smoothly.
      apply();
    };
    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, hoveredId, selectedCategory, compact]);

  // Pick the orbit geometry and scale from the stage width so the orbit fits
  // any viewport without leaving a fixed-height empty stage.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth;
      const useCompact = width < DESKTOP_BASE_W;
      const baseWidth = useCompact ? COMPACT_BASE_W : DESKTOP_BASE_W;
      const nextScale = Math.min(1, width / baseWidth);
      setLayout((prev) =>
        prev.compact === useCompact && prev.scale === nextScale
          ? prev
          : { compact: useCompact, scale: nextScale }
      );
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  // Close modal on Escape
  useEffect(() => {
    if (!selectedCategory) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedCategory(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCategory]);

  // Bump the epoch whenever leadership changes so the new front card's dock
  // replays its staggered rise (remounting the dock for every card, snapping
  // non-leading docks to visible without animation)
  const [frontEpoch, setFrontEpoch] = useState(0);
  const prevFrontIndex = useRef(frontIndex);
  useEffect(() => {
    if (prevFrontIndex.current !== frontIndex) {
      prevFrontIndex.current = frontIndex;
      setFrontEpoch((e) => e + 1);
    }
  }, [frontIndex]);

  const radiusX = compact ? COMPACT_RADIUS_X : DESKTOP_RADIUS_X;
  const radiusY = compact ? COMPACT_RADIUS_Y : DESKTOP_RADIUS_Y;
  const baseWidth = compact ? COMPACT_BASE_W : DESKTOP_BASE_W;
  const baseHeight = compact ? COMPACT_BASE_H : DESKTOP_BASE_H;
  // Trail lengths start at the card centre. Shorten them by the part now
  // hidden under the smaller card so the visible tail stays the same.
  const trailCut = (CARD_W - CARD_DISPLAY_W) / 2;
  const trailLong = (compact ? 170 : 220) - trailCut;
  const trailThin = (compact ? 150 : 200) - trailCut;

  return (
    <section
      id="skills"
      className="relative w-full min-h-screen bg-[#050914] text-[#eef4ff] flex flex-col items-center justify-center overflow-hidden py-20 px-6 lg:px-12 font-sans tracking-wide select-none scroll-mt-24"
    >
      {/* Ambient Center Glow */}
      <div className="absolute z-0 w-[650px] h-[650px] bg-[#6ca6ff]/5 rounded-full blur-[160px] pointer-events-none" />

      {/* Header — staggered rise as the orbit section arrives */}
      <div className="relative z-10 text-center mb-10 md:mb-12">
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-[#a6b6d4] font-mono text-xs md:text-sm uppercase tracking-[0.5em] mb-3"
        >
          DOMAINS &amp; CORE COMPETENCIES
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
          className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase"
        >
          <TextShimmer
            className="[--base-gradient-color:#f2f7ff]"
            baseGradient="linear-gradient(to right, #cfe3ff 0%, #8fbeff 30%, #7ba3ff 58%, #6ca6ff 80%, #5e93f0 100%)"
          >
            Technical Capabilities
          </TextShimmer>
          <span className="text-[#8fbeff]">.</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.18 }}
          className="text-[#a6b6d4] text-sm md:text-base mt-4 max-w-xl mx-auto"
        >
          Engineering scalable systems &amp; agentic AI — high-concurrency backends, modern frontends, and autonomous LLM orchestration. Click any category for detailed metrics.
        </motion.p>
      </div>

      {/* Orbit Canvas Container */}
      <div
        ref={stageRef}
        className="relative w-full max-w-[1280px] z-10"
        style={{
          height: Math.round(baseHeight * scale) + CONTROL_SPACE,
          // Keep the reveal fade/slide from .reveal, but never animate the
          // stage height or width, so a window resize lands at once.
          transition:
            'opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1), transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        onMouseLeave={() => setHoveredId(null)}
      >
        {/* Stage reveal + scaled stage */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <div
            className="absolute left-1/2"
            style={{
              top: compact ? 0 : '50%',
              width: baseWidth * scale,
              height: baseHeight * scale,
              transform: compact ? 'translateX(-50%)' : 'translate(-50%, -50%)',
            }}
          >
            <div
              style={{
                width: baseWidth,
                height: baseHeight,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            >
              {/* Orbit Ring Guideline */}
              <div
                className="absolute rounded-full border border-[#64789c]/25 pointer-events-none"
                style={{
                  width: radiusX * 2,
                  height: radiusY * 2,
                  left: '50%',
                  top: '50%',
                  marginLeft: -radiusX,
                  marginTop: -radiusY,
                }}
              />

              {/* Center Pivot Node — solid surface, sits above the back cards
                  but BELOW the front-most cards so the orbit reads with real
                  depth: a card passing across the middle floats in front of
                  the circle instead of disappearing behind it */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-[30] w-32 h-32 -ml-16 -mt-16 rounded-full bg-[#050914] border border-[#6ca6ff]/40 flex flex-col items-center justify-center shadow-[0_0_50px_rgba(108,166,255,0.15)] animate-pulseShadow">
                <span className="text-[#6ca6ff] text-[10px] font-mono tracking-widest uppercase">ENGINEER</span>
                <span className="text-[#eef4ff] font-bold text-lg tracking-wide">BHAVESH</span>
                <span className="text-[9px] text-[#a9c6ff] tracking-wide text-center leading-tight px-1">SCALABLE SYSTEMS &amp; AGENTIC AI</span>
              </div>

              {/* Orbiting Section Cards */}
              {SECTION_CARDS.map((category, index) => {
                const isHovered = hoveredId === category.id;
                // Front-of-orbit marker: glows until the user engages another card
                const isLeading = index === frontIndex;
                const isFrontGlow = isLeading && !hoveredId;
                const CategoryIcon = category.categoryIcon;

                return (
                  <div
                    key={category.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open ${category.title} details`}
                    className="absolute cursor-pointer will-change-transform"
                    style={{
                      left: '50%',
                      top: '50%',
                      width: CARD_DISPLAY_W,
                      height: CARD_DISPLAY_H,
                      marginLeft: -CARD_DISPLAY_W / 2,
                      marginTop: -CARD_DISPLAY_H / 2,
                    }}
                    onClick={() => setSelectedCategory(category)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedCategory(category);
                      }
                    }}
                    onMouseEnter={() => setHoveredId(category.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(category.id)}
                    onBlur={() => setHoveredId(null)}
                  >
                    {/* Glowing gold comet trail (behind the card, pointing opposite to motion) */}
                    <div
                      ref={(el) => {
                        if (!trailRefs.current[index]) trailRefs.current[index] = [];
                        trailRefs.current[index][0] = el;
                      }}
                      className="pointer-events-none absolute will-change-transform"
                      style={{
                        left: '50%',
                        top: '50%',
                        width: trailLong,
                        height: 14,
                        marginLeft: -trailLong,
                        marginTop: -7,
                        transformOrigin: '100% 50%',
                      }}
                    >
                      <div
                        className="w-full h-full rounded-full"
                        style={{
                          background: 'linear-gradient(to left, rgba(108,166,255,0.55), rgba(108,166,255,0))',
                          filter: 'blur(3px)',
                        }}
                      />
                    </div>
                    <div
                      ref={(el) => {
                        if (!trailRefs.current[index]) trailRefs.current[index] = [];
                        trailRefs.current[index][1] = el;
                      }}
                      className="pointer-events-none absolute will-change-transform"
                      style={{
                        left: '50%',
                        top: '50%',
                        width: trailThin,
                        height: 3,
                        marginLeft: -trailThin,
                        marginTop: -1.5,
                        transformOrigin: '100% 50%',
                      }}
                    >
                      <div
                        className="w-full h-full rounded-full"
                        style={{
                          background: 'linear-gradient(to left, rgba(108,166,255,0.95), rgba(108,166,255,0))',
                        }}
                      />
                    </div>

                    {/* Scale wrapper: lays out the card at its design size
                        and renders it at CARD_SCALE of that size */}
                    <div
                      className="absolute left-1/2 top-1/2"
                      style={{
                        width: CARD_W,
                        height: CARD_H,
                        transform: `translate(-50%, -50%) scale(${CARD_SCALE})`,
                      }}
                    >
                    <div
                      className={`group relative w-80 h-[420px] rounded-2xl transition-all duration-300 ${
                        isHovered
                          ? '-translate-y-1.5 shadow-[0_0_45px_rgba(108,166,255,0.30)]'
                          : 'shadow-2xl'
                      }`}
                    >
                      {/* Resting gold gradient ring (masked to a 1.5px border, follows the radius) */}
                      <div
                        className="absolute inset-0 rounded-2xl pointer-events-none"
                        style={{
                          padding: '1.5px',
                          background:
                            'linear-gradient(135deg, rgba(108,166,255,0.55), rgba(96,84,72,0.18) 32%, rgba(166,182,212,0.28) 58%, rgba(108,166,255,0.45))',
                          WebkitMask:
                            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                          WebkitMaskComposite: 'xor',
                          maskComposite: 'exclude',
                        }}
                      />
                      {/* Bright gold gradient ring — cross-fades in on hover */}
                      <div
                        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
                        style={{
                          padding: '1.5px',
                          opacity: isHovered ? 1 : isLeading ? 0.45 : 0,
                          background:
                            'linear-gradient(135deg, #8fbeff, rgba(108,166,255,0.3) 30%, rgba(245,214,123,0.9) 58%, #6ca6ff)',
                          WebkitMask:
                            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                          WebkitMaskComposite: 'xor',
                          maskComposite: 'exclude',
                        }}
                      />
                      {/* Card surface — fully opaque so text from the cards
                          orbiting behind can never bleed through the surface */}
                      <div
                        className={`relative w-full h-full rounded-[14px] p-7 flex flex-col overflow-hidden transition-colors duration-700 ${
                          isFrontGlow ? 'bg-[#0e172a]' : 'bg-[#080d1a]'
                        }`}
                      >
                        {/* Inner gold glow for the front card */}
                        <div
                          className="absolute inset-0 rounded-[14px] pointer-events-none transition-opacity duration-700"
                          style={{
                            opacity: isFrontGlow ? 1 : 0,
                            background:
                              'radial-gradient(130% 90% at 50% 0%, rgba(108,166,255,0.16), rgba(108,166,255,0.04) 45%, transparent 72%)',
                            boxShadow: 'inset 0 0 70px rgba(108,166,255,0.10)',
                          }}
                        />
                      {/* Soft category watermark */}
                      <div className="absolute -right-8 -bottom-10 text-[170px] leading-none text-[#a6b6d4]/[0.05] pointer-events-none">
                        <CategoryIcon />
                      </div>

                      {/* Scan-line sweep on hover */}
                      <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#a6b6d4]/10 to-transparent transition-transform duration-700 ease-out -translate-x-[200%] group-hover:translate-x-[700%]" />

                      {/* Top Bar */}
                      <div className="relative">
                        <div className="flex items-center justify-between mb-3">
                          <span className="flex items-center gap-2 text-[10px] font-mono text-[#6ca6ff] tracking-wider uppercase">
                            <CategoryIcon
                              size={16}
                              className="transition-transform duration-300 group-hover:scale-125 group-hover:rotate-6"
                            />
                            {category.code}
                          </span>
                          {isLeading ? (
                            <span className="inline-flex items-center gap-1.5 text-[8px] font-mono uppercase tracking-[0.2em] text-[#6ca6ff] border border-[#6ca6ff]/40 rounded-full px-2 py-0.5 bg-[#6ca6ff]/10">
                              <span className="w-1 h-1.5 rounded-full bg-[#6ca6ff] animate-pulse" />
                              Active
                            </span>
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-[#6ca6ff]/60 animate-pulse" />
                          )}
                        </div>
                        <h3 className="text-2xl font-bold text-[#eef4ff] tracking-wide transition-colors duration-300 group-hover:text-white">
                          {category.title}
                        </h3>
                        <span className="mt-2.5 block h-[2px] w-full origin-left scale-x-[0.25] bg-gradient-to-r from-[#6ca6ff] to-[#a6b6d4]/40 transition-transform duration-500 group-hover:scale-x-100" />
                        <p className="text-[13px] text-[#a9c6ff] leading-snug mt-2.5">{category.tagline}</p>

                        {/* Large brand-logo dock — replays its rise when this card reaches the front */}
                        <SkillDock
                          skills={category.skills}
                          className="mt-3"
                          replayKey={frontEpoch}
                          animateIn={isLeading}
                        />
                      </div>

                      {/* Skills Badges Grid */}
                      <div className="relative mt-3 flex-1">
                        <div className="text-[10px] font-mono text-[#8296ba] uppercase mb-2">Included Skills</div>
                        <div className="flex flex-wrap gap-2">
                          {category.skills.map((skill, i) => {
                            const SkillIcon = SKILL_ICONS[skill];
                            return (
                              <span
                                key={skill}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0e172a] border border-[#64789c]/40 text-[#eef4ff] text-[13px] font-medium hover:border-[#6ca6ff]/60 transition-all duration-300 group-hover:-translate-y-0.5"
                                style={{ transitionDelay: `${i * 30}ms` }}
                              >
                                {SkillIcon && (
                                  <SkillIcon size={15} style={{ color: BRAND_COLORS[skill] }} className="shrink-0" />
                                )}
                                {skill}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      {/* Footer Metric */}
                      <div className="relative pt-2.5 border-t border-[#64789c]/30 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-[#6ca6ff] truncate max-w-[240px]">
                          {category.metrics}
                        </span>
                        <span
                          className={`text-sm transition-all duration-300 group-hover:translate-x-1 ${
                            isHovered ? 'text-[#eef4ff]' : 'text-[#8296ba]'
                          }`}
                        >
                          ➔
                        </span>
                      </div>
                      </div>
                    </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Rotation Control (outside hover area) */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30">
          <button
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? 'Resume orbit rotation' : 'Pause orbit rotation'}
            className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black/70 border border-[#64789c]/50 text-[#8296ba] hover:text-[#eef4ff] hover:border-[#a6b6d4]/60 transition-all duration-300 text-[10px] font-mono uppercase tracking-[0.3em]"
          >
            {isPaused ? <FiPlay size={12} /> : <FiPause size={12} />}
            {isPaused ? 'Resume' : 'Pause'}
          </button>
        </div>
      </div>

      {/* Detail Modal on Click */}
      <AnimatePresence>
        {selectedCategory && (
          <div
            className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setSelectedCategory(null)}
          >
            <motion.div
              key="modal"
              variants={{
                enter: {
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  transition: { type: 'spring', stiffness: 300, damping: 26 },
                },
                exit: {
                  opacity: 0,
                  scale: 0.92,
                  y: 16,
                  transition: { duration: 0.18, ease: 'easeIn' },
                },
              }}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate="enter"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#050914] border border-[#6ca6ff]/60 rounded-2xl p-6 sm:p-8 shadow-[0_0_50px_rgba(108,166,255,0.2)] text-[#eef4ff]"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedCategory(null)}
                className="absolute top-4 right-4 text-[#8296ba] hover:text-[#eef4ff] text-xl font-mono p-2 transition-colors"
                aria-label="Close details"
              >
                ✕
              </button>

              <span className="text-xs font-mono text-[#6ca6ff] uppercase">{selectedCategory.code}</span>
              <h3 className="text-2xl font-bold text-[#eef4ff] mt-1">{selectedCategory.title}</h3>
              <p className="text-xs text-[#8296ba] mt-1">{selectedCategory.tagline}</p>

              <SkillDock skills={selectedCategory.skills} className="my-5" />

              <div className="my-6">
                <h4 className="text-xs font-mono text-[#8296ba] uppercase mb-2">Overview</h4>
                <p className="text-sm text-[#eef4ff] leading-relaxed">{selectedCategory.description}</p>
              </div>

              <div className="my-6">
                <h4 className="text-xs font-mono text-[#8296ba] uppercase mb-2">Core Stack &amp; Technologies</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedCategory.skills.map((skill, i) => {
                    const SkillIcon = SKILL_ICONS[skill];
                    return (
                      <motion.span
                        key={skill}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.06 + i * 0.04, duration: 0.25 }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0e172a] border border-[#6ca6ff]/40 text-[#eef4ff] text-xs font-medium"
                      >
                        {SkillIcon && (
                          <SkillIcon size={14} style={{ color: BRAND_COLORS[skill] }} className="shrink-0" />
                        )}
                        {skill}
                      </motion.span>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#64789c]/40">
                <span className="text-[10px] font-mono text-[#8296ba] uppercase block mb-1">
                  Key Performance Metric
                </span>
                <span className="text-sm font-semibold text-[#6ca6ff]">{selectedCategory.metrics}</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* MOBILE — the revolving orbit (320px cards scaled to ~90px on a      */
/* phone) is unreadable and its continuous rotation + comet trails      */
/* are wasted on touch. Phones get the same five categories as a        */
/* vertical tappable list with the same detail modal. Desktop keeps     */
/* the full orbit above, untouched.                                     */
/* ------------------------------------------------------------------ */
const mobileEase = [0.22, 1, 0.36, 1];

// Mobile section header — same look as desktop, animated by the hardened
// in-view hook (IO + scroll fallback) so it always appears.
function MobileSkillHeader() {
  const [ref, shown] = useInViewOnce();
  return (
    <div ref={ref} className="relative z-10 text-center mb-10 md:mb-12">
      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={shown ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: mobileEase }}
        className="text-[#a6b6d4] font-mono text-xs md:text-sm uppercase tracking-[0.5em] mb-3"
      >
        DOMAINS &amp; CORE COMPETENCIES
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 26 }}
        animate={shown ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: mobileEase, delay: 0.08 }}
        className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase"
      >
        <TextShimmer
          className="[--base-gradient-color:#f2f7ff]"
          baseGradient="linear-gradient(to right, #cfe3ff 0%, #8fbeff 30%, #7ba3ff 58%, #6ca6ff 80%, #5e93f0 100%)"
        >
          Technical Capabilities
        </TextShimmer>
        <span className="text-[#8fbeff]">.</span>
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={shown ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: mobileEase, delay: 0.18 }}
        className="text-[#a6b6d4] text-sm md:text-base mt-4 max-w-xl mx-auto"
      >
        Engineering scalable systems &amp; agentic AI — tap any category for detailed metrics.
      </motion.p>
    </div>
  );
}

// One tappable category card — rises when it scrolls into view.
function MobileSkillCard({ category, index, onOpen }) {
  const [ref, shown] = useInViewOnce();
  const CategoryIcon = category.categoryIcon;
  return (
    <motion.div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={`Open ${category.title} details`}
      initial={{ opacity: 0, y: 24 }}
      animate={shown ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, ease: mobileEase, delay: (index % 2) * 0.06 }}
      onClick={() => onOpen(category)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(category);
        }
      }}
      className="group relative w-full rounded-2xl p-6 sm:p-7 bg-[#080d1a] border border-[#6ca6ff]/25 active:scale-[0.99] transition-all duration-300 shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
    >
      {/* Gold gradient ring (resting) */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          padding: '1.5px',
          background:
            'linear-gradient(135deg, rgba(108,166,255,0.55), rgba(96,84,72,0.18) 32%, rgba(166,182,212,0.28) 58%, rgba(108,166,255,0.45))',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      {/* Top bar — category code + open arrow */}
      <div className="relative flex items-center justify-between mb-3">
        <span className="flex items-center gap-2 text-[10px] font-mono text-[#6ca6ff] tracking-wider uppercase">
          <CategoryIcon size={16} />
          {category.code}
        </span>
        <span className="text-sm text-[#8296ba] group-active:text-[#eef4ff] transition-colors">
          ➔
        </span>
      </div>

      <h3 className="relative text-xl sm:text-2xl font-bold text-[#eef4ff] tracking-wide">
        {category.title}
      </h3>
      <p className="relative mt-1 text-[13px] text-[#a9c6ff] leading-snug">
        {category.tagline}
      </p>

      {/* Skill badges */}
      <div className="relative flex flex-wrap gap-2 mt-4">
        {category.skills.map((skill) => {
          const SkillIcon = SKILL_ICONS[skill];
          return (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0e172a] border border-[#64789c]/40 text-[#eef4ff] text-xs font-medium"
            >
              {SkillIcon && (
                <SkillIcon size={14} style={{ color: BRAND_COLORS[skill] }} className="shrink-0" />
              )}
              {skill}
            </span>
          );
        })}
      </div>

      {/* Footer metric */}
      <p className="relative mt-4 pt-3 border-t border-[#64789c]/30 text-[10px] font-mono text-[#6ca6ff]">
        {category.metrics}
      </p>
    </motion.div>
  );
}

function MobileTechStackOrbit() {
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Close modal on Escape
  useEffect(() => {
    if (!selectedCategory) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedCategory(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCategory]);

  return (
    <section
      id="skills"
      className="relative w-full min-h-screen bg-[#050914] text-[#eef4ff] flex flex-col items-center justify-center overflow-hidden py-20 px-5 md:px-12 font-sans tracking-wide select-none scroll-mt-24"
    >
      {/* Ambient Center Glow */}
      <div className="absolute z-0 w-[650px] h-[650px] bg-[#6ca6ff]/5 rounded-full blur-[160px] pointer-events-none" />

      {/* Header — identical to the desktop section header */}
      <MobileSkillHeader />

      {/* Vertical card list — no orbit, no rotation, no comet trails */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col gap-5">
        {SECTION_CARDS.map((category, index) => (
          <MobileSkillCard
            key={category.id}
            category={category}
            index={index}
            onOpen={setSelectedCategory}
          />
        ))}
      </div>

      {/* Detail Modal — same as desktop */}
      <AnimatePresence>
        {selectedCategory && (
          <div
            className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setSelectedCategory(null)}
          >
            <motion.div
              key="modal"
              variants={{
                enter: {
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  transition: { type: 'spring', stiffness: 300, damping: 26 },
                },
                exit: {
                  opacity: 0,
                  scale: 0.92,
                  y: 16,
                  transition: { duration: 0.18, ease: 'easeIn' },
                },
              }}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate="enter"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#050914] border border-[#6ca6ff]/60 rounded-2xl p-6 sm:p-8 shadow-[0_0_50px_rgba(108,166,255,0.2)] text-[#eef4ff]"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedCategory(null)}
                className="absolute top-4 right-4 text-[#8296ba] hover:text-[#eef4ff] text-xl font-mono p-2 transition-colors"
                aria-label="Close details"
              >
                ✕
              </button>

              <span className="text-xs font-mono text-[#6ca6ff] uppercase">{selectedCategory.code}</span>
              <h3 className="text-2xl font-bold text-[#eef4ff] mt-1">{selectedCategory.title}</h3>
              <p className="text-xs text-[#8296ba] mt-1">{selectedCategory.tagline}</p>

              <SkillDock skills={selectedCategory.skills} className="my-5" />

              <div className="my-6">
                <h4 className="text-xs font-mono text-[#8296ba] uppercase mb-2">Overview</h4>
                <p className="text-sm text-[#eef4ff] leading-relaxed">{selectedCategory.description}</p>
              </div>

              <div className="my-6">
                <h4 className="text-xs font-mono text-[#8296ba] uppercase mb-2">Core Stack &amp; Technologies</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedCategory.skills.map((skill, i) => {
                    const SkillIcon = SKILL_ICONS[skill];
                    return (
                      <motion.span
                        key={skill}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.06 + i * 0.04, duration: 0.25 }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0e172a] border border-[#6ca6ff]/40 text-[#eef4ff] text-xs font-medium"
                      >
                        {SkillIcon && (
                          <SkillIcon size={14} style={{ color: BRAND_COLORS[skill] }} className="shrink-0" />
                        )}
                        {skill}
                      </motion.span>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0e172a] border border-[#64789c]/40">
                <span className="text-[10px] font-mono text-[#8296ba] uppercase block mb-1">
                  Key Performance Metric
                </span>
                <span className="text-sm font-semibold text-[#6ca6ff]">{selectedCategory.metrics}</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default function TechStackOrbit() {
  // Phones render a tappable list; desktop keeps the full revolving orbit.
  const isMobile = useIsMobile();
  return isMobile ? <MobileTechStackOrbit /> : <DesktopTechStackOrbit />;
}