# Search and measurement continuity

## Existing evidence

The saved GSC export covers 101 pages, 1,030 clicks and 25,121 impressions, July 13, 2025 through November 22, 2026. The OpenSEO connection did not provide a new pull. The data is a historical baseline, not a new launch-day or 90-day report. `seo/gsc-page-query-top200.json` is a sampled joined query/page dataset; absent rows do not mean zero traffic.

All 101 GSC-observed pages have reviewed dispositions. Prioritize these four landing pages, representing 98.5% of recorded clicks:

| Old path | Clicks | Impressions | Final path |
| --- | ---: | ---: | --- |
| `/` | 928 | 6,657 | `/` |
| `/facetune-portraits/facetune-portraits-gretchen-1` | 60 | 2,399 | `/facetune-portraits/` |
| `/about` | 21 | 3,342 | `/about/` |
| `/facetune-portraits/universal-beauty` | 6 | 2,231 | `/facetune-portraits/universal-beauty/` |

The old broad Facetune path maps to the broad series hub because its queries cover the practice generally. Do not collapse it into the narrower Universal Beauty page or redirect unrelated writing to the homepage. Keep the 10 intentionally retired account/template/unavailable paths as real errors. The detailed CSV retains each decision and GSC evidence.

## Before launch

If access is available, export a fresh performance baseline by page and query for the latest complete 28 and 90 days, plus the comparable prior periods; retain raw dates and totals. Read existing indexing, links, manual actions and sitemap state. The current domain/property remains the same. No fresh GSC data is claimed in this package.

The original homepage HTML verification tag is carried into the launch build. Existing DNS verification must also remain untouched. No GA4/GTM measurement ID was confirmed in the current live HTML; find the intended property/stream in the actual account before configuring tracking. Do not invent an ID or claim conversion continuity without checking it. GSC ownership, traffic reporting and GA4 are separate checks.

## At launch

Verify the four priority pages anonymously on the real domain, the old Facetune 301, both hostname variants, HTTPS, canonicals, page titles, robots.txt and the sitemap. Ensure there is no account sign-in wall or noindex response header. `site/sitemap.xml` contains 147 canonical pages. Submit:

https://www.gretchenandrew.com/sitemap.xml

Use the existing verified GSC property and inspect/request indexing for priority landing pages where appropriate. Do not use Change of Address solely for this same-domain hosting/path migration. Permanent redirects should remain at least a year and preferably longer while old links are used. Search rankings can fluctuate during recrawling; there is no ranking guarantee.

## Forms and dependencies

The Studio invitations form uses HubSpot portal **24461645**, form **0c5c4695-6aeb-4df5-96aa-5db87878dffc**, and the existing marketing subscription. These public integration IDs are in the site. Add/confirm the production hostname in the same HubSpot account's allowed domains as needed, preserve consent wording and subscription choices, and verify one controlled submission in HubSpot using a test address approved by Gretchen. Do not create a new mailing audience or send an unrequested campaign. Do not cancel old services solely because the new page renders.

The site embeds external media and links to publisher pages; domain migration does not make third-party players or posts permanent. Check their observed playback during acceptance, and report any third-party limitation separately.

## After launch

Check immediately, then daily for the first week and weekly through the first month: redirect/server errors, robots/access, sitemap fetch and exclusions, Google-selected canonicals, old/new page clicks/impressions, and signup completion. Compare equal date windows and separate brand searches from Facetune/Universal Beauty/practice queries. Where old pages consolidate, compare their combined traffic with the receiving page; do not count both sides as separate gains. Keep timestamped results. No monitoring automation has been created by this handoff.

Reference: https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes
