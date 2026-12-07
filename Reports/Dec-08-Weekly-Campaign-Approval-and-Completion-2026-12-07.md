# December 8 Weekly Campaign — Manual Approval and Completion Record

7 December 2026.

## Manual approval (recorded)
The owner manually reviewed and visually approved all three December 8 Weekly Campaigns after Klaviyo test emails to the authorised internal address:

| Brand | Campaign ID | Approval |
| --- | --- | --- |
| Retail Display Direct | `01M95HKH2FAH85ZVF7FHEEQWP8` | Approved (includes PRODUCT SPOTLIGHT badges on SNAPA3AH / SNAPA4AH, campaign-specific only) |
| Safety Sector | `01M95HD10J2K65QNWX846NKMPW` | Approved |
| SectorCare | `01M970QJ29DRSTG755TP19MP7F` | Approved (4 graphical PNG Trust Icons confirmed in Gmail; no emoji, no broken images) |

All three remain **Draft, unscheduled**, with their approved audiences and Smart Sending ON (RDD `RJbEzz`; SS `Tdv6tq`+`Y6Axmi`, excluding `SNbT7E`; SC `UNLayC`). Nothing was sent or scheduled. Final send remains a separate manual approval.

## Permanent controls now in the shared repository workflow
- **Brand masters:** `Templates/Weekly/Masters/{RDD,SS,SC}-v1.html`, resolved by `platform/render/weekly-master.js` and used by `pipeline.js` / `live-orchestrator.js` for "Run this campaign: [Campaign ID]" (shared by Claude Code and Codex through `platform/engine/cli.js`).
- **Trust Icons:** all three masters and brand configs use hosted PNG icons (no Unicode/VS15 glyphs); guarded by `trust-icon-validation.test.js`.
- **Audience drift guard:** `template-service.attachHtmlToCampaign` snapshots the campaign audience before any write, re-reads after template assignment and fails loudly on any difference. All template-write paths (`sync-campaign-draft`, `verify-html-upload`, `live-orchestrator`) use it. Documented in `Standards/klaviyo-contract.md`. It detects drift during an update; it cannot detect unrelated external edits, and does not auto-restore.
- **Badges:** RDD PRODUCT SPOTLIGHT badges are NOT in any master or config.

## Verification
- Local suite: 882/882 pass.
- Clean-checkout run of the committed file set: 881/882; the one failure (`imagekit-hosting.test.js`, "Image kit hosting/sc/ folder exists") depends on locally held, untracked image folders and is unrelated to this change.
- RDD and SS dry-runs resolve their masters and pass QA. SectorCare dry-run is not available (see below).

## Outstanding, separate task
**SectorCare Lark Calendar integration** is not done: `config/lark-calendar.json` has no SC entry, so `Run this campaign: [SC Campaign ID]` stops at calendar resolution. The plan is in the Desktop review file `SectorCare-Lark-Calendar-Final-Implementation-Plan.md` and awaits a separate approval and Lark Base creation.
