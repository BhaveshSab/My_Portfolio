// Shared GitHub contributions logic — used by BOTH:
//   api/github-contributions.js  (Vercel serverless function, production)
//   server/index.js              (local Express dev server, `npm run server`)
//
// Queries GitHub's official GraphQL API for the rolling last 365 days of
// public contributions for user "BhaveshSab". The GITHUB_TOKEN lives ONLY in
// server-side environment variables (Vercel project env / server .env) — it
// is never bundled into client assets and never sent to the browser.

const GITHUB_LOGIN = 'BhaveshSab';
const GITHUB_GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';

// GitHub's GraphQL enum for contribution levels, mapped to the 0–4 integers
// the heatmap palette uses (NONE → 0 … FOURTH_QUARTILE → 4).
const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

function isoDay(offsetDays = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - offsetDays);
  return d.toISOString().slice(0, 10);
}

function buildQuery(from, to) {
  return `query {
    user(login: "${GITHUB_LOGIN}") {
      contributionsCollection(from: "${from}T00:00:00Z", to: "${to}T23:59:59Z") {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
              contributionLevel
            }
          }
        }
      }
    }
  }`;
}

/**
 * Fetch + normalize the contribution calendar.
 * @returns {Promise<{totalContributions:number, activeDays:number,
 *   bestDay:{count:number,date:string},
 *   weeks:Array<Array<{date:string,count:number,weekday:number,level:number}>>,
 *   fetchedAt:string}>}
 */
export async function fetchContributions() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    const err = new Error('GITHUB_TOKEN is not configured on the server.');
    err.status = 503;
    throw err;
  }

  const from = isoDay(365);
  const to = isoDay(0);

  let response;
  try {
    response = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'bhaveshsabnani.tech-contributions',
      },
      body: JSON.stringify({ query: buildQuery(from, to) }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    const err = new Error('Could not reach the GitHub GraphQL API.');
    err.status = 502;
    throw err;
  }

  if (!response.ok) {
    // 401/403 usually means an expired/insufficient-scope token or rate limit.
    const err = new Error(`GitHub API responded ${response.status}.`);
    err.status = response.status === 401 || response.status === 403 ? 502 : response.status;
    throw err;
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    const err = new Error(payload.errors[0]?.message || 'GitHub GraphQL error.');
    err.status = 502;
    throw err;
  }

  const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar || !Array.isArray(calendar.weeks)) {
    const err = new Error('Unexpected GitHub API response shape.');
    err.status = 502;
    throw err;
  }

  const weeks = calendar.weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      weekday: day.weekday,
      level: LEVEL_MAP[day.contributionLevel] ?? 0,
    }))
  );

  const allDays = weeks.flat();
  const activeDays = allDays.filter((d) => d.count > 0).length;
  const best = allDays.reduce(
    (acc, d) => (d.count > acc.count ? { count: d.count, date: d.date } : acc),
    { count: 0, date: null }
  );

  return {
    totalContributions: calendar.totalContributions ?? 0,
    activeDays,
    bestDay: best,
    weeks,
    fetchedAt: new Date().toISOString(),
  };
}
