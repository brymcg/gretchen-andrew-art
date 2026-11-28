// What the live site must do, built from Gretchen's reviewed launch files:
// the sitemap, the redirect list the site ships with, and the 2,436-row
// Cloudflare redirect spec in handoff/redirects/.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const ORIGIN = 'https://www.gretchenandrew.com';
const read = (path) => readFileSync(ROOT + path, 'utf8');

export function sitemapPaths() {
  return [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

export function localRedirects() {
  return read('public/_redirects').split('\n')
    .map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/)).map(([from, to, code]) => ({ from, to, status: Number(code) }));
}

export function bulkRedirects() {
  return JSON.parse(read('handoff/redirects/cloudflare-bulk-redirects.json')).map((item) => item.redirect);
}

export function retiredPaths() {
  const [header, ...rows] = read('handoff/redirects/reviewed-url-map.csv').trim().split('\n');
  const category = header.split(',').indexOf('category');
  return rows.map((row) => row.split(','))
    .filter((cells) => cells[category].startsWith('Retired'))
    .map((cells) => new URL(cells[0]).pathname);
}

const QUERY = 'utm_source=migration_check&utm_campaign=launch';
function withQuery(target) {
  const url = new URL(target);
  if (!url.search) url.search = QUERY;
  return url.href;
}

// Every request the public site is held to. `location` is exact.
export function productionChecks() {
  const checks = [];
  for (const path of sitemapPaths()) checks.push({ kind: 'page', url: ORIGIN + path, status: [200], indexable: true });
  checks.push({ kind: 'robots', url: ORIGIN + '/robots.txt', status: [200] });
  checks.push({ kind: 'missing', url: ORIGIN + '/migration-verification-nonexistent/', status: [404, 410] });
  for (const path of retiredPaths()) checks.push({ kind: 'retired', url: ORIGIN + path, status: [404, 410] });
  for (const rule of bulkRedirects()) {
    const sources = /^https?:\/\//.test(rule.source_url)
      ? [rule.source_url] : ['https://' + rule.source_url, 'http://' + rule.source_url];
    for (const url of sources) checks.push({ kind: 'redirect', url, status: [rule.status_code], location: rule.target_url });
  }
  for (const path of ['/watch', '/facetune-portraits/facetune-portraits-gretchen-1', '/about']) {
    const rule = bulkRedirects().find((r) => r.source_url === 'www.gretchenandrew.com' + path);
    checks.push({ kind: 'query', url: `${ORIGIN}${path}?${QUERY}`, status: [301], location: withQuery(rule.target_url) });
  }
  return checks;
}

// The same site on a preview hostname: no host rules, hidden from search.
export function previewChecks(origin) {
  const checks = [];
  for (const path of sitemapPaths()) checks.push({ kind: 'page', url: origin + path, status: [200], noindexHeader: true });
  checks.push({ kind: 'robots', url: origin + '/robots.txt', status: [200], blocksAll: true });
  checks.push({ kind: 'missing', url: origin + '/migration-verification-nonexistent/', status: [404, 410] });
  for (const rule of localRedirects()) {
    checks.push({ kind: 'redirect', url: origin + rule.from, status: [rule.status], location: new URL(rule.to, origin).href });
  }
  return checks;
}
