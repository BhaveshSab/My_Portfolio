import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FiGithub } from 'react-icons/fi';
import ContributionSkyline from './ui/contribution-skyline';

/**
 * ContributionsHeatmap — `05 / CONTRIBUTIONS`
 *
 * Live GitHub contributions for @BhaveshSab (last 365 days), fed by the
 * server-side endpoint /api/github-contributions (GitHub GraphQL API — the
 * token lives only on the server). Rendered with the ContributionSkyline
 * component: the flat heat map folds up into an isometric 3D skyline as it
 * scrolls into view — drag to orbit, hover/arrow-keys to read a day.
 *
 * Theme: the skyline reads shadcn-style CSS variables; we scope them here to
 * the midnight-navy palette and feed it the site's periwinkle→violet ramp,
 * so the canvas bars, legend, stats and tooltip all blend with the site.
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
  // Active 2D/3D toggle icon sits on the light thumb — must stay dark, so it
  // cannot reuse --color-background (transparent here).
  '--color-toggle-active': '#050914',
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

  const total = data ? data.totalContributions.toLocaleString('en-US') : '—';

  const skylineTitle = (
    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8296ba] sm:text-[11px] sm:tracking-[0.25em]">
      Live from{' '}
      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#8fbeff] transition-colors hover:text-[#cfe3ff]"
      >
        @BhaveshSab
      </a>
    </span>
  );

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
        {/* Eyebrow */}
        <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-[#6ca6ff]">
          05 / Contributions
        </p>

        {/* Heading + accent underline */}
        <h2 className="mt-4 text-3xl font-black uppercase tracking-tight text-[#eef4ff] sm:text-4xl md:text-5xl">
          <span className="text-[#6ca6ff]">{total}</span> Contributions in the
          last year
        </h2>
        <div
          className="mt-5 h-1 w-16 rounded-full"
          style={{ background: 'linear-gradient(90deg, #6ca6ff, #7b6dff)' }}
        />

        {/* Skyline card — thin periwinkle→violet gradient border over glass navy */}
        <div
          className="mt-10 rounded-2xl p-[1px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(108,166,255,0.35) 0%, rgba(123,109,255,0.18) 100%)',
          }}
        >
          <div className="rounded-[15px] border border-[rgba(143,193,255,0.08)] bg-[rgba(8,13,26,0.72)] p-4 backdrop-blur-md md:p-6">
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
                  title={skylineTitle}
                  defaultView="3d"
                  heightScale={1}
                  duration={1400}
                />
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
