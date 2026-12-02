# Campaign Repository Cleanup — Final Pass

## PARTIAL overall; archival batch PASS

Archived **110 historical HTML files**, reducing active repository HTML from **461 to 351 (23.9%)**. Every archived and retained HTML hash passed. No move failed and no rollback was needed. Required references prevent a complete one-Draft-per-lineage result.

| Brand | Before | Archived | Retained HTML | Latest numbered Draft candidates retained | Outputs retained |
|---|---:|---:|---:|---:|---:|
| RDD | 159 | 36 | 123 | 28 | 11 |
| SS | 167 | 53 | 114 | 23 | 9 |
| SC | 61 | 20 | 41 | 17 | 5 |
| STACK | 13 | 1 | 12 | 8 | 0 |
| SHARED | 61 | 0 | 61 | 0 | 0 |
| **Total** | **461** | **110** | **351** | **76** | **25** |

Counts include branded artifacts outside Brands/. All 76 selected latest numbered candidates and 25 existing Outputs remain. The two new active drafts, RDD-2026-46 v10 and SS-2026-W46 v7, remain byte-identical. A retained STACK form-design fragment is not certified as a complete email. Highest version means a local working candidate, not approval or historical send provenance.

**Archived:** 94 ordinary revisions and 16 backup/recovery exports. Four archived instances match another baseline HTML file exactly, including three exact duplicate backup instances; these counts overlap the 110 total. Distinct revisions qualified through their own lineage and retained successor. Across completed cleanup executions, 114 HTML instances have been externally archived, including the prior four.

## Durable recovery

`C:/Users/Win11/Documents/Klaviyo Campaign Backups/Final-Pass-2026-11-09T03-11-05-556Z`

Located in the user-controlled Documents backup directory, outside the repository, detected Git worktree ancestry, asset watchers and automatically cleaned Temp folders. External writes used explicitly reviewed native execution after the Node tool was denied access. The original Temp recovery was preserved.

- Previous-Recovery/: all **1,499 files** copied and hash-verified, then reverified after archival.
- Before-Final-Pass/: **1,475 verified pre-change files**, including all 461 current HTML files and relevant reports, manifests and source.
- current-recovery-manifest.json: all **2,330** pre-existing non-environment file hashes, sizes and modification times, plus the backed-up path list.
- Archived-HTML/<original relative path>: every relocated HTML file with its original filename and raw bytes.
- final-pass-plan-combined.json: all original paths, lineage/version, successor, reference evidence, actions and hashes.
- final-pass-execution-combined.json and final-pass-journal.jsonl: exact old-to-new paths and operation history.
- final-pass-validation-combined.json and final-pass-rollback-combined.json: verified results and guarded recovery map.
- final-pass-security-combined.json and native Git/test logs: secret-free audit evidence.

Each move required matching source/recovery hashes, an unchanged retained successor, no required original-path consumer, an absent destination and safe path boundaries. Exclusive copies were verified before removing original directory entries and checked afterward. No archive file was overwritten and no historical HTML was permanently deleted.

## Remaining exceptions

The **351 retained files** comprise 76 latest numbered candidates, 158 referenced historical revisions, one relative-link exception and 116 Outputs/support/templates/components/fixtures/distinct variants or unversioned artifacts. The 116 include the 25 Outputs in the table.

- **H185 retained after renewed review:** its v1 path remains specifically referenced in Brands/SC/Campaigns/Weekly/Review/SC-2026-W29-review-notes.md. It was not categorically excluded; the reference requirement remains unresolved.
- **158 historical revisions** remain because source code or historically specific approval/review records require their paths. No reference was redirected to a newer version merely to allow archival.
- **Relative-link exception:** Brands/SS/Campaigns/Weekly/Draft/SS-Oct27-Weekly-Teaser-v5.html.
- The SS-2026-38 pre-v5 Klaviyo backup remains specifically referenced by its review. Separate CorkPinBoards backups, pending-approval variants, flow snapshots, benchmarks, fixtures and legacy naming variants were not merged into other send identities or guessed obsolete.
- Constructed-path readers were traced to their call sites. Required RDD teaser v18/v19/v20 and SS teaser v21/v22/v23/v24/v25/v26 inputs remain where referenced. Incidental calendar/comment mentions were not treated as HTML consumers. HTML-to-HTML references were checked.

Two approval targets were already missing in the verified baseline and remain unresolved:
- `Brands/RDD/Campaigns/Weekly/Output/RDD-2026-56.html`
- `Brands/SC/Campaigns/Product Launch/Output/SC-2026-LAUNCH-everyday-mobility-accessories.html`

No historically delivered HTML was newly certified. Full per-file retention reasons and references are in the combined plan.

## Versioning and offline validation

Updated only the version resolver and its focused tests: platform/export/draft-versions.js and platform/tests/draft-versions.test.js. The pipeline and exporter continue using the same shared resolver and preview reservation check.

- Fractional versions use numeric segment ordering: v6.10 follows v6.2. Automatic generation remains whole-numbered and advances to v7 after v6.x.
- Plain, numbered and dated backup names participate in historical high-water discovery. Fractional history remains represented after archival.
- Existing schema-1 indexes remain compatible. Brand/campaign/cadence isolation, stale-preview rejection, writer locks and exclusive HTML creation remain intact.
- Counters were seeded for **30 affected lineages in 15 Draft directories**. Thirteen indexes are new; the SS Weekly index gained history; the existing SC Black-Friday index retained identical content. Every affected next-version result remained unchanged after archival.

