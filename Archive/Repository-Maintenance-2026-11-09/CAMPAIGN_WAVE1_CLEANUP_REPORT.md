# Campaign Wave 1 Cleanup Report

Execution window: 2026-11-09T02:29:07.074Z to 2026-11-09T02:33:17.844Z (UTC).

## Outcome

**STOPPED BEFORE FIRST MOVE — 0 of 4 HTML files archived.** The H155 pre-move live-state comparison returned `Campaign/Lark drift`. Per the approved stop rule, H155 and every subsequent file were left in place. No archive destinations were created. All four recoverable backups were created and hash-verified before the failed check. This report does not claim successful cleanup.

## Blocker and diagnosis

The failed check used JSON serialization of a campaigns object populated by concurrent requests. Brand property insertion order can differ, so the whole-object comparison is order-sensitive. Subsequent per-brand campaign comparisons, SS Lark comparisons, and active-template hash checks are unchanged. The failed intermediate snapshot was not retained, so the exact triggering difference cannot be established retrospectively; no actual remote change is evidenced. No move retry was made, honoring the explicit stop-on-failure instruction.

The check was an ad hoc in-memory execution check; no repository script or configuration was edited. A future attempt needs a stable per-brand/canonical live-state comparison with the compared snapshots retained, followed by fresh validation. This report stops the batch; it does not authorize a retry.

## Authorized relocation manifest and actual outcome

Paths are relative to the repository root. Original paths and hashes were parsed from `CAMPAIGN_ARCHIVE_ELIGIBILITY.md`; archive paths below are approved targets, not completed relocations.

### H155

- Original: `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v2.backup-20261101-204827.html`
- Approved archive target: `Brands/SC/Campaigns/Archive/A20261109/H155/SC-BF2026-W45-Product-Discovery-draft-v2.backup-20261101-204827.html`
- Retained peer: H156 — `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v2.html`
- Original manifest SHA-256: `ff035d3608c25ab3f82888d479c6958cfafc6e54869f928bc702d17f09ee7a84`
- Current original SHA-256: `ff035d3608c25ab3f82888d479c6958cfafc6e54869f928bc702d17f09ee7a84`
- Destination SHA-256: **N/A — destination absent; file not moved.**
- Recovery: `Reports/Recovery/Campaign-Wave1-20261109/H155/SC-BF2026-W45-Product-Discovery-draft-v2.backup-20261101-204827.html.recovery`
- Recovery SHA-256: `ff035d3608c25ab3f82888d479c6958cfafc6e54869f928bc702d17f09ee7a84`
- Status: **STOPPED at pre-move comparison**.

### H157

- Original: `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v3.backup-20261101-213500.html`
- Approved archive target: `Brands/SC/Campaigns/Archive/A20261109/H157/SC-BF2026-W45-Product-Discovery-draft-v3.backup-20261101-213500.html`
- Retained peer: H158 — `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v3.html`
- Original manifest SHA-256: `5bb5ad5ab5932426fe3be2d00d97a5be7bfd749a9018e622754a87d18695a1c8`
- Current original SHA-256: `5bb5ad5ab5932426fe3be2d00d97a5be7bfd749a9018e622754a87d18695a1c8`
- Destination SHA-256: **N/A — destination absent; file not moved.**
- Recovery: `Reports/Recovery/Campaign-Wave1-20261109/H157/SC-BF2026-W45-Product-Discovery-draft-v3.backup-20261101-213500.html.recovery`
- Recovery SHA-256: `5bb5ad5ab5932426fe3be2d00d97a5be7bfd749a9018e622754a87d18695a1c8`
- Status: **NOT ATTEMPTED after H155 stop**.

### H284

- Original: `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v4.html`
- Approved archive target: `Brands/SS/Campaigns/Archive/A20261109/H284/SS-2026-39-draft-v4.html`
- Retained peer: H285 — `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v5.html`
- Original manifest SHA-256: `35ba941649390368b4643381da0aaa93ae7a35b85526263d153ebd6bc645d77c`
- Current original SHA-256: `35ba941649390368b4643381da0aaa93ae7a35b85526263d153ebd6bc645d77c`
- Destination SHA-256: **N/A — destination absent; file not moved.**
- Recovery: `Reports/Recovery/Campaign-Wave1-20261109/H284/SS-2026-39-draft-v4.html.recovery`
- Recovery SHA-256: `35ba941649390368b4643381da0aaa93ae7a35b85526263d153ebd6bc645d77c`
- Status: **NOT ATTEMPTED after H155 stop**.

### H341

- Original: `Brands/SS/Campaigns/Weekly/Draft/SS-Oct27-Weekly-Teaser-v7.html`
- Approved archive target: `Brands/SS/Campaigns/Archive/A20261109/H341/SS-Oct27-Weekly-Teaser-v7.html`
- Retained peer: H342 — `Brands/SS/Campaigns/Weekly/Draft/SS-Oct27-Weekly-Teaser-v8.html`
- Original manifest SHA-256: `5a58ae48bc0658ed3d171f83e6b9e76fd7535b54dcee16adf655ca43deddee0f`
- Current original SHA-256: `5a58ae48bc0658ed3d171f83e6b9e76fd7535b54dcee16adf655ca43deddee0f`
- Destination SHA-256: **N/A — destination absent; file not moved.**
- Recovery: `Reports/Recovery/Campaign-Wave1-20261109/H341/SS-Oct27-Weekly-Teaser-v7.html.recovery`
- Recovery SHA-256: `5a58ae48bc0658ed3d171f83e6b9e76fd7535b54dcee16adf655ca43deddee0f`
- Status: **NOT ATTEMPTED after H155 stop**.

