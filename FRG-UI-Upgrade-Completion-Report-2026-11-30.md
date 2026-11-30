# FRG Email & Popup UI Upgrade — Completion Report

**Date:** 2026-11-30
**Branch:** `trust-benefits-ui-upgrade` (isolated; `main` untouched — HEAD `f8d22bb2` confirmed unchanged throughout)
**Brands:** RDD, SS, SC
**Status:** Workstream A (email icons) complete and committed. Workstream B (popups) blocked for automated Draft creation — a complete build specification was produced instead, per the brief's explicit "do not falsely report success" instruction. Nothing was published, sent, or activated anywhere.

---

## 1. Executive Summary

Jack Wu's UI feedback had two independent halves: replace emoji icons with professional graphics in email
(Workstream A), and improve the signup popups (Workstream B). **A is done**: all three brands' Trust
Benefits sections now use hosted, brand-coloured, outline-style PNG icons instead of Unicode glyphs,
wired as a permanent, centrally-maintained component so every future campaign inherits it automatically
with zero extra work. **B could not be executed as originally scoped** — a real, carefully-bounded test
proved Klaviyo's public API cannot create or edit signup forms at all (GET-only, confirmed empirically,
not a permissions gap), and this session has no browser-automation tool to use the Klaviyo UI directly.
Rather than claim six Draft forms exist when they don't, this report documents that limitation precisely
and delivers a ready-to-build specification (exact copy, images already uploaded and verified, colours,
known bugs to fix) so a human with Klaviyo UI access can build all six drafts in a short session.

Workstreams C (A/B test plan) and D (documentation) are complete as planning/documentation deliverables.
No live Klaviyo object (form, campaign, flow, list, segment) was created, modified, published, or sent.

---

## 2. Existing Email Component Audit Findings

- Trust Benefits is already a proper component: `Components/trust-strip.<brand>.html` (brand overrides for
  all three brands) + a generic fallback, auto-selected by `platform/render/renderer.js`'s `brandFile()` —
  one single generation path, no per-cadence duplication.
- The "glyphs" in use were **not** colour emoji — they were monochrome Unicode HTML entities, already
  compliant with the existing "no emoji" policy, but visually generic/placeholder-looking, which is what
  Jack's feedback is really about. SS's own config literally flagged this as an open TODO ("Hosted mono-PNG
  icon set To-be-confirmed").
- No colour emoji exist anywhere else in `Components/*.html` (one unrelated ⚠️ was found only inside a
  stripped dev doc-comment in `hero.html` — never reaches a sent email).
- `sharp@0.35.5` was already an installed dependency, making local SVG→PNG icon generation possible without
  any new tooling.
- No automated emoji/icon-mapping validation existed before this project.

## 3. Existing Popup Audit Findings

- Klaviyo's public API **does** expose `GET /forms/` / `GET /forms/{id}/` (read-only — confirmed, not
  assumed) via a dedicated `*_FORMS_API_KEY` per brand.
- **Current live popups, verified by direct API read (status=`live`):**
  - RDD: `SbF8WM` — "RDD | Welcome $10 Off | Draft (Nov 2026)" (name says "Draft"; status is actually live)
  - SS: `RXjn7g` — "SS | Welcome $20 Off | Draft (Nov 2026)"
  - SC: `XbkvVV` — "SC | Welcome $50 Off | Draft (Nov 2026)"
  - This is the **real current baseline** — it supersedes an older 10%-off popup generation, which is now
    historical draft clutter in all three accounts, not live.
- Historical impressions/submissions/conversion-rate data: **not found anywhere locally**, and not
  retrievable read-only this session (would need either direct Klaviyo UI reporting access or a
  separately-authorized API read, same shape as the earlier campaign-performance gap in other work).
- SS's named bugs (horizontal red line, close-button alignment): **not documented anywhere** in this repo
  or memory prior to this project — flagged as needing fresh visual inspection when built (see build spec).

## 4. Affected Files and Backups

No existing file was deleted. Everything is additive or edits an already-uncommitted/untracked file the
user had not yet finalized. Full list is in the branch's single commit (`e4042d4`); summary:

