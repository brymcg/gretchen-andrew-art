# Rollback

Use the authoritative DNS/rules backup Brian takes before cutover. The included public DNS snapshot is not sufficient to reconstruct the full zone.

If the new host is unavailable, certificates fail, important pages become inaccessible, or critical redirect tests fail after the coordinated switch:

1. Restore the prior Wix **website** records, including the original www record and each record's proxy state/TTL. The observed apex Wix addresses are documented in the snapshot; the authoritative backup wins.
2. Disable the new migration Bulk Redirect rule. Otherwise old Wix routes can be sent to new-only destinations even after Wix DNS is restored. Preserve unrelated redirect rules and account settings.
3. Confirm the old homepage, key Facetune landing page, forms and email routing still work. Keep all MX/TXT/email records unchanged throughout.
4. If public Sites access/build needs reversal, coordinate the prior saved version/access with Gretchen. Do not change account access as a DNS substitute.
5. Record failure evidence, actions and timestamps; resolve the cause in staging before another cutover. A temporary DNS cache difference is not a reason to repeatedly toggle records.

Keep Wix running through successful launch verification and a sensible recovery window. Keep this original package and the authoritative backup. Do not remove the working redirects after a successful migration merely to tidy the account.
