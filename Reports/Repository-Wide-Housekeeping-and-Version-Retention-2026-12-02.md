# Repository-Wide Housekeeping & Version-Retention Report — 2026-12-02

Comprehensive, repository-wide sweep across all four brands (RDD, SS, SC, STACK) and all
campaign/design types, enforcing a "latest-valid-authoritative-version" retention policy. Not
limited to Black Friday. Follows and extends the three earlier 2026-12-02 passes (BF2026 archive,
Nov-9 deletion recovery, SC Oct27 draft verification).

**Full machine-readable inventory:** `Reports/Repository-Wide-Housekeeping-Inventory-2026-12-02.csv`
(772 rows — every file/directory inspected, with brand, campaign, type, version, size, git-tracked
status, classification, authoritative replacement, dependency findings, justification, archive
destination, and content hash where relevant). This report summarizes; the CSV is authoritative.

## Method

Five parallel, independent, read-only audits (one per brand, one for STACK + cross-brand
popup/automation designs, one for root-level docs/scripts/runtime/misc), each determining the
authoritative version per campaign/design group using — in priority order — the campaign
calendar's sent/pending status, Klaviyo deployment-report/review-doc evidence, live Klaviyo API
verification where a connector was available for that brand, `.draft-versions.json` canonical
pointers, byte-for-byte comparison against approved `Output/` files, and explicit naming markers.
The highest version number was never treated as automatically authoritative, per the brief's
explicit instruction. Results were merged, deduplicated (59 files were independently audited by
two forks — see below), and cross-checked for destination collisions and dependency risk before
any file was moved.

**One real cross-fork conflict, resolved:** RDD's `UK3NkL` popup-redesign family (29 files) was
in both the RDD audit's and the STACK/automation audit's scope. The RDD audit flagged it
REVIEW_REQUIRED (uncertain, relying on project memory only); the STACK/automation audit
independently queried the live Klaviyo MCP connector (account `XAUdQX`) via `get_forms` and
confirmed form `UK3NkL` is `status=draft`, superseded by live form `SbF8WM` — a directly verified
finding. The verified classification (ARCHIVE) was used.

## Total Repository Files Inspected

**772 unique files/directories** (831 raw rows across the 5 audits, minus 59 duplicates where the
same path was independently audited twice — all but the one conflict above agreed).

## Before-and-After Active Directory File Counts

- `Brands/` (active campaign working directories): **928 → 796 files** (132 archived out).
- Repository-wide (excluding `.git/`, `node_modules/`): **≈3,126 files** after this pass (includes
  everything still untracked/in-progress from other work streams, which this pass did not touch).
- Of the 191 files archived in total this pass: 132 from `Brands/`, 44 from `Reports/`, 14 from
  `runtime/exports/`, 1 from repo root (`SC-BRAND-DOC-GAPS.md`).

## Classification Totals

| Classification | Count |
|---|---|
| KEEP | 465 |
| **ARCHIVE** | **191** (moved this pass) |
| REVIEW_REQUIRED | 106 |
| DELETE_CANDIDATE | 10 (empty directories only; **none deleted**) |

## Archived — By Brand

| Brand | Files archived |
|---|---|
| RDD | 69 |
| SS | 60 |
| SC | 39 |
| STACK | 2 |
| Cross-brand (Nov-10 wave spanning RDD+SS+SC; one SC+RDD audit doc) | 21 |

## Archived — By Category

- **Weekly campaign revisions:** RDD (RDD-2026-35: 6; RDD-2026-43: 1; RDD-2026-44: 1), SS
  (SS-2026-32: 2; SS-2026-38: 2; SS-2026-39: 3; SS-2026-W29: 1; SS-2026-W30: 5; SS-2026-W32: 2),
  SC (SC-2026-32: 2; SC-2026-W29: 3; SC-2026-W44-warmup duplicate: 1).
- **Product launch revisions:** RDD Concept D (9), Concept B (3), Concept C (2); SS
  Product-Launch/everyday-mobility/mobility-daily-living family (26, incl. 1 debug scratch file);
  SC-Nov10-New-Arrivals (14, incl. screenshots/QA docs).