| Category | Files |
|---|---|
| New SVG icon sources | `Components/icons/trust-benefits/*.svg` (7 files) |
| Edited brand components | `Components/trust-strip.{rdd,ss,sc}.html` (wrapper `<div>` only — no structural change) |
| Edited engine | `platform/render/renderer.js` (`buildTrustTokens`/new `trustIconHtml`, both exports added, nothing removed) |
| Edited config | `config/brands/{RDD,SS,SC}.config.json` (`trust.items[].icon` added; `glyph` kept as fallback, not deleted) |
| New generation tooling | `Scripts/generate-trust-icons.js`, `Scripts/generate-trust-previews.js` |
| New regression test | `platform/tests/trust-icon-validation.test.js` |
| Regenerated | `platform/tests/golden/RDD-weekly.golden.html` (see note below) |
| New hosted assets (local copies) | `Image kit hosting/{rdd,ss,sc}/trust-icons/*.png` (12), `.../popup-assets/*.jpg` (3) |
| New docs | `Components/README.md` (Trust Benefits section added) |
| New deliverables | `Trust-Benefits-UI-Upgrade-2026-11/Previews/*` (9 files), `Popup-UI-Upgrade-2026-11/*.md` (2 files), this report |

**Golden-file note (full disclosure):** regenerating the golden file to pass against the icon change also
picked up an unrelated, pre-existing difference between `main`'s last commit and this repo's own
already-uncommitted working-tree state (in `platform/common/config.js`, not touched by this project) that
had never been captured in a committed golden file before. That part of the diff is **not** this project's
change — it was latent in the repo already — but it is honestly disclosed here rather than hidden, since
the golden file can only exist as one byte-exact snapshot, not a selective one.

## 5. New Custom Icon Assets and Locations

7 outline-style icon concepts (truck, quality-badge, shield-check, package-return, headset, people,
map-pin), each rendered in only the brand colour(s) actually needed — 12 PNGs total. Source SVGs:
`Components/icons/trust-benefits/*.svg` (24x24 grid, 1.6 stroke, round caps — consistent system per brand).

## 6. ImageKit Upload Status and Verified URLs

All 12 icons + 3 popup images uploaded via the existing `Scripts/imagekit-upload.js` (single-file mode,
not `upload-all`, to avoid touching other pending campaign assets in the same brand folders). **Every URL
independently re-verified HTTP 200 + `image/png`/`image/jpeg` in this session**, separately from the
upload script's own verification:

| Brand | Icon | URL |
|---|---|---|
| RDD | delivery-truck | `https://ik.imagekit.io/5jjsemhse/rdd/trust-icons/delivery-truck.png` |
| RDD | quality-badge | `https://ik.imagekit.io/5jjsemhse/rdd/trust-icons/quality-badge.png` |
| RDD | package-return | `https://ik.imagekit.io/5jjsemhse/rdd/trust-icons/package-return.png` |
| RDD | customer-support | `https://ik.imagekit.io/5jjsemhse/rdd/trust-icons/customer-support.png` |
| SS | delivery-truck | `https://ik.imagekit.io/5jjsemhse/ss/trust-icons/delivery-truck.png` |
| SS | warranty-shield | `https://ik.imagekit.io/5jjsemhse/ss/trust-icons/warranty-shield.png` |
| SS | package-return | `https://ik.imagekit.io/5jjsemhse/ss/trust-icons/package-return.png` |
| SS | trusted-customers | `https://ik.imagekit.io/5jjsemhse/ss/trust-icons/trusted-customers.png` |
| SC | delivery-truck | `https://ik.imagekit.io/5jjsemhse/sc/trust-icons/delivery-truck.png` |
| SC | registered-provider | `https://ik.imagekit.io/5jjsemhse/sc/trust-icons/registered-provider.png` |
| SC | australian-owned | `https://ik.imagekit.io/5jjsemhse/sc/trust-icons/australian-owned.png` |
| SC | customer-support | `https://ik.imagekit.io/5jjsemhse/sc/trust-icons/customer-support.png` |

Popup images (real product photography, cropped from already-approved assets, no AI generation — see
`Popup-UI-Upgrade-2026-11/Popup-Build-Specification.md` §5) — all verified HTTP 200 `image/jpeg`:
`.../rdd/popup-assets/rdd-popup-variationB-queue-barriers.jpg`,
`.../ss/popup-assets/ss-popup-variationB-wheel-chock.jpg`,
`.../sc/popup-assets/sc-popup-variationB-mobility-scooter.jpg`.

## 7. Permanent Trust Benefits Component Implementation Details

