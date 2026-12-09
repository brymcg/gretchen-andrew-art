// Shared by apply-video-dates.mjs and validate-site.mjs: reads data/talk-videos.json
// and finds the single VideoObject JSON-LD block on a page.
import { readFileSync } from 'node:fs';
import { ROOT } from './expectations.mjs';

export const ISO_WITH_OFFSET = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/;

export function talkVideos() {
  return JSON.parse(readFileSync(ROOT + 'data/talk-videos.json', 'utf8')).talks;
}

export function pageFile(path) {
  return ROOT + 'public' + path + 'index.html';
}

// Returns every JSON-LD block on the page, with its raw text and parsed value.
export function jsonLdBlocks(html) {
  const blocks = [];
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  for (let m; (m = re.exec(html)); ) {
    blocks.push({ start: m.index + m[0].indexOf('>') + 1, raw: m[1], data: JSON.parse(m[1]) });
  }
  return blocks;
}

export function videoBlocks(html) {
  return jsonLdBlocks(html).filter((b) => b.data && b.data['@type'] === 'VideoObject');
}

export function embedsVideo(html, entry) {
  return html.includes(`youtube-nocookie.com/embed/${entry.videoId}`);
}
