# Archive Index

Central manifest for this repository's `Archive/` directory. Every relocation below was a
plain filesystem move (`mv`) of previously **untracked** working files — none of this content
had git history to preserve, so no `git mv`/history-rewrite was needed or performed. Nothing
listed here was deleted; everything moved is still present at its new path.

Maintained per CLAUDE.md §17 (Repository Housekeeping, added 2026-12-02). See
`Repository-Maintenance-Report-2026-12-02.md` (in `Reports/`) for the full housekeeping pass
this index was produced by.

---

## 2026-12-02 — Black Friday 2026 post-campaign archive

**Reason:** Black Friday 2026 officially concluded 2026-12-02 (all 6 RDD/SS/SC main + Early
Access coupon codes disabled and storefront-verified — see
`Archive/Black-Friday-2026/Reports/BF2026-Official-Shutdown-2026-12-02.md`). The entire project
was built and run as untracked working files and was never committed to git. This pass
consolidates it into one git-tracked archive location, preserving its existing internal
organization rather than forcing it into a different shape.

| Original path | New path | Category | Brand | Campaign/Project | Reason |
|---|---|---|---|---|---|
| `Black-Friday-2026/` (root hub: `README.md`, `CLAUDE.md`, `Build-Scripts/`, `Coupon-QA/` incl. `backups/` + `scheduler-logs/`, `Master-Calendar/`, `Planning/`, `Playbook/`, `Promotions-Summary-2026-11-23/`, `Reference Design/`, `Reports/` incl. `Screenshots/`, `Visual-Reviews/`, `data/`, `SKU-Lists/`, `Audience-QA/`) | `Archive/Black-Friday-2026/` | Project hub (docs, scripts, QA evidence, reports) | Cross-brand (RDD/SS/SC) | Black Friday 2026 | Campaign concluded; hub was the live coordination workspace, now historical |
| `Brands/RDD/Campaigns/Black-Friday-2026/` (`Assets/`, `Countdown-Python/`, `Draft/` incl. `_backups/`, `Reports/`, `Review/` incl. `Previews/`, `CLAUDE.md`) | `Archive/Black-Friday-2026/RDD/` | Campaign HTML, assets, reports | RDD | Black Friday 2026 | Campaign concluded; folder was never committed |
| `Brands/SS/Campaigns/Black-Friday-2026/` (`Assets/`, `Draft/` incl. `_backups/`, `Reports/`, `Review/`, `CLAUDE.md`) | `Archive/Black-Friday-2026/SS/` | Campaign HTML, assets, reports | SS | Black Friday 2026 | Campaign concluded; folder was never committed |
| `Brands/SC/Campaigns/Black-Friday-2026/` (`Assets/`, `Brief/`, `Draft/` incl. `_backups/`, `Reports/`, `Review/` incl. `Previews/`, `CLAUDE.md`) | `Archive/Black-Friday-2026/SC/` | Campaign HTML, assets, reports | SC | Black Friday 2026 | Campaign concluded; folder was never committed |

**Counts (files, recursive):** RDD 82 (36 HTML drafts incl. `_backups`), SS 60 (30 HTML drafts
incl. `_backups`), SC 69 (26 HTML drafts incl. `_backups`); hub `Reports/` 186 files, `Coupon-QA/`
116 files, `Planning/` 12 files, `Build-Scripts/` 11 scripts. Total archive size ≈131 MB, no
single file over 10 MB.

**Final approved versions vs. historical revisions:** each brand's `Draft/` folder contains the
full iterative history for every BF2026 send wave (Design-Concept → Early-Access →
Nov24-BFWeek → Nov27 → Nov30-Cyber-Monday), including `_backups/` snapshots. Filenames ending
`-KLAVIYO-DRAFT-FINAL`, `-REVISED-CLEAN-FINAL`, or `-FINAL-REVIEW` are the de facto approved
markers for each send date, but there is **no single canonical "final" file per brand** — the
campaign shipped in multiple waves, each with its own approved draft. No attempt was made to
pick one file per brand as "the" final version; the full Draft/ tree was preserved intact so
that distinction stays in the file names themselves rather than being asserted here.

