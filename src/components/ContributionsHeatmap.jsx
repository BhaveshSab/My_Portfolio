import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FiGithub } from 'react-icons/fi';

/**
 * ContributionsHeatmap — `05 / CONTRIBUTIONS`
 *
 * Live GitHub contributions calendar (last 365 days) for @BhaveshSab, fed by
 * the server-side endpoint /api/github-contributions (GitHub GraphQL API —
 * the token lives only on the server). Visual language matches the
 * midnight-navy rooftop theme: navy surface, periwinkle→violet cell
 * intensity ramp, mono micro-labels, scroll-triggered entrance.
 */

const LEVEL_COLORS = ['#10192c', '#1a3060', '#2f53a8', '#5478f0', '#6ca6ff'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const GITHUB_URL = 'https://github.com/BhaveshSab';

const CELL = 12; // px
const GAP = 4; // px

const MONTH_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function monthIndexOf(date) {
  const m = MONTH_DATE_RE.exec(date || '');
  return m ? Number(m[2]) - 1 : 0;
}

function formatDay(date) {
  const m = MONTH_DATE_RE.exec(date || '');
  if (!m) return date;
  return `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
}

/** Month labels above the grid — placed where each month begins, skipping
    labels that would collide with their neighbor (< 3 columns apart). */
function computeMonthLabels(weeks) {
  const raw = [];
  let prev = -1;
  weeks.forEach((week, i) => {
    const m = monthIndexOf(week[0]?.date);
    if (m !== prev) {
      prev = m;
      raw.push({ index: i, month: m });
    }
  });
  const labels = [];
  for (const cand of raw) {
    const last = labels[labels.length - 1];
    // Keep the later label when two would sit too close (partial edge months)
    if (last && cand.index - last.index < 3) labels[labels.length - 1] = cand;
    else labels.push(cand);
  }
  // Drop a trailing label that only has <2 columns left to render over
  return labels.filter((l) => l.index <= weeks.length - 2);
}

const WEEKDAY_LABELS = [
  { row: 1, name: 'Mon' },
  { row: 3, name: 'Wed' },
  { row: 5, name: 'Fri' },
];

function HeatmapGrid({ weeks, hovered, onHover, onLeave }) {
  const columnCount = weeks.length;
  return (
    <div className="relative w-fit" onMouseLeave={onLeave}>
      {/* Tooltip — floats above the hovered/focused cell */}
      {hovered && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap rounded-md border border-[rgba(108,166,255,0.2)] bg-[#080d1a] px-3 py-1.5 font-mono text-[11px] text-[#eef4ff] shadow-[0_10px_30px_rgba(5,9,20,0.85)]"
          style={{
            left: hovered.x,
            top: hovered.y - 10,
          }}
        >
          {hovered.count === 0
            ? 'No contributions'
            : `${hovered.count} contribution${hovered.count === 1 ? '' : 's'} on ${formatDay(hovered.date)}`}
        </div>
      )}

      <div className="flex" style={{ gap: GAP }}>
        {/* Weekday gutter — Mon / Wed / Fri aligned with rows 1, 3, 5 */}
        <div
          className="relative shrink-0 font-mono text-[10px] text-[#8296ba]"
          style={{ width: 26 }}
          aria-hidden
        >
          {WEEKDAY_LABELS.map(({ row, name }) => (
            <span
              key={name}
              className="absolute right-0"
              style={{ top: row * (CELL + GAP) + CELL / 2 - 7 }}
            >
              {name}
            </span>
          ))}
        </div>

        {/* The calendar itself — 7 rows × ~52 weekly columns, column-flow */}
        <div
          role="grid"
          aria-label="GitHub contributions heatmap for the last year"
          style={{
            display: 'grid',
            gridTemplateRows: `repeat(7, ${CELL}px)`,
            gridAutoFlow: 'column',
            gridAutoColumns: `${CELL}px`,
            gap: GAP,
          }}
        >
          {weeks.map((week, wi) =>
            week.map((day, di) => (
              <button
                key={day.date}
                type="button"
                role="gridcell"
                aria-label={
                  day.count === 0
                    ? `No contributions on ${formatDay(day.date)}`
                    : `${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatDay(day.date)}`
                }
                className="rounded-[3px] transition-[transform,box-shadow] duration-150 hover:scale-125 focus-visible:scale-125 focus-visible:outline-none"
                style={{
                  backgroundColor: LEVEL_COLORS[day.level] || LEVEL_COLORS[0],
                  boxShadow:
                    day.level === 0
                      ? 'inset 0 0 0 1px rgba(143, 193, 255, 0.08)'
                      : hovered && hovered.date === day.date
                        ? '0 0 10px rgba(108, 166, 255, 0.55)'
                        : 'none',
                }}
                onMouseEnter={() =>
                  onHover({
                    date: day.date,
                    count: day.count,
                    x: 26 + GAP + wi * (CELL + GAP) + CELL / 2,
                    y: di * (CELL + GAP),
                  })
                }
                onFocus={() =>
                  onHover({
                    date: day.date,
                    count: day.count,
                    x: 26 + GAP + wi * (CELL + GAP) + CELL / 2,
                    y: di * (CELL + GAP),
                  })
                }
                onBlur={onLeave}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/** Skeleton — same cell geometry as the real grid so there is zero CLS. */
function SkeletonGrid({ weekCount = 53 }) {
  const cells = Array.from({ length: weekCount * 7 });
  return (
    <div className="flex" style={{ gap: GAP }} aria-hidden>
      <div style={{ width: 26 }} />
      <div
        style={{
          display: 'grid',
          gridTemplateRows: `repeat(7, ${CELL}px)`,
          gridAutoFlow: 'column',
          gridAutoColumns: `${CELL}px`,
          gap: GAP,
        }}
      >
        {cells.map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-[3px] bg-[#10192c]"
            style={{ animationDelay: `${(i % 13) * 90}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function ContributionsHeatmap() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [hovered, setHovered] = useState(null);
  const scrollRef = useRef(null);
  const reduceRef = useRef(false);

  useEffect(() => {
    reduceRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  // On narrow screens, land the viewport on the most recent months (right edge)
  useEffect(() => {
    if (status === 'ready' && scrollRef.current) {
      const el = scrollRef.current;
      if (reduceRef.current) el.scrollLeft = el.scrollWidth;
      else el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    }
  }, [status]);

  const monthLabels = useMemo(
    () => (data ? computeMonthLabels(data.weeks) : []),
    [data]
  );

  const total = data ? data.totalContributions.toLocaleString('en-US') : '—';

  return (
    <section
      id="contributions"
      aria-label="GitHub contributions — live activity for the last year"
      className="relative w-full overflow-hidden bg-transparent py-24 md:py-32"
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
        className="relative z-10 mx-auto max-w-7xl px-6 md:px-12"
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

        {/* Heatmap card — thin periwinkle→violet gradient border over glass navy */}
        <div
          className="mt-10 rounded-2xl p-[1px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(108,166,255,0.35) 0%, rgba(123,109,255,0.18) 100%)',
          }}
        >
          <div className="rounded-[15px] border border-[rgba(143,193,255,0.08)] bg-[rgba(8,13,26,0.72)] p-5 backdrop-blur-md md:p-7">
            {/* Card header — GitHub link, subtle */}
            <div className="mb-5 flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8296ba]">
                github.com/BhaveshSab · last 365 days
              </p>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open GitHub profile"
                className="text-[#8296ba] transition-colors hover:text-[#cfe3ff]"
              >
                <FiGithub size={18} />
              </a>
            </div>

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
            ) : (
              <>
                {/* Month labels */}
                <div className="overflow-x-auto pb-1" ref={scrollRef}>
                  <div className="w-fit min-w-full">
                    {status === 'ready' && (
                      <div
                        className="relative mb-1.5 font-mono text-[10px] text-[#8296ba]"
                        style={{ marginLeft: 26 + GAP, height: 14 }}
                        aria-hidden
                      >
                        {monthLabels.map((l) => (
                          <span
                            key={`${l.month}-${l.index}`}
                            className="absolute"
                            style={{ left: l.index * (CELL + GAP) }}
                          >
                            {MONTHS[l.month]}
                          </span>
                        ))}
                      </div>
                    )}

                    {status === 'ready' ? (
                      <HeatmapGrid
                        weeks={data.weeks}
                        hovered={hovered}
                        onHover={setHovered}
                        onLeave={() => setHovered(null)}
                      />
                    ) : (
                      <SkeletonGrid />
                    )}
                  </div>
                </div>

                {/* Footer bar — stats left, legend right */}
                <div className="mt-6 flex flex-col gap-4 border-t border-[rgba(143,193,255,0.10)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8296ba]">
                    {data ? `${data.activeDays} active days` : '·· active days'}
                    <span className="mx-2 text-[#64789c]">·</span>
                    best day {data ? data.bestDay.count : '··'}
                  </p>
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8296ba]">
                    <span>Less</span>
                    {LEVEL_COLORS.map((c) => (
                      <span
                        key={c}
                        className="h-3 w-3 rounded-[3px]"
                        style={{
                          backgroundColor: c,
                          boxShadow:
                            c === LEVEL_COLORS[0]
                              ? 'inset 0 0 0 1px rgba(143, 193, 255, 0.08)'
                              : 'none',
                        }}
                      />
                    ))}
                    <span>More</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