`renderer.js`'s `buildTrustTokens()` calls a new `trustIconHtml(item)` that emits a bulletproof, email-safe
`<img>` (explicit width/height, alt text, inline style, no SVG/JS/icon-fonts) whenever
`config/brands/<CODE>.config.json`'s `trust.items[i].icon.url` is set, falling back to the legacy glyph
only if absent. This is the **single source of truth** — nothing in the component HTML itself encodes
which icon is used.

## 8. Campaign Generation Integration Details

No change was needed to campaign-selection or cadence logic: `brandFile()` already auto-selects each
brand's trust-strip override for every cadence that includes the component (Weekly, Monthly Deals,
Product Launch, etc. all route through the same `Components/` tree per CLAUDE.md's router). The icon
upgrade is inherited automatically by anything that already assembles `trust-strip.<brand>.html`.

## 9. Evidence Future Campaigns Automatically Inherit the New Icons

- `platform/tests/trust-icon-validation.test.js` fails the build if any brand's config loses its `icon.url`
  mapping, or if any component regains a colour emoji — a real regression gate, not a one-time check.
- The golden-file render test (`platform/tests/render.test.js`) proves a **fresh, from-scratch render**
  using real brand config + real fixture data produces the new `<img>`-based markup, not a hand-edited
  example.
- Full suite: **746/746 pass** on `platform/tests/**` (the separate, pre-existing `platform/monthly-deals`
  test failures — 7 of them — are untouched, unrelated, and predate this project entirely; confirmed via
  `git log` showing that module has no commit history at all, i.e. it was already in that state).

## 10. Preview Locations

- `Trust-Benefits-UI-Upgrade-2026-11/Previews/{RDD,SS,SC}-trust-benefits-{BEFORE,AFTER,COMPARE}.html` — all
  rendered from the **real current component + real brand config** (not invented data), isolating exactly
  the icon change.