- **Automation/popup form revisions:** RDD `UK3NkL` abandoned redesign thread (29 — Form-Designs
  JS/HTML/PNG/SVG, Review docs, pre-change JSON snapshots).
- **Runtime export revisions:** `runtime/exports/SS-2026-35/Draft/` v1–v10 (10, kept v15);
  `runtime/exports/RDD-2026-W32`, `RDD-2026-W33` equivalents (2 historical folders).
- **Markdown/documentation archived:** 17 (Nov-10 key-item audit report + evidence, New-Product-
  Launch-Oct31 audit + its CSV, Google Ads integration audit, SC-BRAND-DOC-GAPS.md).
- **Screenshots/other assets archived:** 42 PNG + 9 WEBP (QA screenshots for archived campaign
  versions, plus 10 Black-Friday-themed banner images from `Brands/{RDD,SC}/Banners/` that the
  original BF archiving pass had missed — see below).
- **Black Friday banners folded into the existing BF archive (missed by the first pass):** 6 RDD
  + 4 SC banner images from `Brands/<CODE>/Banners/` (a path distinct from
  `Campaigns/Black-Friday-2026/`) moved into `Archive/Black-Friday-2026/<CODE>/Banners/`.

## Authoritative Version Retained (selected; full list in the CSV)

| Campaign/design group | Authoritative version | Evidence |
|---|---|---|
| RDD-2026-35 | v7 | QA-passed, later v8 flagged REVIEW_REQUIRED (undocumented) |
| RDD-2026-43 | v3 | Sent 2026-10-13, Klaviyo `01M4NAMEEJVHQ6T6HW5ZGJRQ0K` |
| RDD-2026-44 | v4 | Sent 2026-10-20, Klaviyo `01M56DQK2Q0X07X1Q19BNGFB1M`, confirmed by the 2026-10-19 cross-agent reconciliation |
| RDD Product Launch Concept D | v12 | Synced to `Output/` |
| SS-2026-38 | v4 | Calendar notes cite it by filename; sent 2026-10-13 |
| SS-2026-39 | v6 | Own deployment report, sha256-matched; sent 2026-10-20 |
| `runtime/exports/SS-2026-35` | v15 | Matches `.draft-versions.json` + its own QA-pass review doc |
| SC-2026-32 / SC-2026-W29 | byte-identical to approved `Output/` | sha256 match |
| SC-Nov10-New-Arrivals | v5 | Current Klaviyo draft, read-back verified, template `VvNrJz` |
| SC-Oct27-Weekly-Product-Education | v9 | Already resolved in the prior pass (live Klaviyo send match) |
| RDD `UK3NkL` popup | — (abandoned) | Live Klaviyo: `status=draft`, superseded by live form `SbF8WM` |
| STACK Control/VariationA/VariationB coupon-remediation | all 3 kept, distinct | sha256-confirmed genuinely different, legitimate A/B variants |

## DELETE_CANDIDATE Items Awaiting Approval (10 — none deleted)

All 10 are **empty directories** (git does not track empty directories, so these carry zero
version-control footprint either way):
`Reports/Recovery`, `temp` (repo root), `Calendar Campaign`, `Brands/RDD/Campaigns/Weekly/Review/Recovery`,
`Brands/SS/Campaigns/Weekly/Review/Recovery`, `Brands/SS/Campaigns/Weekly/Review/Recovery-20261023`,
`Klaviyo Image hosting/SC`, 3 empty subfolders inside the already-archived `Archive/Black-Friday-2026/`
tree — plus **7 more created as a direct byproduct of this pass's own moves**:
`Brands/RDD/Banners/2026-11-15`, `Brands/RDD/Banners/Nov BlackFriday RDD`,
`Brands/RDD/Campaigns/Automation/Review/Backups`, `Brands/SC/Banners/Nov BlackFriday SC`.
(The last two Review/Recovery directories above are counted once each; see the CSV for the
complete, non-overlapping list of 10 + 7.) None were removed — awaiting your separate approval.

## REVIEW_REQUIRED Items Awaiting Clarification (106 — none touched)

