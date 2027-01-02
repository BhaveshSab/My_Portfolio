import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FiGithub } from 'react-icons/fi';
import ContributionSkyline from './ui/contribution-skyline';

/**
 * ContributionsHeatmap — `05 / OPEN SOURCE & CONTRIBUTIONS`
 *
 * Live GitHub contributions for @BhaveshSab (last 365 days), fed by the
 * server-side endpoint /api/github-contributions (GitHub GraphQL API — the
 * token lives only on the server). Rendered with the ContributionSkyline
 * component: the flat heat map folds up into an isometric 3D skyline as it
 * scrolls into view — drag to orbit, scroll to zoom, double-click to reset.
 *
 * Theme: the skyline reads shadcn-style CSS variables; we scope them here to
 * the midnight-navy palette and feed it the site's periwinkle ramp, so the
 * canvas bars, legend, stats and tooltip all blend with the site.
 */

// Every bar the same ice-blue regardless of level — height still carries the
// data; empty (zero-contribution) days keep the component's dark ground tile.
const LEVEL_RAMP = ['#6ca6ff', '#6ca6ff', '#6ca6ff', '#6ca6ff'];
const GITHUB_URL = 'https://github.com/BhaveshSab';

const SKYLINE_THEME_VARS = {
  '--color-background': 'transparent',
  '--color-foreground': '#eef4ff',
  '--color-border': 'rgba(143, 193, 255, 0.16)',
  '--color-muted-foreground': '#8296ba',
  '--color-tab-active': 'rgba(108, 166, 255, 0.14)',
  '--color-tab-border': 'rgba(108, 166, 255, 0.45)',
  '--color-fullscreen-bg': '#070c18',
};

export default function ContributionsHeatmap({ embedded = false }) {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const reduceRef = useRef(false);
  useEffect(() => {
    reduceRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/github-contributions')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
      .then((payload) => {
        if (cancelled) return;
        if (!payload.success || !Array.isArray(payload.weeks) || payload.weeks.length === 0) {
          throw new Error(payload.error || 'Bad payload');
        }
        setData(payload);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Flatten the normalized weeks into the { date, count }[] the skyline wants.
  const days = useMemo(
    () =>
      data
        ? data.weeks.flatMap((week) =>
            week.map((d) => ({ date: d.date, count: d.count }))
          )
        : undefined,
    [data]
  );
  const endDate = useMemo(
    () => (data?.fetchedAt ? data.fetchedAt.slice(0, 10) : undefined),
    [data]
  );

  // "Updated 12m ago" — derived from the server fetch timestamp.
  const updatedLabel = useMemo(() => {
    if (!data?.fetchedAt) return null;
    const t = new Date(data.fetchedAt).getTime();
    if (!Number.isFinite(t)) return null;
    const mins = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.round(hrs / 24)}d ago`;
  }, [data]);

  const total = data ? data.totalContributions.toLocaleString('en-US') : '—';

  return (
    <section
      id="contributions"
      aria-label="GitHub contributions — live activity for the last year"
      className={`relative w-full overflow-hidden bg-transparent ${
        embedded ? '' : 'py-24 md:py-32'
      }`}
    >
      {/* Very soft corner glows echoing the neighboring sections' ambience */}
      <div
        className="pointer-events-none absolute -right-40 top-0 h-[420px] w-[420px] rounded-full opacity-[0.35] blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(123, 109, 255, 0.07) 0%, transparent 70%)',
        }}
      />
      <div
        className="pointer-events-none absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full opacity-[0.35] blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(108, 166, 255, 0.06) 0%, transparent 70%)',
        }}
      />

      <motion.div
        initial={reduceRef.current ? false : { opacity: 0, y: 34 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 ${
          embedded ? 'w-full' : 'mx-auto max-w-7xl px-6 md:px-12'
        }`}
      >
        {/* Header — eyebrow + headline + gradient rule on the left, live pill on the right */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-[#6ca6ff]">
              05 / Open Source &amp; Contributions
            </p>

            <h2 className="mt-4 text-3xl font-black uppercase tracking-tight text-[#eef4ff] sm:text-4xl md:text-[44px] md:leading-[1.05]">
              {total} Contributions in the last year
            </h2>

            <div
              className="mt-5 h-[3px] w-full max-w-[640px] rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, #6ca6ff 0%, #38bdf8 45%, #2dd4bf 72%, rgba(45, 212, 191, 0) 100%)',
              }}
            />
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full border border-[#34d399]/35 bg-[#34d399]/[0.07] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#4ade9f] transition-colors duration-300 hover:border-[#34d399]/60 hover:text-[#86efac]"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34d399] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34d399]" />
              </span>
              Live from @BhaveshSab
            </a>
            {updatedLabel && (
              <span className="font-mono text-[11px] text-[#8296ba]">Updated {updatedLabel}</span>
            )}
          </div>
        </div>

        {/* Skyline card — thin periwinkle gradient border over glass navy */}
        <div
          className="mt-8 rounded-2xl p-[1px] md:mt-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(108,166,255,0.35) 0%, rgba(123,109,255,0.18) 100%)',
          }}
        >
          <div className="rounded-[15px] bg-[rgba(8,13,26,0.72)] p-2 backdrop-blur-md md:p-3">
            {status === 'error' ? (
              /* Clean fallback — never fake numbers */
              <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
                <p className="text-sm text-[#a6b6d4]">
                  Live contribution data is unavailable right now.
                </p>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#8fbeff] hover:text-[#cfe3ff]"
                >
                  <FiGithub size={14} /> View activity on GitHub
                </a>
              </div>
            ) : status === 'loading' ? (
              /* Skeleton — roughly skyline-height so there is zero CLS */
              <div
                className="animate-pulse rounded-xl bg-[#10192c]"
                style={{ height: 340 }}
                aria-hidden
              />
            ) : (
              <div style={SKYLINE_THEME_VARS}>
                <ContributionSkyline
                  data={days}
                  endDate={endDate}
                  palette={LEVEL_RAMP}
                  defaultView="3d"
                  heightScale={1}
                  duration={1400}
                  profileUrl={GITHUB_URL}
                  profileLabel="@bhaveshsab"
                />
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