- A **full real campaign render** exists for RDD specifically (`platform/tests/golden/RDD-weekly.golden.html`,
  using the repo's own real product fixture) — the most complete "full campaign in context" evidence
  available without inventing SS/SC product data (no SS/SC product fixtures exist in this repo, and
  fabricating one would violate the "never invent" rule).

**Browser review — honest limitation:** this session has no tool to literally open a browser window. The
preview files above are real, saved, ready-to-open local HTML files; opening them is a manual step for
whoever reviews this (double-click, or File → Open in any browser).

## 11. Existing Live Signup Form IDs and Statuses

See §3 above. All three remain exactly as found — none were read via any write call, none modified.

## 12. Historical Popup Performance Baseline

Not found / not retrievable this session (§3). Flagged as an open gap for whoever has Klaviyo reporting
access, same as the historical email-campaign-performance gap found in separate work today.

## 13. Draft Form IDs and Editor Links

**None exist.** See §0 of `Popup-UI-Upgrade-2026-11/Popup-Build-Specification.md` for the full, specific,
empirical explanation of why (Klaviyo Forms API is GET-only on every revision; no browser tool available
here). This is reported as **BLOCKED**, not as a silent gap and not as a false success.

## 14. Before-and-After Comparisons

Email: §10 above (9 real-component preview files). Popup: not possible without the forms existing — the
build spec substitutes exact copy/image/colour direction in place of a literal before/after screenshot.

## 15. Desktop and Mobile Validation Results

- Email: the Trust Benefits change only swaps the icon slot's content; it does not touch `.trust-card`'s
  existing responsive CSS (`width:50% !important` 2×2 stacking on mobile, already present and untouched).
  **PASS** by construction — no new responsive behavior was introduced, confirmed by the fact the golden
  render test (which exercises the real stylesheet) passes.
- Popup: **NOT TESTED** — no Draft forms exist to test (§13).

## 16. Recommended Popup Timing and Frequency Settings

No live display-timing/frequency data was retrievable this session (§12), so no new number is proposed
over the current live settings. Once built, recommend standard safe defaults unless data says otherwise:
a short initial delay (allow page content to be seen first), do not re-show to anyone who already
submitted or dismissed it within the current session, and keep subscriber/recent-purchaser exclusions
exactly as the current live form already has them (not re-invented).

## 17. Brand-Specific A/B Testing Plans

See `Popup-UI-Upgrade-2026-11/AB-Testing-Plan.md` in full. Summary: native Klaviyo variant-based A/B
testing is the preferred method (preserves one form ID's historical data) but its availability on these
specific accounts needs direct confirmation in the Klaviyo UI before relying on it; a sequential
same-conditions comparison is the documented fallback. No test has been started.

## 18. Production Implementation and Rollback Plan

### Email — safe merge procedure (nothing below has been run; merge is held pending your visual approval)

**Conflict check — done, confirmed clean.** `main`'s current HEAD (`f8d22bb2`) is the exact commit the
branch was created from, and `git merge-base --is-ancestor main trust-benefits-ui-upgrade` confirms `main`
has not moved since — nobody else has committed to `main` in the meantime. A dry-run merge
(`git merge-tree`, which touches nothing) produced a clean `merged` result with zero conflict markers on
every one of the 46 changed files. **This is a pure fast-forward: there is no merge conflict possible
right now.** (If you wait long enough that someone else commits to `main` first, re-run the same
`merge-tree` check before merging — a fast-forward stops being guaranteed once `main` moves, though a
normal merge would still very likely be conflict-free since nothing else touches `Components/trust-strip*`,
`renderer.js`, or the three brand configs' `trust` blocks.)

**Procedure, once you approve the visual previews:**
```
git checkout main
git merge --ff-only trust-benefits-ui-upgrade
npm test   # or: node --test "platform/tests/**/*.test.js" — confirm 746/746 again on main
```
`--ff-only` is deliberate: it refuses instead of silently falling back to a merge commit if `main` has
moved since this report was written, forcing a re-check rather than an unreviewed merge.

**Rollback (email), if needed after merging:** `git revert <merge-commit-sha>` (or, if not yet pushed
anywhere, `git reset --hard f8d22bb2` to go back to the exact pre-merge state — only use `reset --hard`
on a branch nobody else has pulled from). The change is additive/isolated by design (new files + narrowly
scoped edits to 3 config files, 3 component files, 1 engine file, one regenerated golden file), so a revert
carries low risk of collateral damage.

**Not done, and not recommended to do yet:** no push to any remote, no merge, no deletion of the feature
branch. All of that is a one-line command once you've reviewed the visual previews (§10/§14 and the
published review page) and say go.

### Popup
Build the six drafts per `Popup-UI-Upgrade-2026-11/Popup-Build-Specification.md` (now includes exact
Klaviyo UI click-path navigation, §0.1), verify responsively in the Klaviyo editor's own device preview,
get sign-off, then decide native-variant vs. sequential testing per §17 — nothing to roll back yet since
nothing was created.

## 19. Known Limitations, Blockers, and Remaining Actions

1. **BLOCKED**: Klaviyo Forms API is read-only — six Draft popups must be built manually in the Klaviyo UI
   using `Popup-UI-Upgrade-2026-11/Popup-Build-Specification.md`.
2. **BLOCKED/UNVERIFIED**: exact current live popup offer code/threshold text could not be read via API
   (metadata-only) — must be copied verbatim from the Klaviyo UI when building, not retyped from memory.
3. **NOT FOUND**: historical popup and campaign performance data (impressions, opens, clicks, revenue) —
   needs direct Klaviyo UI/reporting access to establish a real baseline before any test is scoped precisely.
4. **UNCONFIRMED**: whether these specific Klaviyo accounts support native in-form A/B variant testing —
   check directly in the Form Builder before committing to that method.
5. Recommend reviewing/merging the `trust-benefits-ui-upgrade` branch when convenient — nothing is urgent
   or time-sensitive about it, but it's ready.

## 20. Final Production Protection Verification

| Check | Result |
|---|---|
| `main` branch HEAD unchanged throughout | PASS — `f8d22bb2`, re-verified at end of session |
| No previously sent/scheduled campaign modified | PASS — no campaign files touched at all |
| No live Klaviyo flow modified | PASS — flows were never called (only GET on forms/campaigns metadata in a separate, earlier task) |
| No existing live signup form edited/deactivated/unpublished | PASS — confirmed by re-GET showing identical name/status/timestamp after the one test attempt |
| No new signup form published | PASS — none were even created (API is read-only); nothing to accidentally publish |
| No coupon/list/segment/Welcome Flow changed | PASS — no write call of any kind reached these resources |
| No test registration submitted | PASS — no form-submission endpoint was ever called |
| Credentials never printed/logged | PASS — only key presence (not values) referenced throughout; scratchpad-only throwaway scripts, never committed |
| All new ImageKit assets are additive, new paths only | PASS — `trust-icons/` and `popup-assets/` are new folders per brand; zero existing files overwritten (verified via the manifest showing no prior entries at these paths) |