## Pre-execution validation

- All 463 original HTML files matched the audit SHA-256 values before execution. The 518 previously reviewed code/configuration files were unchanged; no additional code/configuration consumers were found in the scanned scope.
- Each approved original existed at its approved path; its retained peer had identical bytes. All approved destinations were absent and inside the repository. Existing path components passed the earlier symlink/path-boundary verification; the H155 immediate pre-move check also repeated it.
- Recovery copies were made using exclusive creation, outside the archive mutation paths, and all four hashes were verified. The `.recovery` suffix identifies raw byte copies without adding HTML files to the repository count.
- The planned move method used an exclusive destination hard link, byte verification, then removal of the original directory entry; it would refuse an occupied destination. **This mutation method was never invoked.**
- Klaviyo campaign snapshots at execution start matched the accepted preflight. W45 Discovery remained Sent on 2026-11-03; SS-2026-39 remained Sent on 2026-10-20; SS October 27 Teaser remained Sent on 2026-10-27.
- SS Lark records remained Sent with explicit Klaviyo ID links. No SC Lark calendar is configured. Historical delivered HTML remains unverified; no immutable sent-HTML claim is made.
- H155 repeated source hash, peer bytes, recovery hash, destination absence, path boundaries, dependency baseline, HTML baseline, and Git index/HEAD checks before reaching the failed live comparison. No MOVE_INTENT or MOVE_COMPLETE journal event was written.

## Post-stop validation

| Check | Result |
|---|---|
| Completed moves | **0** |
| Original working paths absent | **No — all four remain present, as required after the stop** |
| Approved archive targets | All four absent |
| HTML files including Archive | **463** |
| Original HTML content and modification times | All 463 unchanged, including H185 |
| Retained peers H156/H158/H285/H342 | Byte-identical to originals; SHA-256 unchanged |
| Recovery copies | Four preserved; hashes and bytes match originals |
| Pre-existing non-environment file hashes | 2324 checked; zero changes |
| Scripts, configurations, manifests and active local source paths | Unchanged; original paths still resolve |
| Numeric draft lineage maxima | SC W45 5; SS-2026-39 6; SS October 27 Teaser 30 — unchanged |
| Actual exporter logic and discovery results | No file list or code change in the working folders, so inputs/results remain unchanged; exporter not executed |
| Git metadata file inventory and content | 1171 files checked before/after; zero changes |
| Klaviyo campaign records | Per-brand before/after comparisons unchanged for accessible records |
| Active Klaviyo template HTML | Both accessible active draft template hashes unchanged |
| SS Lark records | Before/after comparisons unchanged |
| Native Git status | Unavailable; Windows process creation denied |
| Stage / commit / push | None performed |

All external access in this execution used GET/read operations; no Klaviyo or Lark write was issued. Validation covers the queried records, not a global remote-account change log. The legacy STACK email-campaign filter returns no rows; its previously documented current-API canvas/access limitations remain and are not evidence that STACK has no campaign history.

The only added files are the four raw recovery copies, their recovery manifest, the append-only relocation journal, and this report. No existing report was edited. Environment files were not inspected or included in content comparisons. `.git` comparisons verify file names and bytes; they do not substitute for native Git status or establish a clean working tree.

## Recovery and rollback

**No rollback is necessary now:** all four originals remain present with approved hashes; no archive copies exist. Leave the preserved recovery copies and journal in place.

If an original is later lost and recovery is separately authorized:

1. Resolve the original and recovery paths from `recovery-manifest.json`. Confirm both remain inside this repository, their parent path components contain no symlink/reparse redirection, and the original path is absent. If it exists, stop; do not overwrite it.
2. Verify the recovery file SHA-256 equals the approved manifest hash.
3. Copy its raw bytes to the exact original filename using an exclusive, non-overwriting copy operation (for example .NET `File.Copy(source, destination, false)`). Preserve the recovery copy.
4. Verify restored bytes and SHA-256 before using the file. Record the recovery in a separate journal.
5. For any future completed archive, the same exclusive-copy procedure can restore from a hash-verified archive copy while retaining the archive and recovery copies. Do not remove or overwrite either copy.

No rollback command was executed.

## Evidence artifacts

- Recovery manifest: `Reports/Recovery/Campaign-Wave1-20261109/recovery-manifest.json`
- Append-only relocation journal: `Reports/Recovery/Campaign-Wave1-20261109/relocation-journal.jsonl`
- Approved source manifest: `CAMPAIGN_ARCHIVE_ELIGIBILITY.md`

Wave 1 stopped at the first failed check. Wave 2 was not started. No commit or push occurred.
