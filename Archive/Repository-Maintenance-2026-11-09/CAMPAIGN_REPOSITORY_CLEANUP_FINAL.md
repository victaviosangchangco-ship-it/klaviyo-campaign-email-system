# Campaign Repository Cleanup — Final

Completed: 2026-11-09T02:53:58.850Z (UTC).

## Assessment: PARTIAL

Completed the independently safe cleanup and versioning fix. **Four exact-byte duplicate HTML files were archived externally; the audited HTML set fell from 463 to 459. Two new active drafts appeared afterward, making the final observed repository count **461**.** All retained baseline HTML is byte-identical; the two post-baseline additions were observed and left untouched. The requested one-Draft-per-lineage end state is not certified: 207 blocked files, 251 retained files and explicitly excluded H185 remain. No permanent historical HTML deletion, staging, commit, push, deployment or provider write occurred.

## Counts and retained work

Brand attribution follows the hash-validated original audit, including brand files outside `Brands/`. Counts below include support/automation HTML; “latest Draft” is a local numbered candidate, not proof of approval or historical delivery.

| Brand | Baseline HTML | Baseline retained | Archived | Baseline latest Draft candidates retained | Existing Output retained |
|---|---:|---:|---:|---:|---:|
| RDD | 158 | 158 | 0 | 28 | 11 |
| SS | 168 | 166 | 2 | 23 | 9 |
| SC | 63 | 61 | 2 | 17 | 5 |
| STACK | 13 | 13 | 0 | 8 | 0 |
| SHARED | 61 | 61 | 0 | 0 | 0 |
| **Total** | **463** | **459** | **4** | **76** | **25** |

Two concurrent additions are RDD +1 and SS +1. Final observed counts: **RDD 159, SS 167, SC 61, STACK 13, shared 61; total 461**. These additions are outside the cleanup batch.

All 76 baseline latest numbered candidates remain; this includes a STACK form-design HTML fragment, which is not evaluated as a complete email document. Every existing Output remains unchanged. Components, templates, fixtures, approval registries, assets and unrelated work were not edited. No higher version was treated as historical-send evidence.

## Recovery archive and relocation record

External recovery root: `C:/Users/Win11/AppData/Local/Temp/Klaviyo-Campaign-Recovery/2026-11-09T02-40-42-708Z`

**Storage limitation:** this location is under Windows Temp. Preserve the entire folder and transfer it to administrator-managed durable backup storage before clearing Temp. The task did not have an approved writable durable directory outside the repository. Do not treat Temp as permanent archival storage.

- `repository-recovery.zip`: 1,472 verified entries (all 463 original HTML files plus relevant source, manifests and reports, including the recovery manifest). Each entry was checked by SHA-256 and CRC-32; raw `originals/` copies are also preserved.
- Primary ZIP SHA-256: `a4aa2b7b83dd06fb759b50973a10399b12f75595ef22ec29ca4e48f3aec80eb8`.
- `supplemental-recovery.zip`: seven verified entries protecting the six prior Wave 1 recovery artifacts and their supplemental manifest.
- Supplemental ZIP SHA-256: `46830f5c71ea438394096aa70add7c85a04f9ef2cad5759f2c8cc2720dbde7c9`.
- `recovery-manifest.json` and `supplemental-recovery-manifest.json`: original relative paths, sizes and SHA-256 hashes.
- `relocation-journal.jsonl`: append-only move intents, completions and validation events.
- `rollback-manifest.json`: exact source/archive paths, original and edited script hashes, and guarded recovery instructions.
- `cleanup-inventory.json`: all 463 audited HTML instances, lineage, role, version, hashes, action and individual retention reasons.
- `final-validation.json`: detailed validation, test and security results.

The recovery folder is outside the repository, outside detected Git worktree ancestry, and outside the ImageKit/hosting asset-watch roots. Existing archive files were never overwritten. Each move used an exclusive copy, SHA-256 verification and then removal of the original directory entry, with an independently verified recovery copy already available.

Archive destinations below are relative to `<external recovery root>/archived/` and preserve the complete original relative path and filename.

### H155

- Original: `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v2.backup-20261101-204827.html`
- Archive: `archived/Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v2.backup-20261101-204827.html`
- Original SHA-256 = verified destination SHA-256: `ff035d3608c25ab3f82888d479c6958cfafc6e54869f928bc702d17f09ee7a84`
- Retained identical peer: H156 — `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v2.html`.

### H157

- Original: `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v3.backup-20261101-213500.html`
- Archive: `archived/Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v3.backup-20261101-213500.html`
- Original SHA-256 = verified destination SHA-256: `5bb5ad5ab5932426fe3be2d00d97a5be7bfd749a9018e622754a87d18695a1c8`
- Retained identical peer: H158 — `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v3.html`.

### H284