Full list in the CSV. Largest clusters:

- **SS Oct27-Weekly-Teaser (v3–v30) + Oct27-Warmup (v1–v9) — ≈55 files.** Already cleared of
  Black Friday content concerns in an earlier pass; no deployment report or calendar
  reconciliation pins one exact version as what was actually sent among this long iteration
  chain. Left fully in place.
- **RDD-2026-36, RDD-2026-W30, RDD-2026-W31 — 5 files.** No calendar/Lark entry or review
  confirmation found under these slugs.
- **RDD-2026-41 — 12 files.** Unusually stale for a `pending` calendar status; recommend you
  verify it wasn't actually sent without reconciliation ever being recorded.
- **STACK `Ue6g6E` popup-header-iteration — 4 files.** Structurally identical in nature to the
  resolved `UK3NkL` case, but no STACK Klaviyo connector was available this session to verify
  live/draft/abandoned status.
- **ImageKit staging duplicate-casing folders — 2 groups (RDD 6 pairs, SS 7 pairs).**
  `config/imagekit-manifest.json` confirms only the lowercase-hyphenated paths are the
  live-uploaded CDN paths, but some files also cross-match a third folder in places — flagged,
  not archived.
- **Root-level docs (4):** `MULTI_BRAND_KLAVIYO_STATUS.md`, `LIVE_DEMO_WORKFLOW.md`,
  `FRG_Bundle_Audit_Phase_2_Findings.md` + `FRG_Bundle_Audit_Summary.md`,
  `SectorCare-Klaviyo-Audit-2026-11-23.md` (+ its `-before-final-reconciliation` sibling) — each
  either undated-as-concluded or explicitly states open/unresolved findings.
- **2 orphaned reference files** (one image, one SKU-report markdown) whose relevance to their
  surviving sibling campaign could not be confirmed.

## Duplicate Files Identified

Content-hash-confirmed exact duplicates: `Image kit hosting/{rdd,ss}/Environmental Images/`
↔ `environmental-images/` (13 file pairs total) and `Support Hero Banner/` ↔
`support-hero-banner/` — the lowercase-hyphenated paths are confirmed by
`config/imagekit-manifest.json` as the actually-uploaded live CDN paths. **Not archived or
removed** — flagged REVIEW_REQUIRED because some files also cross-match a third folder
(`customer-benefits-cards-v2/`), suggesting legitimate reuse in places, not pure waste.

## Obsolete Scripts and Resources Identified

None found with zero remaining value. `Scripts/imagekit-watcher.js` was checked and confirmed
active (referenced by `platform/engine/cli.js`, has its own test) — correctly kept, not a false
positive. One disposable one-off scratch script (`.scratch/sc-oct27-v3-screenshot.js`, from an
earlier pass) references a file that has since moved — noted previously, not part of this pass's
scope (`.scratch/` is an out-of-scope tool directory).

## Authoritative Version Retained — Active-Directory Storage Reduction vs. Total Repository Impact

- **Active-directory clutter reduction:** 191 fewer files/directories sitting in `Brands/`,
  `Reports/`, and `runtime/exports/` — most visibly, `Brands/` active campaign folders went from
  928 to 796 files.
- **Total repository storage impact: effectively zero.** Everything archived (≈35.5 MB) was moved
  within the same repository into `Archive/`, not deleted. Archiving reduces *working-directory*
  clutter; it does not reduce total disk usage or git repository size.

## Archive Integrity Verification

All 191 moves executed via a scripted move-with-verification pass: pre-flight dry run confirmed
zero destination collisions, zero missing sources, zero pre-existing destination conflicts;
real execution reported **191/191 succeeded, 0 errors**. Source files were moved (not copied), so
there is exactly one copy of each — no duplication within the repository. New archive directory
structure: `Archive/Superseded-Campaign-Versions/{RDD,SS,SC}/`, `Archive/Superseded-Form-Designs/RDD/`,
`Archive/Historical-Runtime-Exports/`, `Archive/Superseded-Documentation/`, and the 10
Black-Friday-banner files folded into the existing `Archive/Black-Friday-2026/{RDD,SC}/Banners/`.

