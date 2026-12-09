// Writes uploadDate from data/talk-videos.json into each talk page's existing
// VideoObject. Changes nothing else on the page; safe to run again.
import { readFileSync, writeFileSync } from 'node:fs';
import { talkVideos, pageFile, videoBlocks, embedsVideo, ISO_WITH_OFFSET } from './video-dates.mjs';

let changed = 0;
for (const entry of talkVideos()) {
  if (!ISO_WITH_OFFSET.test(entry.uploadDate)) throw new Error(`${entry.path}: uploadDate is not ISO 8601 with offset`);
  const file = pageFile(entry.path);
  const html = readFileSync(file, 'utf8');
  const blocks = videoBlocks(html);
  if (blocks.length !== 1) throw new Error(`${entry.path}: expected one VideoObject, found ${blocks.length}`);
  const [block] = blocks;
  if (!embedsVideo(html, entry) || !String(block.data.embedUrl).includes(`/embed/${entry.videoId}`)) {
    throw new Error(`${entry.path}: page does not embed ${entry.videoId}; refusing to date a different video`);
  }
  if (block.data.uploadDate === entry.uploadDate) continue;
  const data = { ...block.data };
  delete data.uploadDate;
  // Keep key order, putting uploadDate right after thumbnailUrl.
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] = v;
    if (k === 'thumbnailUrl') out.uploadDate = entry.uploadDate;
  }
  if (!('uploadDate' in out)) out.uploadDate = entry.uploadDate;
  // Same separators as the existing markup; keep non-ASCII as written.
  const raw = JSON.stringify(out, null, 0).replace(/","/g, '", "').replace(/":"/g, '": "').replace(/":(?=[\[{\d])/g, '": ');
  writeFileSync(file, html.slice(0, block.start) + raw + html.slice(block.start + block.raw.length));
  changed++;
  console.log(`${entry.path}: uploadDate ${entry.uploadDate}`);
}
console.log(`${changed} page(s) updated`);
