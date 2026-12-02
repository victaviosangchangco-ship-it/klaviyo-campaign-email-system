# RDD Welcome 10% Popup — v6.2 Implementation Plan (final design) — PLAN ONLY

**Date:** 29 October 2026
**Form:** `UK3NkL` · Live `29272589` · Draft `29241340` · list `SgePwp`
**State: OFFLINE. Nothing PATCHed, deployed, restored or published. No script written for v6.2 yet.** No approval is recorded here. v6 and v6.1 are untouched.

Visual comparison: `Draft/Form-Designs/RDD-UK3NkL-v2-final-visual-comparison.html` and `.png` (approved v2 · current Draft · proposed; Desktop, Mobile, Success Step; offline mockup, not Klaviyo Preview).

## 1. Decisions recorded (from the user, 29 Oct)

| # | Decision |
|---|---|
| 1 | Accessibility **Option A**: CTA `#be5800` + white text, hover `#a64c08`, eyebrow and coupon `#ba5100`. |
| 2 | Preserve the existing accessible privacy/consent block. |
| 3 | Placeholder `#757575`, provided contrast passes (4.608:1 on white, measured). |
| 4 | Logo divider omitted. |
| 5 | Mobile type via `clamp()` matching v2's mobile proportions; layout structure preserved. |
| 6 | Popup width setting unchanged until verified. |
| 7 | Close button unchanged. |
| 8 | Coupon: weight 700, 22px cap, **no ink-centring adjustment unless rendering proves it necessary**. |
| 9 | Logo: verify the aspect ratio and propose the width; asset not changed. |

## 2. Facts established this step

- **Logo:** natural size **404x125, aspect 3.232:1**, measured by loading the asset. v2's 33px height is **107px wide** (33.1px tall, undistorted). The current Draft's 180px width is 55.7px tall. In the mockup v2 renders at 107x33.0 and the proposal at 107x33.1.
- **Vertical rhythm:** v2 places the eyebrow 108px from the top of the popup. Proposed: 4 + (20 + 33.1 + 14) + 37 = 108.1px. Current Draft: 103.7px.
- **Coupon optical centring (decision 8):** measured with canvas text metrics at the computed font and letter-spacing, weight 700. The drawn glyphs sit 0.87px (320px), 0.46px (375px) and 0.62px (540px) left of the box centre. All are under 1px, and spare space is equal left and right (22.1 / 27.3 / 10.5px). **Rendering does not prove an adjustment is necessary, so none is planned.**
- **Mobile type via clamp** (headline / intro): 26px / 14px at every viewport up to 448px, rising to 30px / 15px by 517px. This equals v2's mobile sizes on phones and its desktop sizes on desktops.
- **No real design issue found.** The proposal matches v2 on logo size, vertical spacing, typography and proportions, apart from the deliberate deviations in section 6.

## 3. The exact property-level diff: 16 leaves in Draft `29241340`

Paths use the verified Draft inventory (Main = `steps.0`, Thank You = `steps.1`, `columns.0`). Block ids: logo `…31BQ73NHT7758M4Y4H` (row 1) · eyebrow `…3BHRZM32V9RBTBAVKK` (row 2) · email `…3MQV6SKA1868YDM3DY` (row 3) · CTA `…3Y2FFWMG5H025CCVCT` (row 4) · privacy `…4J04G2QQYXA9KZYHFJ` (row 5) · coupon `…0R49BFE8W8Z9D3JQGP` (Thank You, row 0). Before-values come from the 29 Oct full read; the dry-run must confirm them against the live Draft.

