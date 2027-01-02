import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { FaReact, FaNodeJs, FaDocker } from "react-icons/fa";
import {
  SiNestjs,
  SiTypescript,
  SiPostgresql,
  SiPrisma,
  SiTailwindcss,
  SiExpress,
  SiFramer,
  SiRedis,
  SiNginx,
  SiPrometheus,
  SiGrafana,
  SiLinux,
  SiCplusplus,
  SiPython,
  SiStripe,
  SiZod,
  SiVite,
  SiTerraform,
  SiGithubactions,
  SiDotnet,
} from "react-icons/si";
import {
  FiShield,
  FiGitBranch,
  FiMessageSquare,
  FiZap,
  FiCode,
  FiServer,
  FiCloud,
  FiGithub,
  FiPlay,
  FiMaximize2,
  FiX,
} from "react-icons/fi";
import { TextShimmer } from "./ui/text-shimmer";
import ProjectsScene from "./ui/projects-scene";
import gsap from "gsap";

const EASE = [0.22, 1, 0.36, 1];

/* Brand logos for the tech-stack pills — each tech maps to its own colored logo. */
const TECH_LOGOS = {
  NestJS: { icon: SiNestjs, color: "#E0234E" },
  TypeScript: { icon: SiTypescript, color: "#3178C6" },
  PostgreSQL: { icon: SiPostgresql, color: "#699ECA" },
  pgvector: { icon: SiPostgresql, color: "#699ECA" },
  "Prisma ORM": { icon: SiPrisma, color: "#5A67D8" },
  JWT: { icon: FiShield, color: "#6ca6ff" },
  React: { icon: FaReact, color: "#61DAFB" },
  "React 18": { icon: FaReact, color: "#61DAFB" },
  "React 19": { icon: FaReact, color: "#61DAFB" },
  "Tailwind CSS": { icon: SiTailwindcss, color: "#38BDF8" },
  "Node.js": { icon: FaNodeJs, color: "#83CD29" },
  "Express.js": { icon: SiExpress, color: "#eef4ff" },
  Express: { icon: SiExpress, color: "#eef4ff" },
  "Framer Motion": { icon: SiFramer, color: "#B84FF5" },
  Docker: { icon: FaDocker, color: "#2496ED" },
  Webhooks: { icon: FiZap, color: "#6ca6ff" },
  "LLM Integration": { icon: FiMessageSquare, color: "#8296ba" },
  Redis: { icon: SiRedis, color: "#FF4438" },
  "REST APIs": { icon: FiServer, color: "#6ca6ff" },
  AWS: { icon: FiCloud, color: "#FF9900" },
  Nginx: { icon: SiNginx, color: "#009639" },
  Prometheus: { icon: SiPrometheus, color: "#E6522C" },
  Alertmanager: { icon: SiPrometheus, color: "#E6522C" },
  Grafana: { icon: SiGrafana, color: "#F46800" },
  Linux: { icon: SiLinux, color: "#FCC624" },
  "C++": { icon: SiCplusplus, color: "#00599C" },
  Python: { icon: SiPython, color: "#3776AB" },
  "CI/CD": { icon: FiGitBranch, color: "#6ca6ff" },
  Stripe: { icon: SiStripe, color: "#635BFF" },
  Zod: { icon: SiZod, color: "#3E67B1" },
  BullMQ: { icon: FiGitBranch, color: "#6ca6ff" },
  Vite: { icon: SiVite, color: "#646CFF" },
  Terraform: { icon: SiTerraform, color: "#7B42BC" },
  "GitHub Actions": { icon: SiGithubactions, color: "#2088FF" },
  MCP: { icon: FiServer, color: "#6ca6ff" },
  WebRTC: { icon: FiZap, color: "#6ca6ff" },
  DeepSeek: { icon: FiMessageSquare, color: "#4D6BFE" },
  Deepgram: { icon: FiMessageSquare, color: "#13EF93" },
  ".NET 8": { icon: SiDotnet, color: "#9B7BF7" },
};
const DEFAULT_TECH = { icon: FiCode, color: "#6ca6ff" };
const techLogo = (name) => TECH_LOGOS[name] || DEFAULT_TECH;

const FILTERS = [
  { id: "all", label: "All" },
  { id: "fullstack", label: "Full-stack" },
  { id: "devops", label: "DevOps" },
  { id: "ai", label: "AI" },
];

const GROUP_LABEL = { fullstack: "Full-stack", devops: "DevOps", ai: "AI" };

