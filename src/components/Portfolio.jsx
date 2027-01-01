import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";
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
  FiHardDrive,
  FiCode,
  FiServer,
  FiCloud,
  FiX,
} from "react-icons/fi";
import { TextShimmer } from "./ui/text-shimmer";
import useIsMobile from "../utils/useIsMobile";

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

/* A real snippet from the VendorBridge repo (server/workflow.js, lines 22-25). */
const VENDORBRIDGE_SNIPPET = {
  file: "server/workflow.js",
  url: "https://github.com/BhaveshSab/VendorBridge-kagnus/blob/main/server/workflow.js#L22-L25",
  code: [
    "export async function lockRow(tx, table, id) {",
    "  if (!LOCKABLE_TABLES.has(table)) throw new Error(`Refusing to lock table ${table}`);",
    "  await tx.$queryRaw(Prisma.sql`SELECT id FROM ${Prisma.raw(`\"${table}\"`)} WHERE id = ${id} FOR UPDATE`);",
    "}",
  ].join("\n"),
};

/* Product screenshot when the file exists, data flow when it does not.
   Clicking a screenshot opens it larger (lightbox); Esc or a click closes it. */
function ProjectVisual({ project }) {
  const [failed, setFailed] = React.useState(false);
  const [zoom, setZoom] = React.useState(false);

  React.useEffect(() => {
    if (!zoom) return;
    const onKey = (e) => {
      if (e.key === "Escape") setZoom(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  if (!project.image || failed) return <ArchDiagram flow={project.flow} />;

  return (
    <>
      <button
        type="button"
        onClick={() => setZoom(true)}
        aria-label={`Open a larger view of the ${project.title} screenshot`}
        className="group/shot relative block w-full overflow-hidden rounded-xl border border-[#64789c]/30 bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914]"
      >
        <img
          src={project.image}
          alt={project.imageAlt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-[120px] w-full object-cover object-top transition-transform duration-500 group-hover/shot:scale-[1.02]"
        />
        <span className="pointer-events-none absolute right-2 top-2 rounded-md border border-[#64789c]/60 bg-black/70 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#eef4ff] opacity-0 transition-opacity duration-200 group-hover/shot:opacity-100 group-focus-visible/shot:opacity-100">
          Zoom
        </span>
      </button>

      {zoom && (
        <div
          className="fixed inset-0 z-[320] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} screenshot`}
        >
          <div
            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            onClick={() => setZoom(false)}
            aria-hidden="true"
          />
          <figure className="relative max-h-[90vh] w-full max-w-6xl overflow-hidden rounded-xl border border-[#8fb2d8]/40 bg-[#050914]">
            <img
              src={project.image}
              alt={project.imageAlt}
              className="max-h-[80vh] w-full object-contain"
            />
            <figcaption className="flex items-center justify-between gap-4 border-t border-[#64789c]/30 px-4 py-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#a6b6d4]">
                {project.title}
              </span>
              <button
                type="button"
                onClick={() => setZoom(false)}
                autoFocus
                className="rounded-full border border-[#64789c]/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#eef4ff] transition-colors duration-200 hover:border-[#6ca6ff]/70 hover:text-[#8fbeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff]"
              >
                Close ✕
              </button>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}

/* Compact data-flow strip used on cards that have no product screenshot. */
function ArchDiagram({ flow = [] }) {
  return (
    <div className="rounded-lg border border-[#64789c]/30 bg-black/40 p-3">
      <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.18em] text-[#a6b6d4]">
        Data flow
      </span>
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5">
        {flow.map((node, i) => (
          <React.Fragment key={node}>
            <span className="rounded border border-[#6ca6ff]/30 bg-[#6ca6ff]/[0.06] px-1.5 py-1 font-mono text-[9px] sm:text-[10px] uppercase tracking-wide text-[#eef4ff]">
              {node}
            </span>
            {i < flow.length - 1 && (
              <span aria-hidden className="font-mono text-[10px] text-[#6ca6ff]">
                →
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* Hand-drawn architecture picture for AuditLens (drawn as SVG, not a screenshot). */
function AuditLensDiagram() {
  const boxCls = "fill-[#6ca6ff]/[0.06] stroke-[#6ca6ff]/40";
  return (
    <div className="rounded-lg border border-[#64789c]/30 bg-black/40 p-3">
      <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.18em] text-[#a6b6d4]">
        Architecture · AuditLens
      </span>
      <svg
        viewBox="0 0 520 190"
        role="img"
        aria-label="Architecture diagram: the React review workspace calls the Python API and MCP server. The API reads PostgreSQL with pgvector and runs evidence, policy and adjudicator agents with an LLM, then returns findings with a refusal gate and claim-level citations."
        className="h-auto w-full font-mono"
      >
        <defs>
          <marker
            id="al-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#6ca6ff" />
          </marker>
        </defs>

        <rect x="6" y="72" width="118" height="46" rx="8" className={boxCls} />
        <text x="65" y="90" textAnchor="middle" className="fill-[#eef4ff] text-[10px]">
          React review
        </text>
        <text x="65" y="104" textAnchor="middle" className="fill-[#eef4ff] text-[10px]">
          workspace
        </text>

        <rect x="150" y="66" width="128" height="58" rx="8" className={boxCls} />
        <text x="214" y="88" textAnchor="middle" className="fill-[#eef4ff] text-[10px]">
          Python API
        </text>
        <text x="214" y="102" textAnchor="middle" className="fill-[#a6b6d4] text-[9px]">
          MCP server · 6 tools
        </text>

        <rect x="310" y="16" width="196" height="46" rx="8" className={boxCls} />
        <text x="408" y="34" textAnchor="middle" className="fill-[#eef4ff] text-[10px]">
          PostgreSQL + pgvector
        </text>
        <text x="408" y="48" textAnchor="middle" className="fill-[#a6b6d4] text-[9px]">
          full-text + vector, RRF
        </text>

        <rect x="310" y="124" width="196" height="50" rx="8" className={boxCls} />
        <text x="408" y="143" textAnchor="middle" className="fill-[#eef4ff] text-[10px]">
          Evidence · policy · adjudicator
        </text>
        <text x="408" y="157" textAnchor="middle" className="fill-[#a6b6d4] text-[9px]">
          agents + LLM, strict JSON
        </text>

        <line
          x1="124"
          y1="95"
          x2="146"
          y2="95"
          stroke="#6ca6ff"
          strokeWidth="1.2"
          markerEnd="url(#al-arrow)"
        />
        <path
          d="M 278 86 C 294 76, 296 52, 308 42"
          fill="none"
          stroke="#6ca6ff"
          strokeWidth="1.2"
          markerEnd="url(#al-arrow)"
        />
        <path
          d="M 278 104 C 294 116, 296 138, 308 146"
          fill="none"
          stroke="#6ca6ff"
          strokeWidth="1.2"
          markerEnd="url(#al-arrow)"
        />
        <text x="260" y="184" textAnchor="middle" className="fill-[#a6b6d4] text-[9px]">
          refusal gate · claim-level citations · human approve or reject
        </text>
      </svg>
    </div>
  );
}

/* Code panel for a project card tab — a real snippet plus a link to the file. */
function CodePanel({ snippet }) {
  return (
    <div>
      <pre className="overflow-x-auto rounded-lg border border-[#64789c]/30 bg-black/60 p-3 font-mono text-[10px] leading-relaxed text-[#eef4ff]">
        <code>{snippet.code}</code>
      </pre>
      <a
        href={snippet.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6ca6ff] underline decoration-[#6ca6ff]/50 underline-offset-2 transition-colors duration-200 hover:text-[#8fbeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] rounded-sm"
      >
        {snippet.file} on GitHub ↗
      </a>
    </div>
  );
}

/* Right-column visual slot: tabs when a card has a screenshot and/or a code
   snippet, the drawn architecture for AuditLens, or the plain data-flow strip. */
function VisualPanel({ project }) {
  const hasImage = !!project.image;
  const hasCode = !!project.codeSnippet;
  const [tab, setTab] = useState(hasImage ? "shot" : "flow");

  if (project.diagram === "auditlens") return <AuditLensDiagram />;
  if (!hasImage && !hasCode) return <ProjectVisual project={project} />;

  const tabs = [
    ...(hasImage ? [{ id: "shot", label: "Screenshot" }] : []),
    { id: "flow", label: "Flow" },
    ...(hasCode ? [{ id: "code", label: "Code" }] : []),
  ];
  const tabCls = (active) =>
    `rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914] ${
      active
        ? "border-[#6ca6ff] bg-[#6ca6ff] text-[#080d1a]"
        : "border-[#64789c]/60 text-[#a6b6d4] hover:border-[#6ca6ff]/70 hover:text-[#e6eeff]"
    }`;

  return (
    <div>
      <div className="mb-2.5 flex flex-wrap items-center gap-2" role="group" aria-label="Card visual">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={tabCls(tab === t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "shot" && hasImage ? <ProjectVisual project={project} /> : null}
      {tab === "flow" ? <ArchDiagram flow={project.flow} /> : null}
      {tab === "code" && hasCode ? <CodePanel snippet={project.codeSnippet} /> : null}
    </div>
  );
}

/* Highlight bullets. On phones the list starts collapsed behind "Show more"
   so a card stays short; on laptops all points show at once. */
function Highlights({ points }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const collapsible = isMobile && points.length > 1;
  const visiblePoints = collapsible && !open ? points.slice(0, 1) : points;

  return (
    <div className="mb-5 w-full">
      <ul className="space-y-2.5">
        {visiblePoints.map((point) => (
          <li
            key={point}
            className="flex gap-2 text-xs sm:text-[13px] font-normal leading-relaxed text-[#dfe8f8]"
          >
            <span
              aria-hidden
              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#6ca6ff]"
            />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      {collapsible && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-3 inline-flex items-center gap-1 rounded-full border border-[#64789c]/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#eef4ff] transition-colors duration-200 hover:border-[#6ca6ff]/70 hover:text-[#8fbeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914]"
        >
          {open ? "Show less" : `Show ${points.length - 1} more`}
        </button>
      )}
    </div>
  );
}

/* Render a logo pill for one technology. */
function TechPill({ name, show, delay }) {
  const { icon: Logo, color } = techLogo(name);
  return (
    <motion.span
      initial={{ opacity: 0, y: 12, scale: 0.9 }}
      animate={show ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.45, ease: EASE, delay }}
      whileHover={{ y: -3 }}
      className="inline-flex w-full items-center justify-center gap-1 text-[9px] sm:text-[10px] font-mono text-[#dfe8f8] bg-black/50 border border-[#64789c]/60 rounded-md px-1.5 py-1 text-center transition-colors duration-200 hover:border-[#6ca6ff]/80 hover:bg-black/70 hover:shadow-[0_0_16px_rgba(108,166,255,0.25)]"
    >
      <Logo className="shrink-0" style={{ color, fontSize: "1.45em" }} aria-hidden />
      {name}
    </motion.span>
  );
}

const FILTERS = [
  { id: "all", label: "All" },
  { id: "fullstack", label: "Full-stack" },
  { id: "devops", label: "DevOps" },
  { id: "ai", label: "AI" },
];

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
    codeSnippet: VENDORBRIDGE_SNIPPET,
    metrics: [
      { label: "REST Endpoints", value: "66" },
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
      { label: "First Load JS", value: "146 kB gzip" },
    ],
    githubUrl: "https://github.com/BhaveshSab/assetflow",
    liveUrl: "https://www.bhaveshsabnani.tech/assetflow/",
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
    diagram: "auditlens",
    metrics: [
      { label: "Single-Agent Accuracy", value: "88.2%" },
      { label: "Multi-Agent Accuracy", value: "86.0%" },
      { label: "Retrieval Recall@5", value: "0.796" },
      { label: "Cost / Finding", value: "$0.00169" },
    ],
    githubUrl: "https://github.com/BhaveshSab/auditlens",
    liveUrl: "https://www.bhaveshsabnani.tech/auditlens/",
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
      { label: "Time To First Command (Seq)", value: "974 ms" },
      { label: "Time To First Command (Conc)", value: "929 ms" },
      { label: "Latency Saved", value: "19.0%" },
      { label: "Wrong Clicks", value: "0" },
    ],
    githubUrl: "https://github.com/BhaveshSab/Cuebolt",
    liveUrl: "https://bhaveshsab.github.io/Cuebolt/demo/",
  },
];

const GROUP_LABEL = { fullstack: "Full-stack", devops: "DevOps", ai: "AI" };

/* Compare two projects' key numbers side by side. */
function ComparePanel({ open, onClose, leftId, rightId, setLeftId, setRightId }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const left = PROJECTS.find((p) => p.id === leftId) || PROJECTS[0];
  const right = PROJECTS.find((p) => p.id === rightId) || PROJECTS[1];

  const selectCls =
    "w-full rounded-lg border border-[#64789c]/60 bg-black/60 px-3 py-2.5 text-sm text-[#eef4ff] outline-none transition-colors focus:border-[#6ca6ff] focus-visible:ring-2 focus-visible:ring-[#6ca6ff]";
  const labelCls =
    "mb-2 block font-mono text-[10px] uppercase tracking-[0.22em] text-[#a6b6d4]";

  const Column = ({ project, side }) => (
    <div className="rounded-xl border border-[#64789c]/30 bg-black/40 p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6ca6ff]">
        {side} · {GROUP_LABEL[project.group]}
      </p>
      <h3 className="mt-1.5 text-lg font-bold text-white">{project.title}</h3>
      <p className="mt-1 font-mono text-[11px] text-[#a6b6d4]">{project.tagline}</p>
      <dl className="mt-4 space-y-2.5">
        {project.metrics.map((metric) => (
          <div
            key={metric.label}
            className="flex items-baseline justify-between gap-3 border-b border-[#64789c]/20 pb-2"
          >
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a6b6d4]">
              {metric.label}
            </dt>
            <dd className="font-mono text-[15px] font-bold text-[#8fbeff]">
              {metric.value}
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3">
          <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#a6b6d4]">
            Technologies
          </dt>
          <dd className="font-mono text-[15px] font-bold text-[#8fbeff]">
            {project.techStack.length}
          </dd>
        </div>
      </dl>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center overflow-y-auto px-4 py-10 sm:items-center">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Compare projects"
        className="relative w-full max-w-4xl rounded-2xl border border-[#8fb2d8]/40 bg-[#080d1a] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.85)] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#6ca6ff]">
              Side by side
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">Compare projects</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close compare view"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#64789c]/60 text-[#a6b6d4] transition-colors duration-200 hover:border-[#6ca6ff]/70 hover:text-[#8fbeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff]"
          >
            <FiX aria-hidden />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="compare-left" className={labelCls}>
              Project A
            </label>
            <select
              id="compare-left"
              value={left.id}
              onChange={(e) => setLeftId(e.target.value)}
              className={selectCls}
            >
              {PROJECTS.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#080d1a]">
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="compare-right" className={labelCls}>
              Project B
            </label>
            <select
              id="compare-right"
              value={right.id}
              onChange={(e) => setRightId(e.target.value)}
              className={selectCls}
            >
              {PROJECTS.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#080d1a]">
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Column project={left} side="A" />
          <Column project={right} side="B" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Text animation helpers — driven by a `show` prop so reveals always  */
/* fire (scroll-checked), never gated behind a possibly-stalled        */
/* IntersectionObserver.                                               */
/* ------------------------------------------------------------------ */

/** Masked word-by-word rise — each word slides up from beneath a clip. */
function WordReveal({ text, className, start = 0, step = 0.08, show }) {
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden pb-[0.16em] -mb-[0.16em] align-bottom"
          aria-hidden
        >
          <motion.span
            className="inline-block"
            initial={{ y: "120%", opacity: 0 }}
            animate={show ? { y: "0%", opacity: 1 } : {}}
            transition={{
              duration: 0.6,
              ease: EASE,
              delay: start + i * step,
            }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}

/** Character-by-character fade — used on the mono category/counter lines. */
function CharReveal({ text, className, start = 0, step = 0.03, show }) {
  return (
    <span className={className} aria-label={text}>
      {text.split("").map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block"
          initial={{ opacity: 0, y: 6 }}
          animate={show ? { opacity: 1, y: 0 } : {}}
          transition={{
            duration: 0.28,
            ease: "easeOut",
            delay: start + i * step,
          }}
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </span>
  );
}

/* Read the chosen filter from the URL hash, e.g. #projects?filter=ai */
function parseFilterFromHash() {
  if (typeof window === "undefined") return "all";
  const match = (window.location.hash || "").match(/[?&]filter=(all|fullstack|devops|ai)/);
  return match ? match[1] : "all";
}

const Portfolio = () => {
  const sectionRef = useRef(null);
  const cardRefs = useRef({});
  const [headerLive, setHeaderLive] = useState(false);
  const [shown, setShown] = useState({});
  const [filter, setFilter] = useState(parseFilterFromHash);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareLeft, setCompareLeft] = useState("vendorbridge");
  const [compareRight, setCompareRight] = useState("auditlens");
  const [autoPlay, setAutoPlay] = useState(true);
  const [pendingOpen, setPendingOpen] = useState(null);
  const hashSynced = useRef(false);
  const reduceMotion = useReducedMotion();

  const visible = useMemo(
    () => (filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.group === filter)),
    [filter]
  );

  // Card hover tilt (2.5 degrees) — desktop pointer only, off for reduced motion.
  const tiltEnabled =
    !reduceMotion &&
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(useTransform(tiltY, [-0.5, 0.5], [2.5, -2.5]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(tiltX, [-0.5, 0.5], [-2.5, 2.5]), {
    stiffness: 220,
    damping: 22,
  });

  // Robust reveal driver: fires as soon as the header / each card scrolls
  // into the viewport. IntersectionObserver plus a scroll fallback, keyed by
  // project id so it still works after the filter changes the card list.
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    const check = () => {
      const vh = window.innerHeight || 1;
      const r = sec.getBoundingClientRect();
      if (r.top > vh * 1.6 || r.bottom < -vh) return;
      if (r.top < vh) setHeaderLive(true);
      setShown((prev) => {
        let changed = false;
        const next = { ...prev };
        visible.forEach((project) => {
          if (next[project.id]) return;
          const el = cardRefs.current[project.id];
          if (!el) return;
          const cr = el.getBoundingClientRect();
          if (cr.top < vh * 1.02 && cr.bottom > 0) {
            next[project.id] = true;
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    };

    let io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) check();
        },
        { threshold: 0.01 }
      );
      io.observe(sec);
    }
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    check();
    return () => {
      if (io) io.disconnect();
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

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

  // If the page opens on a shared #projects?filter=... link, scroll to it.
  useEffect(() => {
    const initial = parseFilterFromHash();
    if (initial === "all") return;
    const t = setTimeout(() => {
      const el = document.getElementById("projects");
      if (el) {
        window.scrollTo({
          top: el.getBoundingClientRect().top + window.scrollY - 84,
          behavior: "auto",
        });
      }
    }, 300);
    return () => clearTimeout(t);
  }, []);

  // Command menu "open project" events.
  useEffect(() => {
    const onOpen = (e) => {
      setFilter("all");
      setPendingOpen(e.detail);
    };
    window.addEventListener("portfolio:open-project", onOpen);
    return () => window.removeEventListener("portfolio:open-project", onOpen);
  }, []);

  const scrollToCard = (target) => {
    const project = visible[target];
    if (!project) return;
    const el = cardRefs.current[project.id];
    if (!el) return;
    // Desktop cards pin at 100 + index * 32; phones keep them in normal flow,
    // so only the fixed navbar clearance is needed there.
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    const offset = isDesktop ? 100 + target * 32 : 84;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  // Index of the card currently at the reading position.
  const getActiveIndex = () => {
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    let current = 0;
    visible.forEach((project, i) => {
      const el = cardRefs.current[project.id];
      if (!el) return;
      const pin = isDesktop ? 100 + i * 32 : 84;
      if (el.getBoundingClientRect().top <= pin + 12) current = i;
    });
    return current;
  };

  // Jump to a project card after the filter has switched back to All.
  useEffect(() => {
    if (!pendingOpen) return;
    const index = visible.findIndex((p) => p.id === pendingOpen);
    if (index < 0) return;
    const t = setTimeout(() => {
      scrollToCard(index);
      setPendingOpen(null);
    }, 80);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingOpen, filter]);

  // Keyboard: J / ↓ and K / ↑ move between project cards while this section
  // fills the middle of the screen (typing in a field or a modal is ignored).
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      const key = e.key;
      const isNext =
        key === "ArrowDown" || (key === "j" || key === "J");
      const isPrev =
        key === "ArrowUp" || (key === "k" || key === "K");
      if (!isNext && !isPrev) return;

      const secEl = sectionRef.current;
      if (!secEl) return;
      const r = secEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (!(r.top <= vh * 0.25 && r.bottom >= vh * 0.75)) return;

      const current = getActiveIndex();
      if (isNext && current < visible.length - 1) {
        e.preventDefault();
        scrollToCard(current + 1);
      } else if (isPrev && current > 0) {
        e.preventDefault();
        scrollToCard(current - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Auto-play: when the mouse rests on desktop, step to the next card after
  // 6 idle seconds. Off on touch, off for reduced motion, stops on the last card.
  useEffect(() => {
    if (reduceMotion || !autoPlay) return;
    if (!window.matchMedia("(min-width: 1024px) and (hover: hover)").matches) return;
    let lastActive = Date.now();
    const bump = () => {
      lastActive = Date.now();
    };
    const events = ["mousemove", "wheel", "touchstart", "keydown", "mousedown", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, bump, { passive: true }));

    const timer = setInterval(() => {
      if (Date.now() - lastActive < 6000) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const secEl = sectionRef.current;
      if (!secEl) return;
      const r = secEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (r.top > vh * 0.3 || r.bottom < vh * 0.6) return;
      const current = getActiveIndex();
      if (current >= visible.length - 1) {
        bump();
        return;
      }
      scrollToCard(current + 1);
    }, 1000);

    return () => {
      clearInterval(timer);
      events.forEach((ev) => window.removeEventListener(ev, bump));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reduceMotion, autoPlay]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative bg-[#050914] pt-16 pb-20 px-4 sm:px-8 md:px-16 selection:bg-[#6ca6ff]/30 selection:text-white"
    >
      {/* Very faint gold grid behind the section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(108,166,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(108,166,255,0.05) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage:
            "radial-gradient(ellipse 85% 70% at 50% 35%, #000 0%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 70% at 50% 35%, #000 0%, transparent 100%)",
        }}
      />

      {/* Section Header — staged reveal with a line that draws itself */}
      <div className="relative z-10 max-w-[1180px] mx-auto mb-10">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={headerLive ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
          className="flex items-center gap-3 mb-3"
        >
          <span className="text-xs font-mono tracking-widest text-[#6ca6ff] uppercase">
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
          className="text-4xl sm:text-6xl font-extrabold tracking-tight uppercase"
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
          className="text-sm sm:text-base text-[#8296ba] mt-3 max-w-2xl leading-relaxed"
        >
          Procurement and asset-management ERPs, self-hosted AWS infrastructure, and evidence-grounded AI agents —
          built for concurrency, evaluation and type safety.
        </motion.p>

        {/* Filter row + compare + auto-play */}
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
              f.id === "all"
                ? PROJECTS.length
                : PROJECTS.filter((p) => p.group === f.id).length;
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
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="rounded-full border border-[#64789c]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#a6b6d4] transition-colors duration-200 hover:border-[#6ca6ff]/70 hover:text-[#8fbeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914]"
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-pressed={autoPlay}
            title="Step to the next project card when the mouse rests (desktop)"
            className="hidden rounded-full border border-[#64789c]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#a6b6d4] transition-colors duration-200 hover:border-[#6ca6ff]/70 hover:text-[#8fbeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914] lg:inline-flex"
          >
            Auto-play: {autoPlay ? "On" : "Off"}
          </button>
          <span
            aria-live="polite"
            className="ml-1 font-mono text-[11px] tracking-[0.14em] text-[#a6b6d4]"
          >
            {visible.length} {visible.length === 1 ? "project" : "projects"}
          </span>
        </motion.div>

        <p className="mt-3 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-[#8296ba] lg:block">
          Tip: press J / K or ↑ / ↓ over this section to move between cards
        </p>
      </div>

      {/* Sticky Stacking Container (sticky only from lg; phones scroll in flow) */}
      <div className="relative z-10 max-w-[1180px] mx-auto flex flex-col gap-8 pb-14">
        {visible.map((project, index) => {
          // Each card pins below the previous one while the stack scrolls
          const stickyTopOffset = 100 + index * 32;
          const show = !!shown[project.id];

          return (
            <div
              key={project.id}
              ref={(el) => {
                cardRefs.current[project.id] = el;
              }}
              className="lg:sticky transition-all duration-300"
              style={{ top: `${stickyTopOffset}px`, zIndex: 10 + index }}
            >
              <motion.div
                initial={{ opacity: 0, y: 46 }}
                animate={show ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, ease: EASE }}
                whileHover={{ y: -8 }}
                style={
                  tiltEnabled
                    ? { rotateX, rotateY, transformPerspective: 1000 }
                    : undefined
                }
                onMouseMove={(e) => {
                  if (!tiltEnabled) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  tiltX.set((e.clientX - r.left) / r.width - 0.5);
                  tiltY.set((e.clientY - r.top) / r.height - 0.5);
                }}
                onMouseLeave={() => {
                  tiltX.set(0);
                  tiltY.set(0);
                }}
                className="group relative w-full bg-[#080d1a]/95 lg:backdrop-blur-xl border border-[#8fb2d8]/40 rounded-2xl p-4 sm:p-5 lg:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-[border-color,box-shadow,background-color] duration-500 hover:border-[#6ca6ff]/70 hover:bg-[#080d1a]/95 hover:shadow-[0_30px_80px_rgba(0,0,0,0.85),0_0_50px_rgba(108,166,255,0.15)]"
              >
                {/* Gold sheen that sweeps across the card on hover */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden>
                  <div className="absolute inset-y-0 -left-[35%] w-[35%] -skew-x-12 bg-gradient-to-r from-transparent via-[#6ca6ff]/[0.12] to-transparent -translate-x-full opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[400%] group-hover:opacity-100" />
                </div>
                {/* 12-Column Grid Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
                  {/* Left Column (7/12): Title, Description, Tech Pills */}
                  <div className="lg:col-span-7 flex flex-col">
                    {/* Category, title, tagline & description — cascade in */}
                    <motion.div
                      initial={{ opacity: 0, y: 34 }}
                      animate={show ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.55, ease: EASE, delay: 0.12 }}
                    >
                      {/* Category Tag — typewriter-style character reveal */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <CharReveal
                          text={project.category}
                          start={0.2}
                          step={0.03}
                          show={show}
                          className="text-[10px] font-mono text-[#6ca6ff] tracking-widest uppercase"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => scrollToCard(index - 1)}
                            disabled={index === 0}
                            aria-label="Previous project"
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#64789c]/50 font-mono text-[11px] text-[#a6b6d4] transition-colors duration-200 hover:border-[#6ca6ff]/70 hover:text-[#e6eeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914] disabled:pointer-events-none disabled:opacity-30"
                          >
                            ←
                          </button>
                          <CharReveal
                            text={`0${index + 1} / 0${visible.length}`}
                            start={0.06}
                            step={0.05}
                            show={show}
                            className="text-[10px] font-mono tabular-nums text-[#a6b6d4]"
                          />
                          <button
                            type="button"
                            onClick={() => scrollToCard(index + 1)}
                            disabled={index === visible.length - 1}
                            aria-label="Next project"
                            className="flex h-6 w-6 items-center justify-center rounded-full border border-[#64789c]/50 font-mono text-[11px] text-[#a6b6d4] transition-colors duration-200 hover:border-[#6ca6ff]/70 hover:text-[#e6eeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914] disabled:pointer-events-none disabled:opacity-30"
                          >
                            →
                          </button>
                        </div>
                      </div>

                      {/* Title — masked word-by-word rise */}
                      <h3 className="text-lg sm:text-2xl font-bold text-white tracking-tight transition-colors duration-200 group-hover:text-[#a6b6d4]">
                        <WordReveal text={project.title} start={0.3} step={0.09} show={show} />
                      </h3>
                      <p className="text-[11px] sm:text-xs font-mono text-[#a6b6d4] mt-1 mb-3">
                        {project.tagline}
                      </p>

                      {/* Problem the project solves — one line for quick reading */}
                      <p className="mb-3 w-full text-xs sm:text-[13px] leading-relaxed text-[#dfe8f8]">
                        <span className="mr-1.5 inline-block rounded border border-[#6ca6ff]/40 px-1 py-0.5 align-middle font-mono text-[9px] uppercase tracking-[0.16em] text-[#6ca6ff]">
                          Problem
                        </span>
                        {project.problem}
                      </p>

                      {/* Highlights — main points only; phones show one + "Show more" */}
                      <Highlights points={project.highlights} />

                      {/* What I would change next */}
                      <div className="mb-5 w-full rounded-lg border border-[#64789c]/30 bg-black/40 p-3">
                        <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.18em] text-[#6ca6ff]">
                          What I would change next
                        </span>
                        <p className="text-[11px] sm:text-xs leading-relaxed text-[#c3d1e8]">
                          {project.nextStep}
                        </p>
                      </div>
                    </motion.div>

                    {/* Tech Stack Ghost Badges — rise after the text block */}
                    <motion.div
                      initial={{ opacity: 0, y: 26 }}
                      animate={show ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.55, ease: EASE, delay: 0.28 }}
                    >
                      <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#c3d1e8] block mb-2.5">
                        Technologies & Frameworks
                      </span>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {project.techStack.map((tech, ti) => (
                          <TechPill key={tech} name={tech} show={show} delay={0.34 + ti * 0.05} />
                        ))}
                      </div>
                    </motion.div>
                  </div>

                  {/* Right Column (5/12): Metrics Panel & CTAs */}
                  <motion.div
                    initial={{ opacity: 0, y: 34 }}
                    animate={show ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.55, ease: EASE, delay: 0.2 }}
                    className="lg:col-span-5 flex flex-col border-t lg:border-t-0 lg:border-l border-[#64789c]/30 pt-5 lg:pt-0 lg:pl-5"
                  >
                    {/* Metrics — value first, label underneath, 2 × 2 */}
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#6ca6ff] block mb-2.5">
                        Key Architecture Highlights
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        {project.metrics.map((metric, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 16 }}
                            animate={show ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.5, ease: EASE, delay: 0.3 + idx * 0.08 }}
                            className="bg-black/60 border border-[#64789c]/30 rounded-lg p-3 transition-colors duration-300 hover:border-[#6ca6ff]/50"
                          >
                            {metric.href ? (
                              <a
                                href={metric.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${metric.value} ${metric.label}. Open the automated checks on GitHub`}
                                className="inline-block font-mono text-[15px] sm:text-[17px] font-bold leading-[1.1] tracking-tight text-[#8fbeff] underline decoration-[#6ca6ff]/40 underline-offset-4 transition-colors duration-200 hover:decoration-[#8fbeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] rounded-sm"
                              >
                                {metric.value}
                                <span aria-hidden className="ml-0.5 align-middle text-[10px]">
                                  ↗
                                </span>
                              </a>
                            ) : (
                              <div className="font-mono text-[15px] sm:text-[17px] font-bold leading-[1.1] tracking-tight text-[#8fbeff]">
                                {metric.value}
                              </div>
                            )}
                            <div className="mt-0.5 font-mono text-[8px] sm:text-[9px] uppercase leading-snug tracking-[0.1em] text-[#a6b6d4]">
                              {metric.label}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Visual — code/flow tabs, drawn architecture, screenshot or data flow */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={show ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.5, ease: EASE, delay: 0.44 }}
                      className="mt-6"
                    >
                      <VisualPanel project={project} />
                    </motion.div>

                    {/* Action Links — last beat of the cascade */}
                    <motion.div
                      initial={{ opacity: 0, y: 22 }}
                      animate={show ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.5, ease: EASE, delay: 0.55 }}
                      className="flex items-center gap-3 mt-6"
                    >
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center py-2 px-3 rounded-md bg-transparent border border-[#6ca6ff]/60 text-[#6ca6ff] text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-wider hover:bg-[#6ca6ff] hover:text-[#080d1a] transition-all duration-300 shadow-[0_0_15px_rgba(108,166,255,0.1)] hover:shadow-[0_0_26px_rgba(108,166,255,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914]"
                        >
                          Source Code ↗
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-center py-2 px-3 rounded-md bg-[#6ca6ff] text-[#080d1a] text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider hover:bg-white transition-all duration-300 shadow-[0_0_18px_rgba(108,166,255,0.25)] hover:shadow-[0_0_30px_rgba(108,166,255,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8fbeff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914]"
                        >
                          Live Preview ➔
                        </a>
                      )}
                    </motion.div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      <ComparePanel
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        leftId={compareLeft}
        rightId={compareRight}
        setLeftId={setCompareLeft}
        setRightId={setCompareRight}
      />
    </section>
  );
};

export default Portfolio;
