// Checks public/ before a deploy: Cloudflare's limits, the sitemap, and that
// every redirect lands on something that exists.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { ROOT, sitemapPaths, localRedirects } from './expectations.mjs';
import { talkVideos, pageFile, jsonLdBlocks, videoBlocks, embedsVideo, ISO_WITH_OFFSET } from './video-dates.mjs';

const PUBLIC = ROOT + 'public';
const MAX_FILE_BYTES = 25 * 1024 * 1024; // Workers static assets, per file
const MAX_FILES = 20000;
const MAX_REDIRECT_RULES = 2000;

const problems = [];
const files = readdirSync(PUBLIC, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
if (files.length > MAX_FILES) problems.push(`${files.length} files; Cloudflare allows ${MAX_FILES}`);
for (const entry of files) {
  const path = `${entry.parentPath}/${entry.name}`;
  if (statSync(path).size > MAX_FILE_BYTES) problems.push(`${path.slice(PUBLIC.length)} is over 25 MB`);
}

const servable = (path) => {
  const clean = decodeURIComponent(path);
  if (clean.endsWith('/')) return existsSync(PUBLIC + clean + 'index.html');
  return existsSync(PUBLIC + clean) && statSync(PUBLIC + clean).isFile();
};

for (const required of ['/index.html', '/404.html', '/robots.txt', '/sitemap.xml', '/_redirects']) {
  if (!existsSync(PUBLIC + required)) problems.push(`missing public${required}`);
}
const pages = sitemapPaths();
for (const path of pages) if (!servable(path)) problems.push(`sitemap lists ${path} but there is no page`);

const redirects = localRedirects();
if (redirects.length > MAX_REDIRECT_RULES) problems.push(`${redirects.length} redirect rules; keep under ${MAX_REDIRECT_RULES}`);
for (const rule of redirects) {
  if (![301, 302, 307, 308].includes(rule.status)) problems.push(`redirect ${rule.from} has status ${rule.status}`);
  if (/^https?:\/\//.test(rule.to)) continue;
  const target = new URL(rule.to, 'https://x').pathname;
  if (!servable(target)) problems.push(`redirect ${rule.from} points at ${target}, which does not exist`);
}

// Talk videos: every dated talk's page parses, has exactly one VideoObject for the
// embedded video, and carries the uploadDate from data/talk-videos.json.
for (const entry of talkVideos()) {
  if (!ISO_WITH_OFFSET.test(entry.uploadDate)) problems.push(`${entry.path}: uploadDate in data is not ISO 8601 with offset`);
  let html;
  try { html = readFileSync(pageFile(entry.path), 'utf8'); } catch { problems.push(`${entry.path}: no page`); continue; }
  let blocks;
  try { jsonLdBlocks(html); blocks = videoBlocks(html); } catch (e) { problems.push(`${entry.path}: JSON-LD does not parse (${e.message})`); continue; }
  if (blocks.length !== 1) { problems.push(`${entry.path}: ${blocks.length} VideoObjects, expected 1`); continue; }
  const video = blocks[0].data;
  if (!embedsVideo(html, entry) || !String(video.embedUrl).includes(`/embed/${entry.videoId}`)) problems.push(`${entry.path}: does not embed ${entry.videoId}`);
  if (video.uploadDate !== entry.uploadDate) problems.push(`${entry.path}: uploadDate is ${video.uploadDate}, data says ${entry.uploadDate}; run node scripts/apply-video-dates.mjs`);
}

if (problems.length) {
  console.error(`Site validation FAILED (${problems.length}):`);
  for (const problem of problems.slice(0, 40)) console.error('  - ' + problem);
  process.exit(1);
}
console.log(`Site validation PASS: ${files.length} files, ${pages.length} sitemap pages, ${redirects.length} redirects`);