### 3.1 The nine v6.1 leaves (leaf 1 extended; leaves 2 to 9 identical to v6.1)
| # | Path | Before | After |
|---|---|---|---|
| 1 | `steps.0.columns.0.rows.2.blocks.0.properties.content` | eyebrow block HTML (below) | eyebrow `#ba5100` **and** clamp headline and intro (below) |
| 2 | `…rows.4.blocks.0.styles.color` | `#f47c20` | `#be5800` |
| 3 | `…rows.4.blocks.0.styles.text_styles.text_color` | `#181818` | `#ffffff` |
| 4 | `…rows.4.blocks.0.styles.hover_background_color` | `#e26f0d` | `#a64c08` |
| 5 | `…rows.4.blocks.0.styles.hover_text_color` | `#181818` | `#ffffff` |
| 6 | `…rows.4.blocks.0.styles.border_styles.color` | `#181818` | `#f47c20` |
| 7 | `…rows.4.blocks.0.styles.border_styles.style` | `"solid"` | `null` |
| 8 | `…rows.4.blocks.0.styles.border_styles.thickness` | `1` | `0` |
| 9 | `steps.1.columns.0.rows.0.blocks.0.properties.content` | coupon weight 800, `#b55409` | weight 700, `#ba5100` (**identical to the v6.1 after-string**) |

### 3.2 Seven new leaves
| # | Path | Before | After | Reason |
|---|---|---|---|---|
| 10 | `steps.0.columns.0.rows.1.blocks.0.styles.width` | `180` | `107` | Logo 33px tall as in v2 (aspect 3.232:1) |
| 11 | `steps.0.columns.0.rows.2.blocks.0.styles.padding.top` | `10` | `37` | Eyebrow at 108px like v2 |
| 12 | `steps.0.columns.0.rows.3.blocks.0.styles.padding.top` | `16` | `24` | Intro to field gap (v2: 24) |
| 13 | `steps.0.columns.0.rows.3.blocks.0.styles.input_styles.placeholder_text_styles.text_color` | `#999999` | `#757575` | v2's real placeholder; AA 4.608:1 (was 2.85) |
| 14 | `steps.0.columns.0.rows.4.blocks.0.styles.padding.top` | `12` | `14` | Field to button gap (v2: 14) |
| 15 | `steps.0.columns.0.rows.4.blocks.0.styles.text_styles.font_size` | `16` | `15` | v2 button text size |
| 16 | `styles.padding.bottom` (Draft version level) | `36` | `28` | v2 content bottom 28 (also tightens the Success Step) |

### 3.3 Leaf 1 exact strings (derived by text substitution from the v6.1 pinned literal)
- **Before** (sha256 `67d1364246db9d30355cb64a5443eff227e6e6a0702fad87a1ec8e400f4b0008`, 585 chars):
  `<p style='font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#bd5600;text-align:center;margin:0 0 14px;'>Exclusive Welcome Offer</p><h2 style='font-family:Arial,Helvetica,sans-serif;font-size:30px;font-weight:800;color:#24272a;text-align:center;line-height:1.15;margin:0 0 12px;'>Enjoy 10% Off<br>Your First Order</h2><p style='font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#65686a;text-align:center;line-height:1.55;margin:0;'>Sign up for exclusive offers, product updates and display solutions.</p>`
- **After** (sha256 `3a4038b26936e5ed67a3c86be24874e334a7390c93c96672ecfe8d517824fa45`, 651 chars): the same, with exactly three substitutions: `color:#bd5600;` to `color:#ba5100;`; `font-size:30px;font-weight:800;` to `font-size:30px;font-size:clamp(26px,5.8vw,30px);font-weight:800;`; `font-size:15px;color:#65686a;` to `font-size:15px;font-size:clamp(14px,2.9vw,15px);color:#65686a;`. Verified: each target occurs exactly once, and the result equals the v6.1 after-string plus only the two clamp insertions. The fixed-size fallback comes first, so a browser without `clamp()` shows 30px / 15px.

### 3.4 Must remain byte-identical (not on the allowlist)
Live `29272589` (pinned hash) · the privacy block (hash-protected; stored editor HTML) · triggers (`unidentified_profiles` + 5s delay) · list `SgePwp` and the CTA submit/`next_step` action · every ID, step name and version name · popup `styles.width`/`custom_width` (width setting) · `styles.close_button` (size, margin, stroke) · rich-text link colour `#595959` · form-level `input_styles.placeholder_color` (see risk 3) · overlay, radius, shadow · accent bar block · CTA height, radius, label · email field height, radius, border and text colour · logo block padding · coupon block padding (8/8/10/10), coupon container CSS and the coupon string of leaf 9.

## 4. Implementation plan (nothing started; each step is gated)

