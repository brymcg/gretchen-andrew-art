# gretchenandrew.com

Gretchen Andrew's website: a finished static site served from Cloudflare, replacing Wix.

**Status (2026-11-28): not live.** Nothing has been deployed and no DNS has changed. Wix still serves the domain.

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
4. Open a pull request and merge to `main`. Once the pipeline below is connected, Cloudflare deploys within a couple of minutes.

To look at the site locally:

```bash
npm ci
```

```bash
npm run dev
```

## What the Worker does

- Sends every old Wix URL in `public/_redirects` to its new page with a single 301. A redirect wins even where a page exists at that path.
- In production, sends `gretchenandrew.com` and plain-http requests to `https://www.gretchenandrew.com` in the same hop as any path redirect, so no old URL takes two redirects.
- Makes the no-trailing-slash form of a page (`/about`) a permanent redirect to `/about/`.
- Keeps query strings (`?utm_source=...`) and destination anchors.
- On the preview hostname, marks every response `noindex` and serves a robots.txt that blocks crawling. Production serves the site's own robots.txt.
- Returns a real 404 with `public/404.html` for anything else.

This replaces the 2,436-row Cloudflare Bulk Redirect list in the handoff package. That list is not needed and should not be imported. Also not needed: the Sites custom-hostname TXT records and the `custom-domains.chatgpt.site` DNS targets in `handoff/dns/`.

## Checks

`npm run check` runs two things, and a failure stops a deploy:

- `scripts/validate-site.mjs`: Cloudflare's limits (25 MB per file, 20,000 files), every sitemap page exists, every redirect lands on a real page.
- `scripts/edge.test.mjs`: replays all 4,887 requests in the launch spec against the Worker's routing: 147 pages, every row of the reviewed redirect list on both hostnames and both protocols, the 10 retired URLs, and a missing page.

`npm run check:live` makes the same 4,887 requests against the real public site. Run it after cutover. `node scripts/check-live.mjs --preview <url>` checks a preview deployment.

## Deploying

Two Workers, both in the Cloudflare account that holds the `gretchenandrew.com` zone:

| Worker | Command | Where |
| --- | --- | --- |
| `gretchen-andrew-art-preview` | `npm run deploy:preview` | A `workers.dev` address, hidden from search |
| `gretchen-andrew-art-production` | `npm run deploy:production` | `gretchenandrew.com` and `www.gretchenandrew.com` |

**The first production deploy is the cutover.** It attaches the two routes in `wrangler.jsonc`. Do not run it, or connect the auto-deploy below, until the steps in "Going live" are done.

### Auto-deploy from `main` (Workers Builds)

Cloudflare dashboard → Workers & Pages → `gretchen-andrew-art-production` → Settings → Build → connect this GitHub repository:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run check` |
| Deploy command | `npx wrangler deploy --env production` |
| Non-production branch builds | Off |

Before cutover, the same hookup can be made on `gretchen-andrew-art-preview` with deploy command `npx wrangler deploy --env=""`, so merges update the preview only.

## Going live

1. **Preview.** `npm run deploy:preview`, then `node scripts/check-live.mjs --preview https://<preview address>`. Review on desktop and phone: homepage film, Facetune hub, About/CV, Press, exhibitions map, studio visit, PDF downloads, the signup form. Check video on an iPhone in particular.
2. **Back up the zone.** Export the full DNS zone for `gretchenandrew.com` from Cloudflare and keep it. Note each web record's proxy state.
3. **Clear the way.** In the zone, turn off "Always Use HTTPS" (SSL/TLS → Edge Certificates) and remove any Page Rule or Redirect Rule that touches the site. The Worker does this itself; a second layer adds a hop and fails the live check. Leave every MX and TXT record alone.
4. **Proxy the web records.** Set the apex A records and the `www` record to proxied (orange cloud). They can keep pointing at Wix: once the routes are attached the Worker answers every request and Wix is never reached.
5. **Deploy.** `npm run check && npm run deploy:production`.
6. **Prove it.** `npm run check:live`. Every one of the 4,887 requests must pass. Then repeat the manual review on the real domain.
7. Submit `https://www.gretchenandrew.com/sitemap.xml` in Google Search Console. Complete `handoff/docs/05_ACCEPTANCE_CHECKLIST.csv` and the receipt table in `handoff/docs/06_API_IMPORT_AND_RETURN_NOTES.md` for Gretchen.

**Rollback:** Workers & Pages → `gretchen-andrew-art-production` → Settings → Domains & Routes → delete the two routes, and set the web records back to their backed-up proxy state. Traffic returns to Wix at once. Keep the Wix plan until the new site has run cleanly for a while.

Later, to drop Wix entirely: replace the two routes in `wrangler.jsonc` with Custom Domains, delete the Wix A and CNAME records, then cancel Wix.
