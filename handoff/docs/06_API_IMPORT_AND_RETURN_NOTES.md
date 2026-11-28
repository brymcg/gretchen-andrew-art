# API/MCP import notes and completion receipt

Use the current Cloudflare MCP/API discovery to resolve the endpoint schemas, account ID and zone ID. Do not copy example opaque IDs from documentation.

1. Read/export the current account-level ruleset for phase `http_request_redirect` and list metadata. Reuse the migration list only if it is the intended same list; preserve unrelated lists and rules.
2. Create a redirect list using `redirects/create-list-request.json` at `POST /accounts/{account_id}/rules/lists`. Keep the returned list ID.
3. Add `redirects/api-batches/items-01.json`, `items-02.json`, then `items-03.json` at `POST /accounts/{account_id}/rules/lists/{list_id}/items`. These contain 1,000, 1,000 and 436 items. They are alternatives to dashboard CSV import; do not import both methods into a second list. Follow any stricter current endpoint batch limits.
4. After each asynchronous write, check its returned operation ID at `GET /accounts/{account_id}/rules/lists/bulk_operations/{operation_id}` until completed or failed before continuing. Do not blindly resubmit an operation with an unknown outcome. Confirm the final unique item count is 2,436.
5. Add the single disabled rule from `redirects/cloudflare-rule-template.json` to the existing account-level redirect phase. If no phase entry point exists, create the proper root ruleset. If one exists, preserve all unrelated rules. The template is one rule, not an instruction to replace an existing ruleset.
6. Add DNS validation records first. Only during coordinated launch replace website records and enable the rule, using the actual returned IDs and keeping unrelated account configuration intact.

The endpoint names above are an execution guide, not a preconfigured credential-bearing script. Brian should use his selected account's normal authenticated MCP/API client. Official reference: https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/create-api/

## Please return this to Gretchen

| Item | Brian's result |
| --- | --- |
| Cutover date/time and timezone | |
| Public URL and anonymous access | |
| New Sites saved version and pushed source commit | |
| Both hostname/SSL states | |
| Cloudflare zone, migration list and rule IDs | |
| Authoritative backup location | |
| HTTP test pass/fail counts and saved JSON | |
| Mobile, video, PDF, studio and signup checks | |
| GSC sitemap submission and priority URL inspection | |
| GA4/measurement status | |
| MCP connection/client and confirmed permissions (no secrets) | |
| Remaining issues and rollback availability | |
