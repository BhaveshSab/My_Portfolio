// Vercel Serverless Function: GET /api/github-contributions
//
// Returns the last 365 days of public GitHub contributions for BhaveshSab
// (GitHub GraphQL API) as clean JSON for the contributions heatmap section.
// Deployed automatically by Vercel because it lives at
// api/github-contributions.js — same pattern as api/contact.js.
//
// Configure the token server-side ONLY (Vercel project Settings →
// Environment Variables → GITHUB_TOKEN). It is never exposed to the client.
//
// Caching: Vercel's edge caches the response for one hour, then serves the
// stale copy for up to a day while revalidating in the background — so the
// graph stays synced without hammering GitHub's rate limits.
import { fetchContributions } from './_lib/github-contributions.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ success: false, error: 'Method not allowed.' });
  }

  try {
    const data = await fetchContributions();
    res.setHeader(
      'Cache-Control',
      's-maxage=3600, stale-while-revalidate=86400'
    );
    return res.status(200).json({ success: true, ...data });
  } catch (err) {
    const status = err.status || 500;
    return res.status(status).json({ success: false, error: err.message });
  }
}