const PROJECTS = [
  {
    id: "vendorbridge",
    group: "fullstack",
    category: "01 // FULL-STACK / PROCUREMENT ERP",
    title: "VendorBridge ERP",
    tagline: "Procurement Platform — Kagnus Engineering Network",
    problem:
      "Procurement teams track approvals, purchase orders and supplier invoices in separate sheets, so totals drift and nobody knows which version is final.",
    highlights: [
      "Append-only double-entry AP ledger on a 25-model Prisma/PostgreSQL schema, behind a REST API of 66 endpoints; Stripe test-mode Checkout settles through signed webhooks and row locks.",
      "Approval-to-invoice is race-safe with SELECT ... FOR UPDATE row locks; DECIMAL(14,2) money with half-up rounding, 17 triggers and 37 CHECK constraints guard totals, with idempotent document generation.",
      "692 automated checks across 8 suites — ledger invariants, signed webhooks, deterministic races — plus httpOnly JWT, vendor-scoped RBAC and fail-open Redis rate limiting.",
    ],
    nextStep:
      "Add a supplier portal and replace polling for ledger updates with server-sent events.",
    techStack: ["React 19", "TypeScript", "Node.js", "Express", "PostgreSQL", "Prisma ORM", "Redis", "Stripe", "Zod", "JWT"],
    flow: ["React 19", "REST API (66 endpoints)", "PostgreSQL", "Redis"],
    metrics: [
      { label: "REST API", value: "66" },
      { label: "Prisma Models", value: "25" },
      { label: "Role Tiers", value: "4" },
      {
        label: "Automated Checks",
        value: "692",
        href: "https://github.com/BhaveshSab/VendorBridge-kagnus/actions",
      },
    ],
    githubUrl: "https://github.com/BhaveshSab/VendorBridge-kagnus",
    liveUrl: "https://vendor-bridge-kagnus.vercel.app",
    image: "/images/projects/vendorbridge.jpg",
    imageAlt:
      "VendorBridge ERP admin dashboard with vendor register, RFQ and approval summary cards (demo data)",
    demoVideo: "/videos/vendorbridge-demo.mp4",
    poster: "/videos/posters/vendorbridge.jpg",
  },
  {
    id: "assetflow",
    group: "fullstack",
    category: "02 // FULL-STACK / ASSET ERP",
    title: "AssetFlow ERP",
    tagline: "Asset & Resource Management Platform",
    problem:
      "Organisations lend laptops, rooms and vehicles on spreadsheets, so double bookings and lost items are common.",
    highlights: [
      "NestJS platform with 100 HTTP handlers across 18 controllers and 4-role authorization; PostgreSQL transactions, row locks and a GiST exclusion constraint prevent conflicting allocations and overlapping bookings.",
      "React 18 + TypeScript SPA with 17 lazy views, light/dark token theming and a measured WCAG 2.1 AA contrast audit — 146 kB gzipped first load with charts and QR scanner split out.",
      "451 Jest and Vitest checks against embedded PostgreSQL (PGlite), a transactional outbox with BullMQ workers, and a 12-job GitHub Actions CI pipeline.",
    ],
    nextStep:
      "Add an offline mode for the QR scanner and move the outbox worker to a managed queue.",
    techStack: ["React 18", "TypeScript", "NestJS", "PostgreSQL", "Prisma ORM", "Redis", "BullMQ", "Tailwind CSS", "Vite"],
    flow: ["React 18", "NestJS API", "PostgreSQL", "Redis + BullMQ"],
    metrics: [
      { label: "HTTP Handlers", value: "100" },
      {
        label: "Automated Checks",
        value: "451",
        href: "https://github.com/BhaveshSab/assetflow/actions",
      },
      { label: "CI Pipeline", value: "12 jobs" },
      { label: "GZIP FIRST LOAD JS", value: "146 kB" },
    ],
    githubUrl: "https://github.com/BhaveshSab/assetflow",
    liveUrl: "https://www.bhaveshsabnani.tech/assetflow/",
    demoVideo: "/videos/assetflow-demo.mp4",
    poster: "/videos/posters/assetflow.jpg",
  },
  {
    id: "assetflow-infra",
    group: "devops",
    category: "03 // DEVOPS / SELF-HOSTED",
    title: "AssetFlow Infrastructure",
    tagline: "Production Deployment, Observability & Recovery",
    problem:
      "A demo that only runs on a laptop is not a product. This project makes AssetFlow run on one small server and survive failures.",
    highlights: [
      "14-service Docker Compose stack on one AWS EC2 host (t3.micro, Ubuntu 24.04, IMDSv2) behind Nginx and Let’s Encrypt TLS, with Terraform for EC2, S3, IAM and the security group.",
      "Prometheus (api, node-exporter, postgres-exporter), Alertmanager and Grafana bound to 127.0.0.1 with 18 alert rules; nightly pg_dump to a versioned, SSE-S3 S3 bucket with Glacier Instant Retrieval at 30 days and a weekly restore check.",
      "Measured recovery and capacity: 14 s restore from S3, 48 s automatic rollback on a failed deploy, a 39.4 min full host rebuild, p95 35.4 ms at 25 VUs and a ~35 req/s CPU-bound plateau from 50 VUs.",
    ],
    nextStep:
      "Move to two hosts behind a load balancer, so a bad deploy or a lost host does not take the site down.",
    techStack: ["AWS", "Terraform", "Docker", "Nginx", "Prometheus", "Grafana", "Alertmanager", "GitHub Actions", "Linux"],
    flow: ["Nginx + TLS", "Docker Compose (14 services)", "Prometheus", "S3 backups"],
    metrics: [
      { label: "Services Orchestrated", value: "14" },
      { label: "Alert Rules", value: "18" },
      { label: "Restore From S3", value: "14 s" },
      { label: "Failed-Deploy Rollback", value: "48 s" },
    ],
    liveUrl: "https://www.bhaveshsabnani.tech/assetflow/",
    githubUrl: "https://github.com/BhaveshSab/assetflow",
    demoVideo: "/videos/assetflow-demo.mp4",
    poster: "/videos/posters/assetflow.jpg",
  },
  {
    id: "auditlens",
    group: "ai",
    category: "04 // AI / EVIDENCE-GROUNDED REVIEW",
    title: "AuditLens",
    tagline: "Evidence-Grounded Policy Review — MCP + Hybrid Retrieval",
    problem:
      "Policy reviewers must justify each finding with the exact source text; a general chatbot can make findings up.",
    highlights: [
      "MCP stdio server with six read-only tools and delegated JWT/RBAC checks, plus evidence, policy and adjudicator agents emitting strict JSON-schema output.",
      "Hybrid retrieval (PostgreSQL full-text + pgvector, reciprocal-rank fusion), a refusal gate, claim-level verbatim citations, stale-evidence checks and human approve/reject in a React review workspace.",
      "88.2% single-agent / 86.0% multi-agent accuracy on a 62-case synthetic harness (3 live repeats, 558 rows) with 0 wrong non-refusal verdicts across 153 prompt-injection rows; 118 tests, 3 CI jobs.",
    ],
    nextStep:
      "Add more real policy documents to the test set and let reviewers correct a citation in place.",
    techStack: ["Python", "MCP", "PostgreSQL", "pgvector", "Redis", "React 18", "Docker", "GitHub Actions"],
    flow: ["React review workspace", "Python API", "pgvector + full-text", "MCP + LLM"],
    metrics: [
      { label: "Single-Agent Accuracy", value: "88.2%" },
      { label: "Multi-Agent Accuracy", value: "86.0%" },
      { label: "Retrieval Recall@5", value: "0.796" },
      { label: "Cost / Finding", value: "$0.00169" },
    ],
    githubUrl: "https://github.com/BhaveshSab/auditlens",
    liveUrl: "https://www.bhaveshsabnani.tech/auditlens/",
    demoVideo: "/videos/auditlens-demo.mp4",
    poster: "/videos/posters/auditlens.jpg",
  },
  {
    id: "cuebolt",
    group: "ai",
    category: "05 // AI ORCHESTRATION / COMPUTER-USE AGENT",
    title: "Cuebolt",
    tagline: "Concurrent Computer-Use Agent — WebRTC + DeepSeek",
    problem:
      "Most AI agents cannot operate a desktop app in real time while a person is watching.",
    highlights: [
      "Four async loops — observe, listen, infer, execute — with latest-frame backpressure and intent/UI fencing over DeepSeek, Deepgram and a Windows UI Automation helper.",
      "Time to first command p95 974 ms sequential / 929 ms concurrent; concurrent streaming cut mean final-intent-to-action latency by 19.0% (193.6 ms) across 30 paired trials.",
      "Allowlisted click, wait and screenshot actions hash-validated against a fresh UI snapshot: 30/30 acknowledged clicks and 0 wrong clicks on a 34-target Calculator benchmark.",
    ],
    nextStep:
      "Add macOS support and a second LLM provider, so the agent is not tied to one stack.",
    techStack: ["TypeScript", "Node.js", "React 19", "WebRTC", "DeepSeek", "Deepgram", ".NET 8", "Vite"],
    flow: ["Browser capture", "WebRTC host", "DeepSeek + Deepgram", "UIA helper"],
    metrics: [
      { label: "First Command (Seq)", value: "974 ms" },
      { label: "First Command (Conc)", value: "929 ms" },
      { label: "Latency Saved", value: "19.0%" },
      { label: "Wrong Clicks", value: "0" },
    ],
    githubUrl: "https://github.com/BhaveshSab/Cuebolt",
    liveUrl: "https://bhaveshsab.github.io/Cuebolt/demo/",
    demoVideo: "/videos/cuebolt-demo.mp4",
    poster: "/videos/posters/cuebolt.jpg",
  },
];

