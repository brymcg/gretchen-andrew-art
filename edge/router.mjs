// Request routing for gretchenandrew.com. Pure logic: the redirect list is
// passed in as text so the same code runs in the Worker and in the tests.

export const CANONICAL_ORIGIN = 'https://www.gretchenandrew.com';
const CANONICAL_HOST = new URL(CANONICAL_ORIGIN).host;
const LIVE_HOSTS = new Set([CANONICAL_HOST, CANONICAL_HOST.replace(/^www\./, '')]);

// Compare paths in one spelling, however the browser encoded them.
function pathKey(path) {
  try { return encodeURI(decodeURI(path)); } catch { return path; }
}

// public/_redirects: one "/old-path /new-path-or-url 301" rule per line.
export function parseRedirects(text) {
  const rules = new Map();
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const [from, to, code] = line.split(/\s+/);
    if (!from || !to) continue;
    rules.set(pathKey(from), { to, status: Number(code) || 301 });
  }
  return rules;
}

function withHeaders(response, request, extra) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  for (const [name, value] of Object.entries(extra)) headers.set(name, value);
  return new Response(request.method === 'HEAD' ? null : response.body, {
    status: response.status, statusText: response.statusText, headers,
  });
}

// Cloudflare's asset store answers a Range request with the whole file and
// no length. Browsers (Safari above all) need a real partial response to
// play video, so read the file and return the requested bytes.
async function partial(asset, rangeHeader) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!asset.body || !match || (match[1] === '' && match[2] === '')) return asset;

  const bytes = await asset.arrayBuffer();
  const size = bytes.byteLength;
  const start = match[1] === '' ? Math.max(0, size - Number(match[2])) : Number(match[1]);
  const end = match[1] === '' || match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  const headers = new Headers(asset.headers);
  headers.delete('Content-Length');
  if (start > end || start >= size) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}

export function createRouter(redirectsText) {
  const rules = parseRedirects(redirectsText);

  return async function route(request, env) {
    const url = new URL(request.url);
    // The real domain gets the public rules. Any other hostname (workers.dev,
    // localhost) is a preview: it stays on its own address, out of search.
    const production = LIVE_HOSTS.has(url.host);
    const base = production ? CANONICAL_ORIGIN : url.origin;
    const extra = production ? {} : { 'X-Robots-Tag': 'noindex, nofollow' };
    const offCanonical = production && (url.protocol !== 'https:' || url.host !== CANONICAL_HOST);

    const moved = (target, status = 301) => {
      const destination = new URL(target, base);
      if (!destination.search) destination.search = url.search;
      return withHeaders(new Response(null, { status, headers: { Location: destination.href } }), request, extra);
    };

    // 1. Old Wix URLs. A rule wins even where a page exists at that path.
    const rule = rules.get(pathKey(url.pathname));
    if (rule) return moved(rule.to, rule.status);

    if (!production && url.pathname === '/robots.txt') {
      return withHeaders(new Response('User-agent: *\nDisallow: /\n', {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      }), request, extra);
    }

    // 2. The page or file itself.
    const asset = await env.ASSETS.fetch(new Request(new URL(url.pathname + url.search, base), request));

    // Cloudflare answers /about with a temporary redirect to /about/. Make it
    // permanent, and land on the canonical host in the same hop.
    const location = asset.headers.get('Location');
    if (asset.status >= 300 && asset.status < 400 && location) {
      return moved(new URL(location, base).pathname);
    }

    // 3. Apex or plain-http request for something that exists as asked.
    if (offCanonical) return moved(url.pathname);

    if (asset.status >= 400) extra['X-Robots-Tag'] = 'noindex, nofollow';
    if (asset.status === 200) {
      extra['Accept-Ranges'] = 'bytes';
      const range = request.headers.get('Range');
      if (range && request.method === 'GET') return withHeaders(await partial(asset, range), request, extra);
    }
    return withHeaders(asset, request, extra);
  };
}
