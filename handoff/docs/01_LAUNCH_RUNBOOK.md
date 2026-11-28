# Launch runbook

## 1. Inventory and back up the actual account

Connect to Brian's Cloudflare account and select the existing **gretchenandrew.com** zone. Discover and record the account ID and zone ID; they were not available during preparation and are intentionally unset in `package-metadata.json`.

Export the full authoritative DNS zone, each record's proxy state/TTL, relevant SSL/TLS settings, Bulk Redirect lists/rules, Single Redirects, Page Rules, Workers routes and HTTPS settings before changing them. The included public DNS snapshot is evidence, not a complete zone backup. It cannot show every named DKIM record or existing ruleset. Put the full backup somewhere Brian controls.

Keep the current Wix site active. Do not cancel Wix or change nameservers during cutover. Preserve all Google Workspace MX records and every SPF, DKIM, DMARC and other TXT record. Public DNS on November 27 showed the existing Wix apex A records as 185.230.63.171, 185.230.63.107 and 185.230.63.186; restore from the authoritative backup if rollback is needed.

## 2. Validate the already registered hostnames

Both `gretchenandrew.com` and `www.gretchenandrew.com` are registered with the existing Sites project. The latest response is in `dns/custom-domains-2026-11-28.json`; both remain pending validation. Add the four nonempty TXT records in `dns/dns-validation-records.csv` first. The CSV has a descriptive header; it is a checklist, **not a Cloudflare zone-file import**. Add each record through DNS/MCP/API. Do not create the empty/null placeholder from the raw provider response.

Refresh Sites custom-domain status through Gretchen's account, and add any newly returned certificate validation record. Confirm usable certificates before sending visitors to the new origin. Check the Cloudflare proxy/custom-hostname combination is supported and actually works; Bulk Redirects require proxied traffic. Do not switch production to an unvalidated hostname.

The registered web targets are:

| Type | Name | Target |
| --- | --- | --- |
| CNAME | www.gretchenandrew.com | custom-domains.chatgpt.site. |
| A | gretchenandrew.com | 162.159.143.30 |
| A | gretchenandrew.com | 172.66.3.26 |

Refresh the current Sites response before using these targets. Do not copy the temporary internal worker name into DNS. `dns/dns-cutover-records.csv` separates the web records from the safe pre-launch TXT stage.

## 3. Stage the Cloudflare redirects, disabled

Create an account-level Bulk Redirect list named **gretchen_andrew_migration**, kind **redirect**. Import `redirects/cloudflare-bulk-redirects.csv` in the dashboard, or use the equivalent JSON through the Lists API/MCP. The CSV has **no header**. Its columns are source URL, target URL, status code, preserve query string, include subdomains, subpath matching, preserve path suffix.

The expected item count is **2,436**. Complete and check any asynchronous list operation before creating/enabling a rule. If an API batch limit requires smaller batches, split the supplied JSON without changing item content; wait for each operation before the next. Do not overwrite an existing unrelated list.

Create the supplied disabled rule in the account-level `http_request_redirect` phase. Its expression/key use `http.request.full_uri`, and its action references the list. When that phase already has a ruleset, preserve every unrelated rule and its ordering; append/update only this migration rule. Never replace the whole account ruleset with the template. Keep `enabled: false` until the coordinated switch. Check available account quota before import.

Scheme-less sources match HTTP and HTTPS. Source queries are excluded from matching. Query strings are preserved unless the destination has an intentional fixed query; destination anchors are included. No wildcard/subpath matching or unrelated subdomains are enabled. Unknown paths must still produce real errors.

Review existing Single Redirects, Page Rules, Workers and Always Use HTTPS behavior for conflicts. An early blanket hostname/protocol redirect can add a hop before the exact legacy redirect. Arrange the known old URL flow directly to its final **HTTPS www** destination. Recheck query variants, case/encoding and trailing slashes. Do not weaken TLS or unrelated security controls to make this work.

## 4. Publish the exact public site in the existing Sites project

