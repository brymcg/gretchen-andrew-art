# Gretchen Andrew — website launch handoff for Brian

Prepared November 28, 2026. Goal: replace Wix at **https://www.gretchenandrew.com** with the accepted new site, retain the existing domain, and preserve search traffic with relevant permanent redirects.

**Nothing in this package has changed DNS or made the preview public.** The site is prepared, but launch is not complete.

## What you have

| Location | Contents |
| --- | --- |
| `site/` | Complete, indexable static launch build, including images, video, PDFs, CSS and JavaScript. Deploy this folder, not the entire handoff package. |
| `source/` | Source scripts, content, migration notes, hosting manifest and original private HTML backup. No Git credentials or session tokens. |
| `redirects/` | Reviewed 508-URL inventory; 2,436-row Cloudflare CSV and API JSON; disabled rule template. |
| `dns/` | Separate pre-launch validation records, cutover web records, public DNS snapshot and custom-hostname registration details. |
| `seo/` | Saved GSC exports and page priorities. The latest export ends November 22, 2026; no fresh account pull was obtained. |
| `reports/` | Local validation and the real November 27 hosted HTTP results. |
| `tools/` | Checksum verification, source-workspace assembly and post-launch HTTP tests. Python 3 is sufficient for these portable tools. |
| `docs/` | Ordered launch, MCP setup, SEO measurement, rollback and acceptance instructions. |

## Read these first

1. `docs/01_LAUNCH_RUNBOOK.md`
2. `docs/02_CLOUDFLARE_MCP_SETUP.md`
3. `docs/03_SEO_AND_MEASUREMENT.md`
4. `docs/04_ROLLBACK.md`
5. `docs/05_ACCEPTANCE_CHECKLIST.csv`

## The important blocker

The current private Sites host serves all **147 canonical pages**, but it **does not execute the supplied `_redirects` file**: all 12 tested old URLs returned 404 rather than 301. Do not move the domain assuming this file is enough. The prepared fix is the Cloudflare Bulk Redirect layer in your existing account, which must be imported, activated and tested on the real domain.

The inventory has 42 retained URLs, 456 completed replacement mappings and 10 deliberate retirements. The 925 exact legacy path rules expand into 1,850 hostname variants, with another 586 domain/protocol/trailing-slash normalization entries. **The 2,436 import rows are not 2,436 original pages.** The generated map has no detected internal chains or loops.

## Access and coordination

You control Cloudflare. The existing site is hosted in Gretchen's Sites account, project `appgprj_6b04e4a51c3081918bce92c3cc6d9e0f`, currently saved version 18 and owner-private. Cloudflare MCP can manage DNS and redirects; it cannot publish that Sites project or change its visitor access. Coordinate the public build deployment and access switch with Gretchen through the existing Sites workflow, or use her authorized editor arrangement. Do not publish private access tokens to solve this.

Both real hostnames are already registered with Sites but still pending DNS/SSL validation as checked November 28. Refresh them before acting; do not recreate them. Do not repoint the domain until the correct public build, certificate readiness and redirect rules are coordinated.

## Start locally

```sh
python3 tools/verify_package.py
```

After cutover:

```sh
python3 tools/check_live_site.py --mode public
```

The live test intentionally fails if redirects do not return exact 301 destinations or canonical pages are inaccessible/noindex. It writes its evidence to `reports/hosted-public-checks.json`. Keep the original ZIP for comparison.

Source checkpoint: `4885123b743672133651cd00ae38f8127a9f4ee5`. The production `site/` folder removes unreferenced historical build notes (preserved under `source/build-provenance/`) and is a launch transformation of that source, not the exact private `dist/` at that commit. Push the transformed source as a new commit before using a source-SHA-based Sites publication. See the runbook.

`MESSAGE_TO_BRIAN.txt` is a short cover note Gretchen can send with this package. No message has been sent.
