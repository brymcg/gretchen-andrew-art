# Cloudflare MCP setup for Gretchen

Brian: connect the official Cloudflare API MCP server in the MCP-capable client Gretchen intends to use. The endpoint is:

```text
https://mcp.cloudflare.com/mcp
```

`cloudflare-mcp.example.json` contains the generic client configuration. Client-specific registration screens differ; use the same verified endpoint. The official server uses OAuth to authorize the selected account and permissions. It can discover/call DNS, Lists and Rulesets APIs. The documentation-only server or DNS Analytics server is not a substitute for DNS/rule administration.

Scope access to the account hosting gretchenandrew.com and the relevant resources where the authorization flow allows it. Start by identifying the account and zone and exporting the current DNS/rules read-only. For the actual migration, the needed capabilities are DNS editing for this zone, reading relevant zone/TLS/redirect settings, account redirect-list editing and Bulk Redirect rule editing. Cloudflare documents **Account Filter Lists Edit** and **Bulk URL Redirects / Mass URL Redirects Write** for the two account-level objects. These list/rules permissions can have account-wide reach; retain unrelated configuration. Revoke temporary write access after the work if ongoing editing is not intended.

Prefer the normal OAuth connection. If a client requires an API token instead, Brian should create a limited token and store it in that client's secure configuration. **Do not put a token in this package, email, chat text or the website.** No credential is bundled.

Confirm the connection can identify the correct account/zone and read DNS plus account redirect lists/rules. Do not test it by changing production records. Record its successful connection and permitted scope for Gretchen. This package intentionally leaves account_id and zone_id unset until discovered.

Cloudflare MCP does not grant access to Gretchen's private Sites project or to Search Console. Sites publishing/public access and GSC sitemap submission remain separate authenticated steps. A working Cloudflare connection is not proof those are connected.

Official setup reference, checked November 28, 2026:
https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/
