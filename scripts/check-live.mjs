// Read-only HTTP check of a deployed site against scripts/expectations.mjs.
//
//   node scripts/check-live.mjs                       the public site (run after cutover)
//   node scripts/check-live.mjs --preview <origin>    a preview, e.g. http://localhost:8787
//
// Redirects are not followed, so a chain cannot hide. Results go to reports/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ROOT, productionChecks, previewChecks } from './expectations.mjs';

const args = process.argv.slice(2);
const previewAt = args.indexOf('--preview');
const preview = previewAt >= 0 ? args[previewAt + 1].replace(/\/$/, '') : null;
const workers = Number(args[args.indexOf('--workers') + 1]) || 6;
const checks = preview ? previewChecks(preview) : productionChecks();

async function probe(check) {
  try {
    const response = await fetch(check.url, { redirect: 'manual', headers: { 'User-Agent': 'gretchen-andrew-art launch check' } });
    const location = response.headers.get('Location');
    const robots = response.headers.get('X-Robots-Tag') || '';
    const body = ['page', 'robots'].includes(check.kind) ? await response.text() : (await response.body?.cancel(), '');
    let ok = check.status.includes(response.status);
    if (check.location) ok &&= location !== null && new URL(location, check.url).href === check.location;
    if (check.indexable) ok &&= !robots.includes('noindex') && !/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(body);
    if (check.noindexHeader) ok &&= robots.includes('noindex');
    if (check.blocksAll) ok &&= body.includes('Disallow: /');
    if (check.kind === 'robots' && !preview) ok &&= !/^Disallow: \/$/m.test(body) && body.includes('/sitemap.xml');
    return { ...check, got: response.status, gotLocation: location, pass: ok };
  } catch (error) {
    return { ...check, error: String(error.cause?.code || error.message), pass: false };
  }
}

const results = [];
let next = 0;
await Promise.all(Array.from({ length: workers }, async () => {
  while (next < checks.length) results.push(await probe(checks[next++]));
}));

const failed = results.filter((result) => !result.pass);
const summary = { checked_at: new Date().toISOString(), target: preview || 'public', requests: results.length, passed: results.length - failed.length, failed: failed.length };
mkdirSync(ROOT + 'reports', { recursive: true });
const file = `reports/live-check-${preview ? 'preview' : 'public'}.json`;
writeFileSync(ROOT + file, JSON.stringify({ ...summary, failures: failed, results }, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
for (const failure of failed.slice(0, 15)) console.log(JSON.stringify(failure));
console.log(`Full results: ${file}`);
process.exit(failed.length ? 1 : 0);