**RESOLVED 2026-12-02 (follow-up pass):** Oct27/Warmup-named files inside the ordinary
`Brands/{RDD,SS,SC}/Campaigns/Weekly/Draft/` and `.../Weekly/Review/` folders (`RDD-2026-44-Oct27-Warmup-v*.html`,
`RDD-Oct27-Weekly-Teaser-v*.html`, `SS-2026-W44-warmup-draft-v1.html`, `SS-Oct27-Warmup-v*.html`,
`SS-Oct27-Weekly-Teaser-v*.html`, `SC-2026-W44-warmup-draft-v1.html`, `SC-Oct27-Product-Education-v1.html`,
`SC-Oct27-Weekly-Product-Education-v3/v9.html`, and their Review/ screenshots+QA docs — 15 RDD files,
18 SS files, SC files per below) were inspected by ACTUAL CONTENT, not filename, against the
archived Playbook's own warm-up design (`Archive/Black-Friday-2026/Playbook/`, "27 Oct – 8 Nov:
Weekly cadence with BF teasers" — RDD: one teaser line, no discount numbers; SS: footer teaser
only; SC: product education, no BF mention). **Zero files contain any BF coupon code
(RDDBF26/SSBF26/SCBF26/RDDEARLY26/SSEARLY26/SCEARLY26) or BF-tied discount number.** Every file is
either an ordinary weekly send with no BF mention, or carries a non-promotional "Black Friday is
coming" teaser exactly matching the Playbook's prescribed design — i.e. these files are **correctly
filed under Weekly cadence already**, not misfiled BF material. **Conclusion: left in place, not
moved — moving them would have been wrong.** SS's later teaser versions (v21–v30) grew a dedicated
banner + heading, slightly richer than the original "footer only" spec but still code-free and
still ordinary weekly content — noted, not reclassified.

**RESOLVED 2026-12-02 (second follow-up, owner-authorized verification):**
`Brands/SC/Campaigns/Weekly/Draft/SC-Oct27-Weekly-Product-Education-v3-TEASER-PENDING-APPROVAL.html`
(+ its 2 Review/ screenshot counterparts) was the only file in this entire set containing an
actual Black Friday mention ("Something bigger is on the way this Black Friday..."), contradicting
SC's own "no BF mention" warm-up rule. **Conclusively confirmed never sent**, via a prior
read-only Klaviyo verification already on file at
`Archive/Black-Friday-2026/Reports/Nov02-08/SC-BF2026-W45-October27-No-Repeat-Audit.md`: "The
live SectorCare campaign sent on 2026-10-27 was read-only verified as campaign
`01M5VE45A9ZTY7GNQT04FZRJJ3`, message `01M5VE45AM3QE2V8QVCHXJ0RS4`, template `YaDJdu`. Its
product structure matches `SC-Oct27-Weekly-Product-Education-v9.html`" — **v9, not v3 and not
this TEASER-PENDING-APPROVAL variant**. This agrees with `Brands/SC/Campaigns/Weekly/Draft/.draft-versions.json`
(canonical version tracked = 9) and with the separate Oct 19 cross-agent reconciliation
(`Archive/Black-Friday-2026/Reports/October-27-Cross-Agent-Reconciliation.md`, section C/E7),
which found SC's Oct 27 send had **no Klaviyo draft, no calendar/Lark entry, and no confirmed
theme at all** as of that date — well before the eventual v9 send. No live Klaviyo API access to
SC's own account was available this session (the connected MCP Klaviyo connector authenticates
as RDD's account, `XAUdQX`, confirmed via `get_account_details`); this verdict rests entirely on
the prior session's own already-recorded read-only Klaviyo check, not a new API call.