/* Render a logo pill for one technology. */
function TechPill({ name }) {
  const { icon: Logo, color } = techLogo(name);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#1e2a42] bg-[#0f1628] px-2 py-1 font-mono text-[10.5px] text-[#c8d3ea] transition-colors duration-200 hover:border-[#355084]">
      <Logo style={{ color }} aria-hidden className="text-[12px]" />
      {name}
    </span>
  );
}

/* ---------------------------------------------------------------------
   Demo video frame — GitHub-sourced demo footage, click-to-play only.
   Nothing heavy loads until the visitor presses play (preload="metadata"
   at most), so five large videos cost nothing on page load.
   --------------------------------------------------------------------- */
function DemoVideoFrame({ project }) {
  const videoRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  const start = () => {
    const v = videoRef.current;
    if (!v) return;
    v.controls = true;
    v.muted = false;
    v.play().catch(() => {
      /* Playback refused (rare after a user gesture) — native controls remain. */
    });
    setStarted(true);
  };

  const hasVideo = !!project.demoVideo && !failed;

  return (
    <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-[#22304d] bg-[#070b14] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-colors duration-300 hover:border-[#355084]">
      {/* Decorative underlay — visible until the video paints its first frame */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          background:
            "radial-gradient(ellipse 90% 80% at 50% 20%, rgba(108,166,255,0.10), transparent 70%), #070b14",
        }}
        aria-hidden="true"
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#35507a]">
          {project.title}
        </span>
      </div>

      {hasVideo ? (
        <video
          ref={videoRef}
          className="absolute inset-0 z-10 h-full w-full object-cover"
          src={project.demoVideo}
          poster={project.poster || project.image || undefined}
          preload="metadata"
          playsInline
          muted
          onError={() => setFailed(true)}
          aria-label={`${project.title} demo video`}
        />
      ) : project.image ? (
        <img
          className="absolute inset-0 z-10 h-full w-full object-cover"
          src={project.image}
          alt={project.imageAlt}
          loading="lazy"
        />
      ) : null}

      {/* Top-right GITHUB VIDEO pill */}
      <div className="absolute right-2.5 top-2.5 z-30 flex items-center gap-1.5 rounded-full border border-[#2a3b5c] bg-[#05070e]/85 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#8ab4ff] backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" aria-hidden="true" />
        GitHub Video
      </div>

      {/* Click-to-play overlay — hidden once the visitor starts playback */}
      {!started && hasVideo ? (
        <button
          type="button"
          onClick={start}
          aria-label={`Play the ${project.title} demo video`}
          className="absolute inset-0 z-20 flex cursor-pointer items-center justify-center bg-[#05070e]/35 transition-colors duration-300 hover:bg-[#05070e]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-inset"
        >
          <span className="flex items-center gap-3 rounded-full border border-[#355084] bg-[#0b101d]/95 px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f3f7ff] shadow-lg transition-transform duration-300 group-hover:scale-105">
            <FiPlay aria-hidden className="text-[14px] text-[#8ab4ff]" />
            Play Demo
          </span>
        </button>
      ) : null}

      {/* Failure fallback — direct link out, never a broken player */}
      {failed ? (
        <a
          href={project.githubUrl || project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 z-20 flex items-center justify-center bg-[#05070e]/70 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8fbeff] hover:text-[#cfe3ff]"
        >
          Watch on GitHub ↗
        </a>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------------
   The project card body — compact two-column engineering showcase
   (info left, demo video right), styled after the VendorBridge card.
   Clicking anywhere on the card (or the Details toggle) expands a
   deeper engineering panel: highlights, request flow, next step.
   --------------------------------------------------------------------- */
function ProjectCardBody({ project }) {
  const shownMetrics = project.metrics.slice(0, 4);
  const topTech = project.techStack.slice(0, 5);
  const extraTech = project.techStack.length - topTech.length;

  return (
    <div>
      <div className="grid items-center gap-6 p-1 sm:p-2 lg:grid-cols-[1.05fr_1fr] lg:gap-7">
      {/* LEFT COLUMN — identity & high-impact info */}
      <div className="flex flex-col justify-between gap-5">
        <div>
          {/* Eyebrow */}
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#6ca6ff]">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[#3dd6b5]" aria-hidden="true" />
            {project.category}
          </div>

          {/* Title & subtitle */}
          <h3 className="mt-2.5 text-[26px] font-bold leading-[1.12] tracking-[-0.02em] text-[#f3f7ff] sm:text-[30px]">
            {project.title}
          </h3>
          <p className="mt-1 text-[13px] text-[#8a99b8]">{project.tagline}</p>

          {/* Punchy summary */}
          <p className="mt-3.5 max-w-[46ch] text-[13.5px] leading-[1.65] text-[#c8d3ea]">
            {project.problem}
          </p>

          {/* 4-across glass KPI strip */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {shownMetrics.map((metric) => {
              const valueNode = metric.href ? (
                <a
                  href={metric.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${metric.value} ${metric.label}. Open the checks on GitHub`}
                  className="font-mono text-[16px] font-semibold leading-tight text-[#8ab4ff] underline decoration-[#6ca6ff]/40 underline-offset-4 transition-colors hover:text-[#cfe3ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] rounded-sm"
                >
                  {metric.value}
                  <span aria-hidden className="ml-0.5 align-middle text-[11px]">↗</span>
                </a>
              ) : (
                <div className="flex items-center gap-1 font-mono text-[16px] font-semibold leading-tight text-[#8ab4ff]">
                  {metric.value}
                </div>
              );
              return (
                <div
                  key={metric.label}
                  className="rounded-[10px] border border-[#1a263d] bg-[rgba(7,11,21,0.78)] px-3 py-2.5 transition-colors duration-200 hover:border-[rgba(123,169,255,0.38)] hover:bg-[rgba(12,19,34,0.9)]"
                >
                  {valueNode}
                  <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#6f7f9e]">
                    {metric.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tech pills */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {topTech.map((tech) => (
              <TechPill key={tech} name={tech} />
            ))}
            {extraTech > 0 ? (
              <span className="rounded-md border border-[#6ca6ff]/25 bg-[#6ca6ff]/10 px-2 py-1 font-mono text-[10.5px] text-[#6ca6ff]">
                +{extraTech}
              </span>
            ) : null}
          </div>
        </div>

        {/* Bottom action row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#162036] pt-3">
          <span className="flex items-center gap-1.5 font-mono text-[10.5px] text-[#6f7f9e]">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[#6ca6ff]" aria-hidden="true" />
            {GROUP_LABEL[project.group]} · {project.techStack.length} technologies
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#263552] bg-[rgba(11,16,29,0.9)] px-3 py-1.5 font-mono text-[10.5px] tracking-[0.06em] text-[#c8d3ea] transition-colors duration-200 hover:border-[#6ca6ff] hover:bg-[rgba(123,169,255,0.08)] hover:text-[#f3f7ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff]"
              >
                <FiGithub aria-hidden className="text-[12px]" />
                Source Code ↗
              </a>
            ) : null}
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#6ca6ff] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#05070e] transition-all duration-200 hover:-translate-y-px hover:bg-[#8fbeff] hover:shadow-[0_0_22px_-4px_rgba(128,170,255,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8fbeff]"
              >
                Live Preview →
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN — GitHub demo video (click to play) */}
      <DemoVideoFrame project={project} />
      </div>

      {/* Click hint — the full case study opens in a modal */}
      <div className="mt-3 flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#6f7f9e] transition-colors duration-200 group-hover:text-[#8ab4ff]">
        <FiMaximize2 aria-hidden className="text-[11px]" />
        Click card for full case study
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------
   GSAP-driven 3D mouse tilt for the card surface. rotationX/rotationY
   follow the cursor with quickTo smoothing; the card lifts on z while
   hovered. Disabled for touch devices and reduced-motion users.
   --------------------------------------------------------------------- */
function useCardTilt(reduceMotion) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (window.matchMedia("(hover: none)").matches) return undefined;

    gsap.set(el, { transformPerspective: 1200, transformStyle: "preserve-3d" });
    const qx = gsap.quickTo(el, "rotationX", { duration: 0.55, ease: "power3" });
    const qy = gsap.quickTo(el, "rotationY", { duration: 0.55, ease: "power3" });
    const qz = gsap.quickTo(el, "z", { duration: 0.55, ease: "power3" });

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      qy(px * 8);
      qx(-py * 6);
      qz(26);
    };
    const onLeave = () => {
      qx(0);
      qy(0);
      qz(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      gsap.killTweensOf(el);
    };
  }, [reduceMotion]);
  return ref;
}

/* ---------------------------------------------------------------------
   Sticky Depth Stack — each card pins just below the navbar while the
   next card slides up over it. As it gets covered, the pinned card
   scales down to 0.94 and dims to 0.55 (GPU-only transform/opacity),
   giving the scroll a physical "depth stack" feel. Clicking the card
   (outside links/video) expands the deeper engineering details.
   --------------------------------------------------------------------- */
function StackCard({ project, nextProject, refs, reduceMotion, index, total, onOpen }) {
  const isLast = index === total - 1;
  const sticky = !reduceMotion && !isLast;
  const tiltRef = useCardTilt(reduceMotion);

  // Cover progress: driven by the NEXT card travelling from the viewport
  // bottom to the top. 0 = untouched, 1 = fully covered.
  const coverRef = nextProject && refs[nextProject.id] ? refs[nextProject.id] : refs[project.id];
  const { scrollYProgress } = useScroll({
    target: coverRef,
    offset: ["start end", "start start"],
  });
  const coverActive = !!nextProject && !reduceMotion;
  const scale = useTransform(scrollYProgress, [0, 1], coverActive ? [1, 0.94] : [1, 1]);
  const opacity = useTransform(scrollYProgress, [0, 1], coverActive ? [1, 0.55] : [1, 1]);

  const handleCardClick = (e) => {
    if (e.target.closest("a, button, video")) return;
    onOpen(project);
  };

  return (
    <motion.div
      ref={refs[project.id]}
      initial={reduceMotion ? false : { y: 28 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.55, ease: EASE }}
      style={coverActive ? { scale, opacity } : undefined}
      className={`${
        sticky ? "md:sticky md:top-[96px]" : ""
      } mb-8 md:mb-10 last:mb-0`}
    >
      <div
        ref={tiltRef}
        onClick={handleCardClick}
        role="button"
        tabIndex={0}
        aria-label={`Open the full case study for ${project.title}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen(project);
          }
        }}
        className="group max-w-[1060px] mx-auto cursor-pointer rounded-[32px] border border-[#22304d] bg-[linear-gradient(155deg,rgba(15,22,40,0.94)_0%,rgba(11,16,29,0.98)_55%,rgba(8,12,22,0.98)_100%)] p-4 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.85)] transition-colors duration-300 hover:border-[#355084] hover:shadow-[0_36px_90px_-28px_rgba(0,0,0,0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] sm:p-6 md:p-7"
      >
        <ProjectCardBody project={project} />
      </div>
    </motion.div>
  );
}

/* Key tokens inside highlight copy — numbers with units and important
   engineering terms — rendered bold in ice-blue so they pop out. */
const KEY_TOKEN_RE =
  /(\b\d[\d.,]*(?:%|×)?(?:\s?(?:ms|s|kB|MB|endpoints|models|triggers|constraints|checks|services|rules|tests|targets|rows|trials|suites|controllers|handlers|views|tools|agents|repeats|pairs|jobs|VUs|req\/s))?(?!\w)|\b(?:SELECT \.\.\. FOR UPDATE|FOR UPDATE|DECIMAL\(\d+,\d+\)|REST API|PostgreSQL|Prisma|Stripe|Redis|JWT|RBAC|httpOnly|BullMQ|pgvector|Docker Compose|Nginx|Terraform|AWS|EC2|Prometheus|Alertmanager|Grafana|GitHub Actions|NestJS|React 18|React 19|TypeScript|Node\.js|Express|Python|MCP|WebRTC|DeepSeek|Deepgram|LLM|CI|S3)\b)/g;

function HighlightText({ text }) {
  const parts = text.split(KEY_TOKEN_RE);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-[#8ab4ff]">
        {part}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

/* ---------------------------------------------------------------------
   ProjectModal — the full case study. Opens when a card is clicked and
   shows everything: demo video, problem, all metrics, engineering
   highlights, request flow, full stack, next step and action links.
   Closes via the X button, backdrop click or Escape. Locks page scroll.
   --------------------------------------------------------------------- */
function ProjectModal({ project, onClose }) {
  const reduceMotion = useReducedMotion();

  // Escape to close + scroll lock while open.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="fixed inset-0 z-[300] flex items-center justify-center p-3 sm:p-6 md:p-8"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#02040a]/85 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} — full case study`}
        initial={reduceMotion ? false : { opacity: 0, y: 44, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.97 }}
        transition={{ duration: 0.38, ease: EASE }}
        className="relative z-10 flex max-h-[92vh] w-full max-w-[1020px] flex-col overflow-hidden rounded-[28px] border border-[#22304d] bg-[linear-gradient(160deg,rgba(15,22,40,0.97)_0%,rgba(9,13,24,0.98)_60%,rgba(7,10,19,0.99)_100%)] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)]"
      >
        {/* Sticky header with close button */}
        <div className="flex items-start justify-between gap-4 border-b border-[#162036] px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#6ca6ff]">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[#3dd6b5]" aria-hidden="true" />
              {project.category}
            </div>
            <h3 className="mt-1.5 text-[24px] font-bold leading-[1.15] tracking-[-0.02em] text-[#f3f7ff] sm:text-[30px]">
              {project.title}
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[#8a99b8] sm:text-[13px]">{project.tagline}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="shrink-0 rounded-lg border border-[#263552] bg-[rgba(11,16,29,0.9)] p-2 text-[#c8d3ea] transition-colors duration-200 hover:border-[#6ca6ff] hover:text-[#f3f7ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff]"
          >
            <FiX aria-hidden className="text-[16px]" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          <div className="grid gap-6 lg:grid-cols-[1.02fr_1fr] lg:gap-7">
            {/* LEFT — video, metrics, actions */}
            <div className="flex flex-col gap-5">
              <DemoVideoFrame project={project} />

              {/* All metrics */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {project.metrics.map((metric) => {
                  const valueNode = metric.href ? (
                    <a
                      href={metric.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${metric.value} ${metric.label}. Open the checks on GitHub`}
                      className="font-mono text-[16px] font-semibold leading-tight text-[#8ab4ff] underline decoration-[#6ca6ff]/40 underline-offset-4 transition-colors hover:text-[#cfe3ff]"
                    >
                      {metric.value}
                      <span aria-hidden className="ml-0.5 align-middle text-[11px]">↗</span>
                    </a>
                  ) : (
                    <div className="font-mono text-[16px] font-semibold leading-tight text-[#8ab4ff]">
                      {metric.value}
                    </div>
                  );
                  return (
                    <div
                      key={metric.label}
                      className="rounded-[10px] border border-[#1a263d] bg-[rgba(7,11,21,0.78)] px-3 py-2.5"
                    >
                      {valueNode}
                      <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#6f7f9e]">
                        {metric.label}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action links */}
              <div className="flex flex-wrap items-center gap-2">
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#263552] bg-[rgba(11,16,29,0.9)] px-3.5 py-2 font-mono text-[11px] tracking-[0.06em] text-[#c8d3ea] transition-colors duration-200 hover:border-[#6ca6ff] hover:bg-[rgba(123,169,255,0.08)] hover:text-[#f3f7ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff]"
                  >
                    <FiGithub aria-hidden className="text-[12px]" />
                    Source Code ↗
                  </a>
                ) : null}
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#6ca6ff] px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#05070e] transition-all duration-200 hover:-translate-y-px hover:bg-[#8fbeff] hover:shadow-[0_0_22px_-4px_rgba(128,170,255,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8fbeff]"
                  >
                    Live Preview →
                  </a>
                ) : null}
              </div>

              {/* Request flow */}
              <div className="rounded-xl border border-[#1e2a42] bg-[rgba(7,11,21,0.6)] p-4">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#6ca6ff]">
                  Request Flow
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {project.flow.map((node, i) => (
                    <React.Fragment key={node}>
                      <span className="rounded-lg border border-[#263552] bg-[rgba(7,11,21,0.85)] px-2.5 py-1.5 font-mono text-[10.5px] text-[#c8d3ea]">
                        {node}
                      </span>
                      {i < project.flow.length - 1 ? (
                        <span aria-hidden className="font-mono text-[11px] text-[#4a5d85]">→</span>
                      ) : null}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT — problem, highlights, next step, full stack */}
            <div className="flex flex-col gap-5">
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#6ca6ff]">
                  The Problem
                </div>
                <p className="mt-2.5 text-[13.5px] leading-[1.7] text-[#c8d3ea]">
                  {project.problem}
                </p>
              </div>

              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#6ca6ff]">
                  Engineering Highlights
                </div>
                <ul className="mt-3 space-y-3">
                  {project.highlights.map((point, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[13px] leading-[1.65] text-[#c8d3ea]">
                      <span className="mt-[2px] shrink-0 font-mono text-[10px] font-semibold tracking-wider text-[#6ca6ff]/85">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <HighlightText text={point} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#1e2a42] bg-[rgba(12,19,34,0.7)] px-3.5 py-3.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8a99b8]">
                  Next Step
                </div>
                <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#a6b6d4]">
                  {project.nextStep}
                </p>
              </div>

              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#6ca6ff]">
                  Full Technology Stack
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {project.techStack.map((tech) => (
                    <TechPill key={tech} name={tech} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* Read the chosen filter from the URL hash, e.g. #projects?filter=ai */
function parseFilterFromHash() {
  if (typeof window === "undefined") return "all";
  const match = (window.location.hash || "").match(/[?&]filter=(all|fullstack|devops|ai)/);
  return match ? match[1] : "all";
}

export default function Portfolio() {
  const [filter, setFilter] = useState(parseFilterFromHash);
  const headerRef = useRef(null);
  const [headerLive, setHeaderLive] = useState(false);
  const [pendingOpen, setPendingOpen] = useState(null);
  const [openProject, setOpenProject] = useState(null);
  const hashSynced = useRef(false);
  const reduceMotion = useReducedMotion();

  // One stable ref per project card — used as scroll targets for the
  // sticky depth-stack cover animation.
  const stackRefs = useMemo(() => {
    const map = {};
    PROJECTS.forEach((p) => {
      map[p.id] = React.createRef();
    });
    return map;
  }, []);

  const visible = useMemo(
    () => (filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.group === filter)),
    [filter]
  );

  useEffect(() => {
    const el = headerRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setHeaderLive(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHeaderLive(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep the chosen filter in the URL hash so a shared link opens the same view.
  useEffect(() => {
    if (!hashSynced.current) {
      hashSynced.current = true;
      return;
    }
    const want = filter === "all" ? "#projects" : `#projects?filter=${filter}`;
    if (window.location.hash !== want) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}${want}`
      );
    }
  }, [filter]);

  // React to hash changes (nav "Projects" link resets the filter to All).
  useEffect(() => {
    const onHash = () => setFilter(parseFilterFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Command menu "open project" events: reset to All, then scroll to the card.
  useEffect(() => {
    const onOpen = (e) => {
      setFilter("all");
      setPendingOpen(e.detail);
    };
    window.addEventListener("portfolio:open-project", onOpen);
    return () => window.removeEventListener("portfolio:open-project", onOpen);
  }, []);

  const scrollToCard = (project) => {
    const el = stackRefs[project?.id]?.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 90;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  // Jump to a project card after the filter has switched back to All.
  useEffect(() => {
    if (!pendingOpen) return;
    const project = visible.find((p) => p.id === pendingOpen);
    if (!project) return;
    const t = setTimeout(() => {
      scrollToCard(project);
      setPendingOpen(null);
    }, 80);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingOpen, filter]);

  return (
    <section
      id="projects"
      aria-label="Featured projects"
      className="relative w-full overflow-clip bg-transparent pb-16 pt-28 md:pb-24 md:pt-36"
    >
      {/* Three.js depth field — drifting particles parallaxed with GSAP */}
      <ProjectsScene reduced={!!reduceMotion} />

      {/* Ambient decorative glows */}
      <div
        className="pointer-events-none absolute -right-44 top-24 h-[520px] w-[520px] rounded-full blur-[150px]"
        style={{
          background: "radial-gradient(circle, rgba(123,109,255,0.07) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-44 bottom-24 h-[520px] w-[520px] rounded-full blur-[150px]"
        style={{
          background: "radial-gradient(circle, rgba(108,166,255,0.06) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* Section Header — staged reveal with a line that draws itself */}
      <div ref={headerRef} className="relative z-10 mx-auto mb-6 max-w-[1180px] px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={headerLive ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-3 flex items-center gap-3"
        >
          <span className="text-xs font-mono uppercase tracking-widest text-[#6ca6ff]">
            03 / FEATURED WORK
          </span>
          <motion.span
            initial={{ scaleX: 0 }}
            animate={headerLive ? { scaleX: 1 } : {}}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.25 }}
            className="h-[1px] w-14 origin-left bg-gradient-to-r from-[#6ca6ff]/80 to-[#6ca6ff]/10"
          />
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 28 }}
          animate={headerLive ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE, delay: 0.08 }}
          className="text-4xl font-extrabold uppercase tracking-tight sm:text-6xl"
        >
          <TextShimmer
            className="[--base-gradient-color:#cfe3ff]"
            baseGradient="linear-gradient(to right, #ffffff 0%, #ffffff 34%, #eef4ff 46%, #a6b6d4 72%, #6ca6ff 100%)"
          >
            Project Portfolio.
          </TextShimmer>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={headerLive ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE, delay: 0.18 }}
          className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8296ba] sm:text-base"
        >
          Procurement and asset-management ERPs, self-hosted AWS infrastructure, and evidence-grounded AI agents —
          built for concurrency, evaluation and type safety.
        </motion.p>

        {/* Filter row */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={headerLive ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: EASE, delay: 0.26 }}
          className="mt-6 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter projects by category"
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            const count =
              f.id === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.group === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={active}
                className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914] ${
                  active
                    ? "border-[#6ca6ff] bg-[#6ca6ff] text-[#080d1a]"
                    : "border-[#64789c]/60 text-[#a6b6d4] hover:border-[#6ca6ff]/70 hover:text-[#e6eeff]"
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
          <span
            aria-live="polite"
            className="ml-1 font-mono text-[11px] tracking-[0.14em] text-[#a6b6d4]"
          >
            {visible.length} {visible.length === 1 ? "project" : "projects"}
          </span>
        </motion.div>
      </div>

      {/* Project cards — sticky depth stack: each card pins below the
          navbar while the next slides up and covers it */}
      <div className="relative z-10 px-2 pb-10 md:px-6">
        {visible.map((project, index) => (
          <StackCard
            key={project.id}
            project={project}
            index={index}
            total={visible.length}
            nextProject={index < visible.length - 1 ? visible[index + 1] : null}
            refs={stackRefs}
            reduceMotion={reduceMotion}
            onOpen={setOpenProject}
          />
        ))}
      </div>

      {/* Full case-study modal — opens on card click */}
      <AnimatePresence>
        {openProject ? (
          <ProjectModal project={openProject} onClose={() => setOpenProject(null)} />
        ) : null}
      </AnimatePresence>
    </section>
  );
}