- Original: `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v4.html`
- Archive: `archived/Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v4.html`
- Original SHA-256 = verified destination SHA-256: `35ba941649390368b4643381da0aaa93ae7a35b85526263d153ebd6bc645d77c`
- Retained identical peer: H285 — `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v5.html`.

### H341

- Original: `Brands/SS/Campaigns/Weekly/Draft/SS-Oct27-Weekly-Teaser-v7.html`
- Archive: `archived/Brands/SS/Campaigns/Weekly/Draft/SS-Oct27-Weekly-Teaser-v7.html`
- Original SHA-256 = verified destination SHA-256: `5a58ae48bc0658ed3d171f83e6b9e76fd7535b54dcee16adf655ca43deddee0f`
- Retained identical peer: H342 — `Brands/SS/Campaigns/Weekly/Draft/SS-Oct27-Weekly-Teaser-v8.html`.

All four original working paths are absent; all four external archive files exist and match. Exact duplicate groups in the repository decreased from **40 to 36**. These were four duplicate file instances; no unique HTML content was discarded.

The six non-HTML files from `Reports/Recovery/Campaign-Wave1-20261109/` (four `.recovery` byte copies, its manifest and its journal) were also backed up and relocated under the same external `archived/` relative paths. Empty former recovery directories were removed non-recursively. The earlier reports remain immutable historical records; the new journal/rollback manifest resolves their old recovery paths. No second historical archive copy was added inside the active repository.

## Files intentionally untouched and exceptions

- **H185:** original path and SHA-256 unchanged. Its unique SC W29 v1 content remains under the explicit owner exclusion.
- **207 BLOCKED:** no blanket reclassification or movement. Examples: RDD-2026-35 identifier/topic/date conflict; RDD-2026-41 and SS-2026-36 planner/API closure conflicts; other entries have uncertain identity, closure, provenance or dependencies.
- **251 RETAIN:** active or unfinished work, outputs, shared/dependency files and protected historical candidates remain. Full per-file reasons are in the external inventory and the accepted eligibility report.
- No campaign identities were merged merely because content matched. No historical delivered HTML is certified by this cleanup.
- Fresh consumer scanning found no executable/configuration reference requiring the four archived source paths. The only matching manifest was the documentary prior-recovery manifest, now itself preserved externally. The moved HTML has no relocation-sensitive relative `src`/`href` assets.
- All seven approval registry entries were checked. Five targets exist; two were already absent from the verified baseline and remain unresolved:
  - `Brands/RDD/Campaigns/Weekly/Output/RDD-2026-56.html`
  - `Brands/SC/Campaigns/Product Launch/Output/SC-2026-LAUNCH-everyday-mobility-accessories.html`

Those pre-existing approval gaps were not repaired by guessing or changing registries. Broader closure reconciliation and public-publication review remain outside the safe completed set.

## Versioning fix and offline validation

Changed `platform/export/exporter.js` and `platform/workflow/pipeline.js`; added `platform/export/draft-versions.js` and `platform/tests/draft-versions.test.js`. Two `.draft-versions.json` indexes were seeded in the affected SC Black-Friday and SS Weekly Draft folders.

- High-water marks are persistent and scoped by Draft directory (brand/cadence) plus campaign ID; legacy version names and dated backups are recognized.
- Read-only previews and exporter reservations share the resolver. The pipeline passes its previewed version into export; stale previews fail before writing a draft.
- Exclusive writer locking, index validation, integer bounds and exclusive `wx` HTML creation prevent version reuse and overwrite races. Interrupted reservations leave harmless gaps.
- Current next versions remain SC W45 **6**, SS-2026-39 **7**, SS October 27 Teaser **31** after archival.
- **115 offline assertion callbacks passed:** 17 new version/collision tests, four existing exporter lifecycle tests and 94 approved-output, no-send, rendering and QA tests. Tests covered fully archived history, brand/cadence separation, stale previews and a collision arriving after reservation.
- Existing tests were executed in-process with a registration-only `node:test` adapter; the embedded native Node test-runner attempt timed out/reset its kernel. This is not a successful native `npm test` run. No live generation/sync was used. Unreviewed suites with possible service/process effects were not run.
- Source changes were backed up before editing. Retained HTML and provider configuration were not modified. No cleanup-related assertion failed; no rollback was required.

## Credential exposure audit — local and read-only

Configuration was inspected through the project credential-status utility; values were loaded only through its secret wrappers for internal comparisons. No credential values, prefixes or credential hashes are reported. No authentication call, transmission, rotation or revocation occurred.

| Scope | Result |
|---|---|
| Current non-environment repository files | No exact configured-credential matches found |
| Current index/staged blobs | No exact configured-credential matches found |
| Locally reachable history | 67 commits, 1029 unique blobs, 21 ref roots; no exact configured-credential matches in scanned blobs |
| Real credential environment paths in current index | None; five tracked `.env.example` paths remain |
| Confirmed live secret exposure | None established by this scan |
| Credential-shaped literals | Potential exposure only; manual context review required |
| Unverified risk | Revoked/unknown keys, protected env examples, reflog-only/dangling objects, unfetched remote refs and LFS/external content |

