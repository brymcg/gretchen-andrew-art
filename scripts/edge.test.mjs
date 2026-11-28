// Runs the Worker's routing against every expectation in scripts/expectations.mjs,
// with public/ on disk standing in for Cloudflare's asset store.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRouter } from '../edge/router.mjs';
import { ROOT, productionChecks, previewChecks, localRedirects } from './expectations.mjs';

const PUBLIC = ROOT + 'public';
const isFile = (path) => existsSync(path) && statSync(path).isFile();

// Mirrors html_handling "auto-trailing-slash" and not_found_handling "404-page".
const ASSETS = {
  async fetch(request) {
    const url = new URL(request.url);
    const path = decodeURIComponent(url.pathname);
    const to = (location) => new Response(null, { status: 307, headers: { Location: location + url.search } });
    if (path.endsWith('/index.html')) return to(path.slice(0, -'index.html'.length));
    if (path.endsWith('/')) {
      if (isFile(PUBLIC + path + 'index.html')) return new Response(readFileSync(PUBLIC + path + 'index.html'), { headers: { 'Content-Type': 'text/html' } });
    } else if (isFile(PUBLIC + path)) {
      return new Response('file');
    } else if (isFile(PUBLIC + path + '/index.html')) {
      return to(path + '/');
    }
    return new Response(readFileSync(PUBLIC + '/404.html'), { status: 404, headers: { 'Content-Type': 'text/html' } });
  },
};

const route = createRouter(readFileSync(PUBLIC + '/_redirects', 'utf8'));

async function run(checks, env) {
  const failures = [];
  for (const check of checks) {
    const response = await route(new Request(check.url, { redirect: 'manual' }), { ...env, ASSETS });
    const location = response.headers.get('Location');
    const robots = response.headers.get('X-Robots-Tag') || '';
    let ok = check.status.includes(response.status);
    if (check.location) ok &&= location === check.location;
    if (check.indexable) ok &&= !robots.includes('noindex');
    if (check.noindexHeader) ok &&= robots.includes('noindex');
    if (check.blocksAll) ok &&= (await response.text()).includes('Disallow: /');
    if (!ok) failures.push({ ...check, got: response.status, gotLocation: location });
  }
  return failures;
}

test('production: every page, redirect and error in the launch spec', async () => {
  const checks = productionChecks();
  assert.ok(checks.length > 4000, 'launch spec loaded');
  const failures = await run(checks, { SITE_ENV: 'production' });
  assert.deepEqual(failures.slice(0, 10), [], `${failures.length} of ${checks.length} failed`);
});

test('preview: same pages and redirects on the preview host, hidden from search', async () => {
  const failures = await run(previewChecks('https://preview.example.workers.dev'), { SITE_ENV: 'preview' });
  assert.deepEqual(failures.slice(0, 10), [], `${failures.length} failed`);
});

test('production robots.txt allows crawling and names the sitemap', async () => {
  const response = await route(new Request('https://www.gretchenandrew.com/robots.txt'), { SITE_ENV: 'production', ASSETS: {
    fetch: async () => new Response(readFileSync(PUBLIC + '/robots.txt')),
  } });
  const body = await response.text();
  assert.ok(!/^Disallow: \/$/m.test(body));
  assert.ok(body.includes('https://www.gretchenandrew.com/sitemap.xml'));
});

test('redirects never chain or loop', () => {
  const rules = new Map(localRedirects().map((rule) => [rule.from, rule.to]));
  for (const [from, to] of rules) {
    if (/^https?:\/\//.test(to)) continue;
    const target = new URL(to, 'https://x').pathname;
    assert.ok(!rules.has(target), `${from} redirects to ${target}, which redirects again`);
  }
});