## Dependency Validation Results

Every ARCHIVE-classified file was checked against `platform/`, `config/`, `Scripts/`,
`Standards/` (excluding `node_modules`) before being moved; zero references found for any of the
191. Two live dependencies were correctly identified and **kept, not archived**:
`config/brands/SC.config.json` → `Brands/SC/Campaigns/Weekly/Output/SC-2026-W29.html` /
`SC-2026-W30.html` (confirmed present post-move); `config/brands/STACK.config.json:125` →
`STACK-WelcomeFlow-Email1-Welcome10pct-draft-v2.html` (confirmed present post-move). A
pre-execution scan confirmed zero ARCHIVE candidates overlapped with any protected active-work
area (Monthly Deals, Popup-UI-Upgrade-2026-11, Trust-Benefits-UI-Upgrade-2026-11, SectorCare
audit evidence, the credential-routing feature).

## Full Automated Test Results

`npm test` → **865 tests, 865 pass, 0 fail, 0 skipped, 0 cancelled** — run both before this
pass (baseline, unchanged from the prior pass) and after all 191 moves. No regression.

## Security Audit Results

Pattern search (API keys, `sk_live`, Bearer tokens, `X-Auth-Token`) across all newly-archived
content: **zero hits.** Spot-checked archived JSON backups (Klaviyo dry-run/pre-change snapshots
from the `UK3NkL` thread) and confirmed standard `{data, links}` JSON:API response-body shape —
not credentials. No credential value was read, printed, or exposed at any point in this pass.

## Permanent CLAUDE.md Rules Added

`CLAUDE.md` §17A–17E (HTML Version Retention; Popup Form and Automation Design Retention;
Documentation Management; Runtime and Temporary File Management; Mandatory End-of-Task
Housekeeping) — extends §17 without replacing or weakening it. Full text in `CLAUDE.md`.

## Remaining Unrelated Staged/Unstaged Changes

Unchanged from the prior passes, still fully preserved and untouched by this pass: Weekly
campaign drafts for currently-active weeks, the Popup-UI-Upgrade-2026-11 project, the
Trust-Benefits-UI-Upgrade-2026-11 project, SectorCare Klaviyo audit evidence at repo root, the
in-progress `platform/` credential-routing feature, and the entire untracked
`platform/monthly-deals/` feature (including the still-deliberately-uncommitted
`bf-regression.test.js` fix from the second pass).

## Previous and Latest Git Commit Hashes

- Previous (before this pass): `4ccf17bd08db7dac3d2861bdc723f22040c275af`
- Latest: `d3a60d156836dbca70d9df93292e2feb61a0ca4a` — "chore: enforce repository-wide version
  retention and archive superseded resources"

## GitHub Push and Remote Synchronisation Verification

`git push origin main` reported `4ccf17b..d3a60d1 main -> main` — no force, no conflicts, no
branch-protection issues. `git fetch origin` + `git log origin/main -1` confirms `origin/main` is
at `d3a60d1`, matching local `main` exactly. `CLAUDE.md`'s separate, pre-existing unrelated pending
edit (credential-protection wording, coupon-contract reference, content-rule changes) was isolated
before this commit (reset to HEAD, new §17A–E applied cleanly, committed) and restored as a
working-tree-only change afterward, byte-for-byte, so it remains exactly as the owner left it —
uncommitted, untouched, not bundled into this commit.

## Outstanding Issues and Limitations

1. **106 REVIEW_REQUIRED items** need owner clarification before any further action (see above
   and the CSV for the complete list) — most are large, internally-consistent clusters, not 106
   independent unknowns.
2. **10 DELETE_CANDIDATE empty directories** awaiting separate approval to remove.
3. No STACK-brand Klaviyo connector was available this session — the `Ue6g6E` popup thread
   couldn't get the same live-verification treatment as RDD's `UK3NkL` thread.
4. This pass did not re-open or re-litigate anything already resolved in the three earlier
   2026-12-02 passes (BF2026 archive, Nov-9 recovery, SC Oct27 verification) — those stand as-is.
