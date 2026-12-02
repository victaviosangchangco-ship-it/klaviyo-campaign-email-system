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

**Flagged, NOT moved (left in place for manual review):**
- Oct27/Warmup-named files inside the ordinary `Brands/{RDD,SS,SC}/Campaigns/Weekly/Draft/` and
  `.../Weekly/Review/` folders (e.g. `RDD-2026-44-Oct27-Warmup-v*.html`,
  `RDD-Oct27-Weekly-Teaser-v*.html`, `SS-Oct27-Warmup-v*.html`, `SS-Oct27-Weekly-Teaser-v*.html`,
  `SC-Oct27-Weekly-Product-Education-v*.html`, and their Review/ screenshots+QA docs). These are
  BF-warm-up campaigns but were filed under the **Weekly cadence**, not the BF2026 cadence, and
  sit interleaved with genuinely ongoing, unrelated weekly numbered campaigns (W28–W46) in the
  same folders. Moving them requires per-filename selection, which risks misclassifying active
  weekly work. Left untouched pending an explicit decision on whether to reclassify them as BF
  material.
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

**Flagged, NOT resolved (requires explicit owner decision):** the working tree currently shows
~112 HTML files + `Calendar Campaign/RDD Campaign Calendar.xlsx` + one `.gitkeep` as deleted
(unstaged, never committed) — the result of the above 2026-11-09 pass. Verified copies of the
HTML files exist only in `C:\Users\Win11\Documents\Klaviyo Campaign Backups\...` (outside this
repository, outside git). This pass did **not** commit those deletions and did **not** restore
the files, per CLAUDE.md "never delete historical records without explicit approval" and the
housekeeping assignment's identical instruction. Two options for the owner: (1) copy the files
from the Documents backup into this repo's `Archive/` tree, commit, then let the deletion land
cleanly with full in-repo history; or (2) explicitly approve the deletion as-is, accepting the
external folder as the only remaining copy. See CLAUDE.md §17 for the permanent rule this
established. The xlsx deletion is very likely an already-intentional, already-superseded-by
archive move (`Archive/Calendar/RDD Campaign Calendar.legacy-final-2026-10-29.xlsx` already
exists, dated before the Nov 9 session) and the `.gitkeep` removal is self-explanatory (real
files now populate that folder) — both lower-risk than the HTML batch, but left untouched
alongside it for one consistent decision.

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

_This index is additive. New entries are appended above as future housekeeping passes archive
more material; existing entries are never edited to remove history of a move._