**122/122 native offline tests passed before archival and against the final result**, with zero failures, skips or cancellations. The nine reviewed suites cover version continuity/collisions, Draft-only export, approved Output preservation, no-send protection, rendering and campaign QA. No production generation, synchronization, publishing or service authentication was used. Raw final output: final-combined-offline-tests.tap.

## Local read-only security findings

No configured credential values were found in scanned current files, staged blobs or reachable-history objects. This is a bounded scan, not a guarantee that unknown or revoked credentials were never exposed. No credential values, prefixes or credential hashes are reported.

| Scope | Result |
|---|---|
| Current non-environment files | Zero configured-value matches; seven credential-shaped candidate paths |
| Current index/staging | 986 entries; zero configured-value matches; no real environment file tracked |
| Local reachable history plus index objects | 67 commits and 1,031 unique blobs inspected; zero configured-value matches |
| Real credential environment files | All six confirmed ignored by native git check-ignore; inspected through the governed credential-status utility |
| Historical environment examples | Five tracked example paths remain; protected contents not directly certified |
| Confirmed live exposure | None established |
| Unverified risk | Unknown/revoked keys, protected examples, unreachable/reflog-only objects, unfetched refs, LFS and unrelated external files |

Configured Klaviyo, BigCommerce, Lark and ImageKit material was compared internally through secret wrappers. Shopify token patterns were scanned; no Shopify exposure was established. Unconfigured historical Shopify credentials remain unverified.

Potential findings requiring review before public staging/push:

| Affected path | Status / severity | Remediation |
|---|---|---|
| `Black-Friday-2026/Reports/BF2026-Phase-2B-Step-10-Results.md` | Potential / HIGH; report content | Owner reviews privately; redact unsafe material and rotate through the authorized administrator if authentic |
| `Brands/RDD/Campaigns/Automation/Draft/Form-Designs/RDD-UK3NkL-v6-offline-selftest.js` | Potential / LOW; synthetic test context | Confirm literals are synthetic and retain redaction safeguards |
| `Brands/RDD/Campaigns/Automation/Draft/Form-Designs/RDD-UK3NkL-v6.1-offline-selftest.js` | Potential / LOW; synthetic test context | Confirm literals are synthetic and retain redaction safeguards |
| `platform/integrations/klaviyo/README.md` | Potential / MEDIUM; documentation | Owner reviews privately; redact unsafe material and rotate through the authorized administrator if authentic |
| `platform/tests/credential-status.test.js` | Potential / LOW; synthetic test context | Confirm literals are synthetic and retain redaction safeguards |
| `platform/tests/klaviyo-client.test.js` | Potential / LOW; synthetic test context | Confirm literals are synthetic and retain redaction safeguards |
| `platform/tests/klaviyo-safety.test.js` | Potential / LOW; synthetic test context | Confirm literals are synthetic and retain redaction safeguards |

Related test/documentation shapes also exist in tracked history. The earlier STACK configuration example remains a publication-review concern. Shape matches alone do not establish live credentials. If authentic material is confirmed, the authorized administrator should rotate/revoke the affected credential and assess historical publication. No automatic rotation, revocation or history rewriting occurred. Ignore rules do not remove previously committed secrets; untracked scratch/report files still require public-staging review.

## Integrity and GitHub readiness

- All **110 archived files** match original SHA-256 and size; their working paths are absent.
- All **351 retained HTML files** match pre-cleanup SHA-256. Current Drafts, Outputs and required support inputs remain.
- All **1,499 prior recovery files** remain intact in durable storage.
- All pre-existing non-environment files were compared with the baseline. No unexpected source/configuration content change was found. Expected existing content changes are the resolver, its tests and the SS Weekly index. Thirteen new indexes and this report are declared new repository files.
- Native read-only Git status succeeded. HEAD and the index SHA-256 are unchanged. Both pre-existing staged additions remain. No unrelated work was reset, cleaned, stashed or overwritten.
- No provider API calls/writes, website modifications, sends/scheduling, asset publishing, Git staging, commits, pushes or history rewrites occurred. Other actors’ external account activity was not audited.

**GitHub readiness: NOT READY FOR PUBLIC PUSH.** Existing unrelated changes/staged work, two approval gaps, required-reference exceptions and potential sensitive material need exact-scope owner review. No push is authorized or performed.

## Rollback

Use final-pass-rollback-combined.json and the journal; do not use destructive Git commands.

1. Freeze generators/watchers and verify archive/recovery hashes.
2. Restore relocated files in reverse order only when each original path is absent, using an exclusive copy. Verify restored hashes and retain every durable archive/backup.
3. Restore a modified source/index file only when its current hash equals the recorded cleanup after-hash. If later work changed it, stop without overwriting.
4. Restore historical Draft paths before removing newly created indexes. Remove a new index only if its hash matches the manifest and no later generation depends on it.
5. Preserve all unrelated/new work and journal recovery separately. No rollback was executed.

The independently safe archival work is complete. The archival batch passed; the overall one-Draft-per-lineage goal remains PARTIAL because required references and exceptions were preserved.
