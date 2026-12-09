# gretchenandrew.com

Gretchen Andrew's website: a finished static site served from Cloudflare, replacing Wix.

**Status: live since 2026-11-29, 15:20 UTC.** Both hostnames are served by the `gretchen-andrew-art` Worker. The Wix DNS records they replaced are saved in `handoff/dns/zone-backup-before-cutover-2026-11-29.txt`.

| Folder | What it is |
| --- | --- |
| `public/` | The site. 156 HTML pages plus images, video, PDFs, CSS and JavaScript. This is Gretchen's accepted build, unchanged. |
| `public/_redirects` | The 925 old Wix URLs and where each now goes. One rule per line: `/old-path /new-path 301`. |
| `edge/` | The Cloudflare Worker that serves `public/` and applies the redirects. |
| `scripts/` | Checks that run before every deploy, and the live-site check. |
| `handoff/` | Gretchen's launch package documents, kept for reference. Her redirect spec in `handoff/redirects/` is what the tests replay. |

## Making a change

1. Edit files under `public/` on a branch. A new page is a new folder with an `index.html`; add it to `public/sitemap.xml`.
2. If a URL goes away, add a line to `public/_redirects` pointing it at its replacement.
3. Run `npm run check`.
4. Open a pull request and merge to `main`. Cloudflare deploys within a couple of minutes.

To look at the site locally:

```bash
npm ci
```

```bash
npm run dev
```

## What the Worker does

- Sends every old Wix URL in `public/_redirects` to its new page with a single 301. A redirect wins even where a page exists at that path.
- On the real domain, sends `gretchenandrew.com` and plain-http requests to `https://www.gretchenandrew.com` in the same hop as any path redirect, so no old URL takes two redirects.
- Makes the no-trailing-slash form of a page (`/about`) a permanent redirect to `/about/`.
- Keeps query strings (`?utm_source=...`) and destination anchors.
- On the preview hostname, marks every response `noindex` and serves a robots.txt that blocks crawling. The real domain serves the site's own robots.txt.
- Returns a real 404 with `public/404.html` for anything else.

This replaces the 2,436-row Cloudflare Bulk Redirect list in the handoff package. That list is not needed and should not be imported. Also not needed: the Sites custom-hostname TXT records and the `custom-domains.chatgpt.site` DNS targets in `handoff/dns/`.

## Checks

`npm run check` runs two things, and a failure stops a deploy:

- `scripts/validate-site.mjs`: Cloudflare's limits (25 MB per file, 20,000 files), every sitemap page exists, every redirect lands on a real page.
- `scripts/edge.test.mjs`: replays all 4,887 requests in the launch spec against the Worker's routing: 147 pages, every row of the reviewed redirect list on both hostnames and both protocols, the 10 retired URLs, and a missing page.

`npm run check:live` makes the same 4,887 requests against the real public site. Run it after cutover. `node scripts/check-live.mjs --preview <url>` checks a preview deployment.

## Deploying

One Worker, `gretchen-andrew-art`, in the Cloudflare account that holds the `gretchenandrew.com` zone. Cloudflare builds and deploys it from this repository on every push to `main` (Workers Builds):

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run check` (a failing check stops the deploy) |
| Deploy command | `npx wrangler deploy` |
| Non-production branch builds | Off |

The Worker decides how to behave from the hostname it is reached on:

- `www.gretchenandrew.com` and `gretchenandrew.com`: the public site.
- Its `workers.dev` address: a preview of the same build, hidden from search. Check it with `node scripts/check-live.mjs --preview https://<workers.dev address>`.

To roll back a bad deploy, pick the previous version under the Worker's Deployments tab, or revert the commit on `main`.

A build that fails does not appear under Deployments. Look under the Worker's Settings → Build → build history, or at the red check on the commit in GitHub. The live site keeps its previous version until a build succeeds.

## How the domain is attached

Both hostnames are Custom Domains on the Worker (`wrangler.jsonc`), so Cloudflare manages their DNS records and certificates. IA's edge Worker (`ia-edge-production`) keeps its route on `www.gretchenandrew.com/*` and runs in front; this Worker is its origin. Do not remove that route.

"Always Use HTTPS" must stay off for the zone, and no Page Rule or Redirect Rule should touch the site: the Worker sends http and apex requests straight to their final address, and a second layer adds a hop that fails `npm run check:live`. Leave every MX and TXT record alone.

**Rollback to Wix:** remove the two Custom Domains from the Worker, then restore the Wix web records: A `gretchenandrew.com` → 185.230.63.186, 185.230.63.171, 185.230.63.107 (DNS only) and CNAME `www` → `cdn1.wixdns.net` (proxied). Keep the Wix plan until the new site has run cleanly for a while.