The existing source repository is recorded in `package-metadata.json`. Access is separately controlled; no Git credential is included. The snapshot checkpoint is `4885123b743672133651cd00ae38f8127a9f4ee5`. The currently saved site is version 18. The source checkpoint added migration tools/evidence; it did not move the domain.

The package's `site/` is the prepared public build. Its homepage title is **Gretchen Andrew — Facetune Portraits**, its canonical URLs point at www.gretchenandrew.com, public pages are indexable, and robots.txt allows crawling. Refresh stubs and the 404 document deliberately retain noindex. Images and media are already included; there is no application database required to render this static build.

In Gretchen's account, use the current supported Sites workflow to open the existing project and its latest source. If the live source has advanced since this package, review those changes before overlaying this frozen build. Do not overwrite newer accepted content blindly. Replace the selected checkout's `dist/` with the package's `site/`, keeping `.openai/hosting.json` bound to the existing project and `static.directory` set to `dist`.

Then validate, commit/push the transformed source and package it with the normal Sites source helper. Publish using that **new pushed commit** and matching archive. The old checkpoint SHA describes private HTML and must not be declared as the source SHA of an archive containing transformed public HTML. The deployed archive contains the hosting manifest and `dist/`; do not deploy the full handoff ZIP or source notes.

Coordinate changing visitor access to public in Gretchen's Sites account with this production build. Confirm an anonymous request can load the public pages without ChatGPT sign-in and without an `X-Robots-Tag: noindex` header. Cloudflare access/MCP alone cannot perform this account step. Do not distribute or embed a private bypass bearer token.

For an offline source reconstruction, run:

```sh
python3 tools/assemble_workspace.py --output /new/path/to/workspace
```

That creates a public source workspace with `dist/`. Add `--preview` only to reconstruct the original private HTML/robots version. The assembled folder has no Git history; it is an export, not an authenticated clone or an already pushed source commit. Required Python libraries for legacy source builders are listed in `source/requirements-handoff.txt`; the launch build itself needs no rebuild. Avoid running the broad legacy build orchestration during this cutover, since it can regenerate accepted manual page refinements. Use the supplied frozen build and bounded launch tools.

## 5. Coordinated DNS and redirect activation

Once the correct build is deployed and public access/SSL are ready, replace only the website DNS records using the refreshed registered targets. Remove conflicting Wix web records as part of that replacement. Leave the nameservers and all mail records alone. Proxy both web hostnames so the Bulk Redirect rules execute, and verify origin connectivity/certificates with that configuration.

Enable the prepared migration rule as part of the same cutover. Confirm both custom-domain registrations become active. Preserve a record of the ruleset, list and rule IDs plus the DNS record changes in Brian's change log. Do not declare success from a green DNS indicator alone.

## 6. Prove the live result

Run `python3 tools/check_live_site.py --mode public` from the handoff folder. This performs approximately 4,900 bounded, read-only HTTP requests across both hostname/protocol variants, all imported redirects, all 147 canonical pages, robots.txt, the retired paths and a deliberately nonexistent URL. Redirect following is disabled so a chain cannot be hidden. Six concurrent requests are used by default; use `--workers 2` for a gentler pass.

Require exact 301 status and Location for every expected redirect, 200/indexable canonical pages, and proper 404/410 errors for missing/retired content. A preserved PDF is also checked. Save the output JSON and investigate every failure. If the site returns throttling or a transient certificate/DNS error, resolve that specific issue before repeating affected checks; do not call a failed run a pass.

Manually test the homepage, Facetune hub, Universal Beauty, About/CV, Press, Culture, exhibitions/map, contact and studio flow on desktop/mobile. Check imagery, video playback, PDF downloads, chapter progression, signup/consent and contact links. Check representative `?utm_source=migration_check` redirects and anchored destinations. Preserve the existing HubSpot form; see the SEO/measurement notes.

Complete `docs/05_ACCEPTANCE_CHECKLIST.csv`. Submit the existing-property sitemap in GSC only after the public site passes. Send Gretchen the live URL, timestamp, new Sites version/commit, DNS/rule changes, full test results, sitemap submission result and remaining issues.

## References

- https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/create-api/
- https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/reference/csv-file-format/
- https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/reference/parameters/