Potential credential-shaped material appears at these current paths:
- `Black-Friday-2026/Reports/BF2026-Phase-2B-Step-10-Results.md` — outside current index; review credential-shaped examples/report content before publication.
- `Brands/RDD/Campaigns/Automation/Draft/Form-Designs/RDD-UK3NkL-v6-offline-selftest.js` — outside current index; synthetic/self-test context, not established live exposure.
- `Brands/RDD/Campaigns/Automation/Draft/Form-Designs/RDD-UK3NkL-v6.1-offline-selftest.js` — outside current index; synthetic/self-test context, not established live exposure.
- `platform/integrations/klaviyo/README.md` — tracked; review credential-shaped examples/report content before publication.
- `platform/tests/credential-status.test.js` — outside current index; synthetic/self-test context, not established live exposure.
- `platform/tests/klaviyo-client.test.js` — tracked; synthetic/self-test context, not established live exposure.
- `platform/tests/klaviyo-safety.test.js` — tracked; synthetic/self-test context, not established live exposure.

Tracked history also contains credential-shaped test/documentation literals in the Klaviyo README, client tests and safety tests. The previously noted STACK configuration example remains a publication-review concern. Shapes alone do not establish an authentic credential. If the authorized administrator confirms any example/report contains an actual historical credential, rotate/revoke it through that administrator and review historical publication/remediation; this task does not rewrite history.

Ignore rules cover real `.env` paths and logs but do not remove already committed history. Some scratch/report files are outside the index and may be eligible for future staging; no `git add .` or public push is safe without exact-scope review. This scan is evidence, not a secrets-free certification.

## GitHub readiness and final integrity

**NOT READY FOR PUBLIC COMMIT/PUSH.** Native Git process creation remains unavailable (Windows access denied in prior attempts); existing staged/unrelated changes, approval gaps, potential credential-shaped content and unresolved archival decisions remain. Current read-only index parsing found 986 entries; HEAD remains `f8d22bb208a44e8122a3ec29651e2c54d3ef0deb`, and the index matches the accepted pre-cleanup SHA-256. The captured Git-metadata file names and bytes were unchanged during the validated mutation window. This does not establish a clean native working tree.

All 459 retained baseline HTML hashes, all retained duplicate peers, all 25 existing Output files, the affected next-version values and the backed-up existing file hashes passed validation. Only the two declared scripts differ from their backup among retained backed-up files; no unrelated change was overwritten. Five new repository files are the version module, its tests, two indexes and this report; detailed evidence is stored externally. No other source/configuration edit is intended.

No API requests to Klaviyo, BigCommerce, Lark or GitHub were made during this final cleanup task. No external write, asset upload, website modification, campaign creation/scheduling/sending, stage, commit or push occurred. This confirms agent actions; it is not a global assertion that no other actor changed a remote account.

## Concurrent work detected at final verification

After the 459-file baseline validation, these two new active Drafts appeared, both modified at approximately 2026-11-09T02:54:22Z:

- `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-46-draft-v10.html` — SHA-256 `0a775dd82b18d0d0f99bf285453add02ba77b83f6cabf0ece8e3c43d39d86343`.
- `Brands/SS/Campaigns/Weekly/Draft/SS-2026-W46-draft-v7.html` — SHA-256 `3bf2720e2043073f533d5c8d64eedf91aaa334a0e513f4afc9ff587c99edc911`.

Their creator was not verified. No cleanup routine targeted these paths. Both remain untouched; verified observational copies and `concurrent-work-observation.json` are preserved externally. The final count is 463 baseline − 4 archived + 2 additions = **461**. Any rollback must preserve these additions and must not overwrite later edits. No additional cleanup was attempted after this observation.

## Rollback

Use the external `rollback-manifest.json` and journal; do not use destructive Git commands.

1. Freeze generators/watchers. Verify the external archive and recovery-copy hashes.
2. For each relocation in reverse order, require the original path to be absent. Copy back using exclusive creation, verify SHA-256, and retain external archive/recovery copies. If the original is occupied, stop without overwriting.
3. Restore either changed script only when its current hash equals the recorded cleanup hash; otherwise stop to preserve later user work. Its exact prior version is in `originals/` and the verified primary ZIP.
4. If reverting versioning entirely, first restore the archived Draft paths, then remove only hash-matching newly created indexes/module/tests with no later dependents. Keeping the versioning fix while restoring HTML is also supported.
5. Record recovery actions separately. No rollback command, commit or push was executed.

The safe archival batch is complete. Further changes stopped when post-baseline active work appeared. The retained ambiguous files, concurrent work and durable-storage transfer remain documented limitations; no additional unverified cleanup was performed.