1. **Write v6.2 as a new file, offline.** It is derived from v6.1 so all protections carry over (exact pre-image, Live hard pin, privacy hash, drift fingerprints, planned-hash and script-hash binding, PATCH-outcome handling, contrast gates read from the Draft). Changes:
   - `EXPECTED_LEAF_PATHS` 9 to 16 literals, `actual.length === 16`.
   - Pinned before/after literals for leaf 1 and leaves 10 to 16, with exact-equality pre-image and post-image checks.
   - New contrast gate: placeholder `#757575` against the block's input background (read from the Draft) at 4.5.
   - Approval token `UK3NkL:29241340:cta-be5800-v6.2`; labels and header updated.
2. **Extend the offline harness** (synthetic, sandboxed, no network):
   - Positive: exactly 16 leaves, all values, Live and privacy byte-identical, clamp strings, logo width.
   - A negative test per new leaf: before-value drift stops, wrong type (for example width `"107"` as a string), an unexpected 17th change.
   - Placeholder contrast: `#8a8a8a` stops, `#757575` passes.
   - Invariants: width setting, close button, privacy, triggers, list unchanged.
   - All v6.1 tests re-run against v6.2.
3. **Static validation** and a line-level proof that nothing unrelated changed versus v6.1.
4. **Independent human review** of the v6.2 hash. The reviewer is unassigned. Reviewer is not the author.
5. **Authorisation record** (script hash, form, Draft, mode, approver, expiry). Bruce is the proposed business approver and is unconfirmed. The governance tier is unresolved and the 29 Oct 01:08 UTC Draft save is unresolved.
6. **Dry-run** only after a one-time approval of the exact command through the live permission gate. I review the printed fingerprints, the 16 leaves and the contrast lines against this document.
7. **Apply to the Draft only**, with a separate one-time approval and the dry-run's fingerprints. Backup, re-read, drift checks, one PATCH, verification.
8. **You inspect Klaviyo Preview**: Main on desktop, mobile, 320px and 375px, and the Success Step. Check:
   - the logo is 107px wide and undistorted;
   - the `clamp()` sizes persisted (26/14 on phones, 30/15 on desktop);
   - the CTA and hover colours;
   - the placeholder colour;
   - the coupon at 320, 375 and desktop;
   - the editor's accessibility panel shows no alerts.
9. **Publishing needs your separate explicit approval.** It is not part of any step above.

**Rollback:** the pre-PATCH backup plus the 16 before-values in section 3 (restore is a leaf-scoped change needing its own approval, never a whole-definition replay; see the v6.1 change record, section 5).

## 5. What v6.2 deliberately does not do
No new block (no divider), no per-device padding, no popup-width, close-button or privacy changes, no ink-centring tweak, no logo asset change, no touch to Live, triggers, list or coupon functionality.

## 6. Deviations from the approved v2 (all decided by the user)
CTA, eyebrow and coupon colours (accessibility, Option A) · consent text kept as the stored accessible block · divider omitted · mobile padding and logo size stay at the desktop values · popup width setting kept (so the intro can fit on one line at a wider popup) · close button, shadow and input border thickness stay as in the Draft.

## 7. Risks and open items
1. The "medium" popup width is **assumed to be 540px** in the mockup (unverified; unchanged by decision 6). It affects line wrapping only; the coupon is capped at 260px and unaffected.
2. Klaviyo's own line-height and spacing defaults may shift the vertical rhythm by a few pixels from the mockup. The Preview step is the real check.
3. Leaf 13 changes only the block-level placeholder colour. The form-level `placeholder_color` stays `#999999`. If Klaviyo's accessibility panel reads that value, an alert could appear; check it in Preview.
4. The 4.608:1 placeholder margin is thin but passes.
5. `clamp()` with `vw` in html_text persisted in the Draft's coupon block, which is evidence that Klaviyo keeps it, but the Preview must confirm it for the headline and intro.
6. Unresolved governance items from before: tier (undefined), Bruce unconfirmed, human reviewer unassigned, 29 Oct save unexplained.
7. All earlier v6.1 residual risks apply (one-request race window, real-API semantics unverified, tests written by the author).