Archived to `Archive/SC-Oct27-Rejected-Draft/Brands/SC/Campaigns/Weekly/{Draft,Review}/` (original
relative path preserved under the prefix, same convention as the 2026-11-09 recovery). One
disposable, non-pipeline scratch script (`.scratch/sc-oct27-v3-screenshot.js`) references this
file's old path — not part of any active build/test pipeline, left untouched per the
out-of-scope `.scratch/` classification; it would simply fail harmlessly (file-not-found) if
ever manually re-run.
- `Image kit hosting/{rdd,ss,sc}/bf-teaser*`, `black-friday-2026/` local staging subfolders —
  left in place; these are local pre-upload staging copies of CDN-hosted assets, not campaign
  HTML, and the task's scope excludes touching ImageKit-hosted asset references.

---

## 2026-12-02 — Stale repository audit/cleanup reports (2026-11-09 origin)

**Reason:** Five root-level markdown reports plus one CSV/data artifact-adjacent report were the
output of a prior, **never-committed** repository cleanup attempt dated 2026-11-09. That attempt
(per its own "Final Pass" report) moved ~112 superseded draft HTML files out of the repository
entirely into an external personal `Documents\Klaviyo Campaign Backups\` folder rather than into
this repo's `Archive/` — leaving the working tree showing those files as deleted with no in-repo
archive trail (see flag below). The reports themselves are historical working notes, superseded
by this 2026-12-02 pass, and are retained (not deleted) per policy.

| Original path | New path | Category | Reason |
|---|---|---|---|
| `CAMPAIGN_REPOSITORY_AUDIT.md` | `Archive/Repository-Maintenance-2026-11-09/CAMPAIGN_REPOSITORY_AUDIT.md` | Historical audit report | Superseded by 2026-12-02 pass |
| `CAMPAIGN_ARCHIVE_ELIGIBILITY.md` | `Archive/Repository-Maintenance-2026-11-09/CAMPAIGN_ARCHIVE_ELIGIBILITY.md` | Historical audit report | Superseded |
| `CAMPAIGN_REPOSITORY_CLEANUP_FINAL.md` | `Archive/Repository-Maintenance-2026-11-09/CAMPAIGN_REPOSITORY_CLEANUP_FINAL.md` | Historical cleanup report | Superseded; describes moves to an external (non-repo) backup folder — see flag below |
| `CAMPAIGN_REPOSITORY_CLEANUP_FINAL_PASS.md` | `Archive/Repository-Maintenance-2026-11-09/CAMPAIGN_REPOSITORY_CLEANUP_FINAL_PASS.md` | Historical cleanup report | Superseded; same external-backup concern |
| `CAMPAIGN_WAVE1_CLEANUP_REPORT.md` | `Archive/Repository-Maintenance-2026-11-09/CAMPAIGN_WAVE1_CLEANUP_REPORT.md` | Historical cleanup report | Superseded |
| `CAMPAIGN_GITHUB_READINESS.md` | `Archive/Repository-Maintenance-2026-11-09/CAMPAIGN_GITHUB_READINESS.md` | Historical readiness report | Superseded; explicitly says repo was NOT ready for GitHub at that time |

**RESOLVED 2026-12-02 (follow-up pass, owner-approved):** the owner explicitly approved recovery
and in-repo archiving of these files. Findings and actions:

- The external backup actually holds **two separate, non-overlapping sets**: (1) a small 4-file
  "Final" pass backup at `C:\Users\Win11\AppData\Local\Temp\Klaviyo-Campaign-Recovery\2026-11-09T02-40-42-708Z\`
  (duplicate HTML snapshots that do not correspond to any currently-deleted repo path — left
  untouched, out of scope, nothing to recover there); and (2) the real "Final Pass" backup at
  `C:\Users\Win11\Documents\Klaviyo Campaign Backups\Final-Pass-2026-11-09T03-11-05-556Z\Archived-HTML\`,
  verified **110/110 files present**, 6.9 MB, zero missing, zero corruption, zero hits in a
  credential/secret pattern scan.
- Of those 110, **12 correspond to paths git shows as tracked-and-deleted** (the HTML half of the
  "~112" figure above); checked each against `git log --all --follow` + `git show <blob> | sha256`
  — 4 matched the last git-tracked content exactly, 8 diverged (the backup reflects a later,
  uncommitted working-tree edit made after the last commit but before deletion — the backup is
  the more complete copy in those 8 cases, and was used).
- The other **98 of the 110 were never git-tracked at all** (untracked working files the Nov 9
  pass also moved out) — invisible to `git status`, but part of the same cleanup operation and
  within the owner's approval scope.
- `Calendar Campaign/RDD Campaign Calendar.xlsx` was **not** in either external backup (that
  cleanup was HTML-only); recovered instead directly from git history, commit `a06019b`
  (`git show a06019b:"Calendar Campaign/RDD Campaign Calendar.xlsx"`), sha256 verified
  (`f516dedecdf09ccc6db40b84ab6b21d401f436473f7ba4d8f903962618e5110d`). This is a **distinct**
  historical snapshot from `Archive/Calendar/RDD Campaign Calendar.legacy-final-2026-10-29.xlsx`
  (different sha256) — both are kept, neither overwrites the other.
- `Image kit hosting/sc/hero-banners/.gitkeep` — confirmed zero content value (0-byte directory
  placeholder, superseded by the real files now in that folder). Not recovered; its pending
  deletion is simply confirmed in git as routine cleanup, nothing to archive.

| Original path | Recovered path | Count | Notes |
|---|---|---|---|
| All 110 original repo-relative paths under `Brands/`, `Calendar Campaign/`, `runtime/exports/` as they existed before 2026-11-09 | `Archive/Recovered-2026-11-09-Deletions/<same relative path>` | 110 HTML files | Structure mirrors the backup folder's own layout 1:1, which itself mirrors original repo paths — original location is always the recovered path minus the `Archive/Recovered-2026-11-09-Deletions/` prefix |
| `Calendar Campaign/RDD Campaign Calendar.xlsx` (git commit `a06019b`) | `Archive/Recovered-2026-11-09-Deletions/Calendar Campaign/RDD Campaign Calendar.xlsx` | 1 xlsx | Recovered from git history, not the external backup; distinct from the existing legacy-final xlsx already in `Archive/Calendar/` |

**Missing/unrecoverable:** none. All 110 HTML files + the xlsx were recovered and integrity-verified (sha256). The external Documents backup was **not deleted** and remains available as a secondary copy.

**Active workspace impact:** none — nothing was restored into any active `Brands/<CODE>/Campaigns/.../Draft/` folder. These were superseded/obsolete draft versions by design (that's why the 2026-11-09 pass pruned them from the active tree); they now have a durable in-repo historical record without cluttering current work. The pre-existing working-tree deletions of the 12 HTML files + the xlsx + the `.gitkeep` (14 git-tracked paths) are committed alongside this recovery, now that each has a confirmed in-repo archive trail.

---

## General housekeeping — junk file removed

| Original path | Action | Reason |
|---|---|---|
| `nul` (repo root) | Deleted (not archived) | 54-byte accidental artifact — a Windows shell redirect (`> nul`) that created a literal file named `nul` containing only a captured "could not find files" error message. Not a historical record; no archival value. |

---

## Noted, reviewed, NOT moved (retained — relevance uncertain or clearly active)

Per the housekeeping brief's instruction to retain and flag rather than archive anything of
uncertain relevance:

- Root-level `FRG_Bundle_Audit_Phase_2_Findings.md`, `FRG_Bundle_Audit_Summary.md`,
  `FRG_Bundled_Products_SKU_Audit.(csv|xlsx)`, `FRG_Final_Bundled_Products_SKU_Report.xlsx`,
  `FRG_Promotional_Bundle_SKU_Report.xlsx`, `SectorCare-Klaviyo-Audit-2026-11-23*.md`,
  `SectorCare-*-evidence.json`, `SectorCare-Klaviyo-Audit-Summary-for-Bruce-2026-11-23.pdf` — all
  dated within the last 9 days, part of recent/possibly-still-active SectorCare and bundled-SKU
  audit work unrelated to Black Friday. Left exactly as found.
- `FRG-UI-Upgrade-Completion-Report-2026-11-30.md` (root) appears adjacent to
  `Popup-UI-Upgrade-2026-11/FRG-UI-Upgrade-Final-Report-2026-12-01.md` — possibly an earlier
  draft of the same report, possibly a distinct milestone. Left in place; flagged for a human
  to confirm whether the root copy is now redundant.
- `.claude/`, `.codex/`, `.codex-tmp/`, `.scratch/` — active tool scratch/config directories
  (hooks, settings, in-progress script staging). Not campaign content; out of scope for this
  pass and left untouched.
- The large set of currently in-progress, unrelated campaign work present in the working tree
  at the time of this pass (Weekly campaign drafts W28–W46 across all three brands, the
  Popup-UI-Upgrade-2026-11 project, the Trust-Benefits-UI-Upgrade-2026-11 project, SectorCare
  Klaviyo audit evidence, and numerous `platform/` code/test/config changes including a
  credential-routing feature) was **not staged, modified, or committed** by this housekeeping
  pass. It remains exactly as the user left it, uncommitted, in the working tree.

---

## 2026-12-02 — Follow-up resolution pass (owner-authorized)

Three remaining items from the first pass, reviewed and resolved without any file move:

- **Duplicate report review — not a duplicate, both retained.**
  `FRG-UI-Upgrade-Completion-Report-2026-11-30.md` (root, 266 lines) is the first, comprehensive
  completion report for the Trust Benefits / Popup UI initiative (Workstream A done, Workstream B
  explicitly blocked, with full audit findings and affected-file detail). `Popup-UI-Upgrade-2026-11/FRG-UI-Upgrade-Final-Report-2026-12-01.md`
  (27 lines, one day later) is a brief backup summary of a separate `.docx` deliverable
  documenting that Workstream B was *subsequently completed* (three Klaviyo Draft B forms built:
  RDD `SVwJwf`, SS `SdSrye`, SC `QXQkiY`) plus a later banner-polish pass. Neither repeats the
  other's content — they are sequential milestone reports of the same active, recent (≤2 day old)
  initiative, not duplicates. Both retained in place, untouched, per the instruction to preserve
  active work.
- **Lark `appToken` security review — non-secret resource identifiers, no remediation needed.**
  `config/lark-calendar.json`'s two 27-character `calendars.{SS,RDD}.appToken` values are Lark
  Base (Bitable) document identifiers — analogous to a Google Sheet ID — not authentication
  credentials. The actual auth material (app ID / app secret) is correctly kept out of this
  tracked file entirely, referenced only by environment-variable *name*
  (`appIdEnvVar`/`appSecretEnvVar`, both plain strings holding a variable name, not a value),
  with real values living in the git-ignored `.env`. A pattern scan of the file found no bearer
  tokens or other credential-shaped values. No push-blocking issue; no action taken; no value
  exposed in this review. Confirms the earlier first-pass finding of this as a pre-existing,
  previously-accepted pattern.
- **BF-regression test coverage restored (code change, not an archive move).**
  `platform/monthly-deals/tests/bf-regression.test.js` was reading fixtures from the pre-archive
  path (`Brands/<CODE>/Campaigns/Black-Friday-2026/Draft/`) and a build script from the
  pre-archive `Black-Friday-2026/Build-Scripts/` — both now permanently archived. Updated the
  path resolution to check `Archive/Black-Friday-2026/<CODE>/Draft/` (falling back to the old
  path, in case a future event ever reuses it) and `Archive/Black-Friday-2026/Build-Scripts/`.
  Zero assertions changed or weakened. All 7 previously-skipping tests now run for real again —
  this restores live regression protection for the `offers/emailOffer.js` reserved-code gate and
  the Monthly Deals pipeline's byte-for-byte isolation from Black Friday content, which would
  otherwise have silently stopped being checked forever once the BF files left the working tree.

---

## 2026-12-02 — Recovered 2026-11-09 deletions (owner-approved)

See the "RESOLVED 2026-12-02" entries above (Black Friday section note and the stale-reports
section note) for full detail. Summary: 110 HTML files + 1 xlsx recovered from the external Nov 9
backup / git history into `Archive/Recovered-2026-11-09-Deletions/`, integrity-verified by
sha256, zero missing, external backup left untouched. The pre-existing working-tree deletions of
12 of those HTML files + the xlsx + one `.gitkeep` (14 git-tracked paths) are committed alongside
this recovery.

---

## 2026-12-02 — SC Oct27 rejected draft (second follow-up, owner-authorized verification)

See the "RESOLVED 2026-12-02 (second follow-up...)" entry above (Black Friday / Oct27-Warmup
section) for full detail.

| Original path | New path | Category | Brand | Reason |
|---|---|---|---|---|
| `Brands/SC/Campaigns/Weekly/Draft/SC-Oct27-Weekly-Product-Education-v3-TEASER-PENDING-APPROVAL.html` | `Archive/SC-Oct27-Rejected-Draft/Brands/SC/Campaigns/Weekly/Draft/SC-Oct27-Weekly-Product-Education-v3-TEASER-PENDING-APPROVAL.html` | Rejected/unsent campaign draft | SC | Conclusively confirmed never sent — the live 2026-10-27 Klaviyo send matches v9, not this file; contains a BF mention that contradicts SC's own approved warm-up design |
| `.../Review/SC-Oct27-Weekly-Product-Education-v3-TEASER-PENDING-APPROVAL-desktop-600.png` | `Archive/SC-Oct27-Rejected-Draft/Brands/SC/Campaigns/Weekly/Review/...-desktop-600.png` | QA screenshot | SC | Same |
| `.../Review/SC-Oct27-Weekly-Product-Education-v3-TEASER-PENDING-APPROVAL-mobile-375.png` | `Archive/SC-Oct27-Rejected-Draft/Brands/SC/Campaigns/Weekly/Review/...-mobile-375.png` | QA screenshot | SC | Same |

---

## 2026-12-02 — Repository-wide version retention sweep (owner-authorized)

**Scope:** all four brands (RDD, SS, SC, STACK), all campaign types (Weekly, Product Launch,
Automation/popup-forms, Monthly, Educational), `runtime/exports/`, root-level documentation, and
cross-cutting duplicate detection. Not limited to Black Friday. Full detail is in the
machine-readable inventory — **`Reports/Repository-Wide-Housekeeping-Inventory-2026-12-02.csv`**
(772 rows: every file/directory inspected, with its classification, justification, dependency
findings, authoritative-replacement reasoning, and exact archive destination). This manifest
entry summarizes; the CSV is the authoritative per-file record.

**Method:** five parallel read-only audits (one per brand + cross-brand automation/popups + root
misc), each determining the authoritative version using — in priority order — the campaign
calendar's sent/pending status, Klaviyo deployment-report/review-doc evidence, live Klaviyo API
verification where a connector was available, `.draft-versions.json` canonical pointers,
byte-for-byte comparison against approved `Output/` files, and explicit naming markers
(`-FINAL`, `-broken`, `.backup`, `-TEASER-PENDING-APPROVAL`, etc.). The highest version number
was never treated as automatically authoritative. One real cross-fork conflict was found and
resolved: RDD's `UK3NkL` popup-redesign family was audited by two forks with different confidence
(one flagged REVIEW_REQUIRED from memory alone, the other independently queried the live
Klaviyo MCP connector — account `XAUdQX` — and confirmed form `UK3NkL` is `status=draft`,
superseded by live form `SbF8WM`); the live-verified classification (ARCHIVE) was used.

**Totals (deduplicated across all 5 audits):** 772 unique files/directories inspected.
**187 → ARCHIVE** (moved this pass, zero deletions, zero errors, integrity-verified),
**465 → KEEP** (current/authoritative/active/required — left exactly in place),
**106 → REVIEW_REQUIRED** (left untouched, listed for owner decision, see below),
**10 → DELETE_CANDIDATE** (empty directories only — listed for owner approval, **not deleted**,
per "no permanent file deletion without separate approval").

**Archived by brand:** RDD 69, SS 60, SC 39, STACK 2, cross-brand/shared 21 (Nov-10 campaign
wave spanning RDD+SS+SC, and one New-Product-Launch audit spanning SC+RDD). **By file type:**
90 HTML, 42 PNG, 17 JSON, 17 MD, 9 WEBP, 7 JS, 2 TXT, 1 CSV, 1 SVG, 1 CSS, 4 directories.
**Total size archived:** ≈35.5 MB (reductions in *active-directory* clutter — this does **not**
reduce total repository storage, since everything moved stays within the repo, recoverable).

**New archive subdirectories created** (following the suggested structure where it fit the
existing conventions; some groups kept their natural per-campaign grouping instead of a rigid
by-brand split, noted per group):
- `Archive/Superseded-Campaign-Versions/{RDD,SS,SC}/{Weekly,Product-Launch}/<campaign>/` —
  superseded weekly-send and product-launch draft iterations, one subfolder per distinct
  campaign (preserves the `_backups/`-style internal grouping already used elsewhere in Archive).
- `Archive/Superseded-Form-Designs/RDD/UK3NkL-abandoned-form-v4.2/` — the entire abandoned
  RDD popup-form redesign thread (29 files: Form-Designs JS/HTML/PNG/SVG, Review docs, pre-change
  JSON snapshots), confirmed superseded via live Klaviyo verification (see Method above).
- `Archive/Superseded-Documentation/<project>/` — concluded, dated, one-time audit reports
  (Nov-10 key-item audit, New-Product-Launch-Oct31 audit, Google Ads integration audit,
  SC-BRAND-DOC-GAPS.md whose own premise is now false) and their evidence/screenshot files.
- `Archive/Historical-Runtime-Exports/` — superseded intermediate versions of reproducible
  `runtime/exports/` build outputs (confirmed generated by `platform/export/exporter.js` /
  `platform/engine/cli.js --dry-run`; nothing reads old versions by path). Includes pruned
  intermediate versions of `runtime/exports/SS-2026-35/Draft/` (kept v15 + the confirmed
  byte-identical `SS-2026-35.html`) and two fully-superseded weekly export folders
  (`RDD-2026-W32`, `RDD-2026-W33` equivalents).
- `Archive/Black-Friday-2026/{RDD,SC}/Banners/` — 6 RDD + 4 SC Black-Friday-themed banner
  assets that lived in `Brands/<CODE>/Banners/` (a path separate from
  `Brands/<CODE>/Campaigns/Black-Friday-2026/`, missed by the original 2026-12-02 BF archiving
  pass) — folded into the existing BF archive location rather than creating a separate one.
  Dependency-checked (zero references in `platform/`/`config/`/`Scripts/`) before moving.

**Authoritative version kept per resolved campaign group (selected examples; full list in the
CSV):** RDD-2026-35 → v7 (QA-passed); RDD-2026-43 → v3 (Klaviyo `01M4NAMEEJVHQ6T6HW5ZGJRQ0K`);
RDD-2026-44 → v4 (Klaviyo `01M56DQK2Q0X07X1Q19BNGFB1M`, confirmed by the 2026-10-19 cross-agent
reconciliation); RDD Product Launch Concept D → v12 (synced to `Output/`); SS-2026-38 → v4
(calendar notes cite it by filename, confirmed sent 2026-10-13); SS-2026-39 → v6 (own deployment
report, sha256-matched); `runtime/exports/SS-2026-35` → v15; SS Product Launch (3 campaigns) →
each campaign's `Output/` final; SC-2026-32/W29 → the version byte-identical to approved
`Output/`; SC-Nov10-New-Arrivals → v5 (current Klaviyo draft, read-back verified, template
`VvNrJz`); SC-Oct27-Weekly-Product-Education → v9 (already resolved in the prior pass).

**REVIEW_REQUIRED (106, left untouched) — notable clusters, not an exhaustive list (see CSV for
all 106):**
- The SS `Oct27-Weekly-Teaser` (v3–v30) and `Oct27-Warmup` (v1–v9) families (≈55 files) — cleared
  of BF-content concerns in an earlier pass, but no deployment report or calendar reconciliation
  pins one exact version as what was actually sent among this long chain.
- RDD-2026-36, RDD-2026-W30/W31 — no calendar/Lark entry or review confirmation found under
  these slugs; RDD-2026-41 — unusually stale for a `pending` calendar status, recommend the owner
  verify it wasn't actually sent without reconciliation.
- STACK's `Ue6g6E` popup-header-iteration thread (4 files) — structurally identical in nature to
  the resolved `UK3NkL` case, but no STACK Klaviyo connector was available this session to verify
  live/draft/abandoned status the same way.
- A systematic capitalized-vs-lowercase folder duplication in `Image kit hosting/`
  (`Environmental Images/` ↔ `environmental-images/`, `Support Hero Banner/` ↔
  `support-hero-banner/`) — `config/imagekit-manifest.json` confirms only the lowercase paths are
  the live-uploaded CDN paths, but some files also cross-match a third folder, so flagged rather
  than archived.
- Several root-level audit/status docs (`MULTI_BRAND_KLAVIYO_STATUS.md`, `LIVE_DEMO_WORKFLOW.md`,
  `FRG_Bundle_Audit_Phase_2_Findings.md`, `SectorCare-Klaviyo-Audit-2026-11-23*.md`) — each is
  either undated-as-concluded or explicitly states open/unresolved findings; too recent or too
  ambiguous to archive without owner confirmation.
- One orphaned reference image and one orphaned SKU-report markdown file (siblings of already-
  archived HTML) whose continued relevance couldn't be confirmed.

**DELETE_CANDIDATE (10 total — empty directories; none deleted, all listed for separate owner
approval, consistent with "no permanent file deletion without separate approval"):**
`Reports/Recovery`, `temp` (repo root), `Calendar Campaign`, three `.../Review/Recovery*`
directories (byproducts of earlier recovery passes), `Klaviyo Image hosting/SC`, three empty
subfolders inside the already-archived `Archive/Black-Friday-2026/` tree — plus **7 more created
as a direct byproduct of this pass's own moves** (now-empty source directories):
`Brands/RDD/Banners/2026-11-15`, `Brands/RDD/Banners/Nov BlackFriday RDD`,
`Brands/RDD/Campaigns/Automation/Review/Backups`, `Brands/RDD/Campaigns/Weekly/Review/Recovery`,
`Brands/SC/Banners/Nov BlackFriday SC`, `Brands/SS/Campaigns/Weekly/Review/Recovery`,
`Brands/SS/Campaigns/Weekly/Review/Recovery-20261023`. None of these carry git representation
(git does not track empty directories), so leaving them in place has zero version-control impact;
removing them is a one-line follow-up whenever the owner approves it.

**Dependency validation:** every ARCHIVE-classified file was checked against `platform/`,
`config/`, `Scripts/`, `Standards/` (excluding `node_modules`) before being moved. Two live
dependencies were found during audit and correctly kept, not archived: `config/brands/SC.config.json`
cites `Brands/SC/Campaigns/Weekly/Output/SC-2026-W29.html` and `SC-2026-W30.html` as the brand's
live design-token source (confirmed present post-move); `config/brands/STACK.config.json:125`
cites `STACK-WelcomeFlow-Email1-Welcome10pct-draft-v2.html` by exact filename (confirmed present
post-move). No ARCHIVE candidate overlapped with any protected active-work area (Monthly Deals,
Popup-UI-Upgrade-2026-11, Trust-Benefits-UI-Upgrade-2026-11, SectorCare audit evidence,
credential-routing feature) — verified by pattern scan before execution, zero hits.

**Security scan of all newly-archived content:** pattern search (API keys, `sk_live`, Bearer
tokens, `X-Auth-Token`) — zero hits. JSON backups (Klaviyo API dry-run/pre-change snapshots) spot
checked and confirmed to be standard response-body data (`{data, links}` JSON:API shape), not
credentials.

---

_This index is additive. New entries are appended above as future housekeeping passes archive
more material; existing entries are never edited to remove history of a move._
