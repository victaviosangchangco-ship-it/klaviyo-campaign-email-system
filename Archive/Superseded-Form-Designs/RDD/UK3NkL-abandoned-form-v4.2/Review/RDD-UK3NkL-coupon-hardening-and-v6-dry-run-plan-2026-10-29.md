# RDD Welcome 10% Popup — Coupon Hardening Comparison and v6 Dry-Run Plan (NOT APPLIED)

**Date:** 29 October 2026
**Form:** `UK3NkL` (status LIVE) · Live `29272589` · Draft `29241340` · list `SgePwp`
**State:** investigation and plan only. No PATCH, publish, create or unpublish. The only Klaviyo calls were read-only GETs (form, form-version). No script was run against Klaviyo.

Visual: `Draft/Form-Designs/RDD-UK3NkL-coupon-hardening-comparison-v6.html` (+ `.png`).
It is a browser mockup, not Klaviyo Preview.

## 1. Options tested

All three keep the v6 colour `#ba5100` and every other coupon property: dashed `#f47c20` border, `#fff8f0` fill, 12px box padding, 8px block padding, `max-width:260px`, `margin:0 auto`, `box-sizing:border-box`, `display:inline-block`, `max-width:100%`, `white-space:nowrap`, letter-spacing `clamp(0.5px,0.4vw,2px)`.

| | Font weight | Font size |
|---|---|---|
| A. Current | 800 | `clamp(17px,5vw,22px)` |
| B. Weight 700 | **700** | `clamp(17px,5vw,22px)` |
| C. Max 21px | 800 | `clamp(17px,5vw,**21px**)` |

## 2. Measured results

Method: Edge on Windows. Each case renders in an iframe of the viewport width, so `5vw` resolves correctly. "Spare" is measured from the actual text range (not the box, which `max-width:100%` can mask) to the inner edge of the dashed border's padding. Sweep: 12 viewports (320 to 1280) × popup inset 0 / 8 / 16px from the viewport edge.

| Viewport | A code / spare per side | B code / spare per side | C code / spare per side |
|---:|---|---|---|
| 320 | 174.0 / 15.0 | 159.9 / 22.1 | 174.0 / 15.0 |
| 375 | 193.0 / 19.5 | 177.4 / 27.3 | 193.0 / 19.5 |
| 440 | 226.5 / 2.8 | 208.1 / 11.9 | 217.1 / 7.4 |
| 540 (desktop) | 229.3 / **1.3** | 211.0 / **10.5** | 220.0 / **6.0** |
| 768 / 1280 (popup 540) | 229.3 / 1.3 | 211.0 / 10.5 | 220.0 / 6.0 |

| Worst case across the sweep | A | B | C |
|---|---:|---:|---:|
| Popup flush to viewport (inset 0) | 1.3px | **10.5px** | 6.0px |
| Popup inset 8px each side | 1.3px | 10.5px | 6.0px |
| Popup inset 16px each side, 320px viewport (stress) | **overflows 2px** | 6.1px | **overflows 2px** |
| Tolerated font-width growth before overflow (inset 0) | about 1% | about 10% | about 5% |

- **Centring:** exact for all options. Left and right spare are equal within 0.1px at every tested width. The trailing letter-spacing shifts the ink about 1px left of the text box, which is the same in all options.
- **C does not help mobile.** The 21px cap only applies above about 420px viewport, so at 320 and 375 C is identical to A. It also still overflows in the inset stress case.
- **Why 800 is so wide:** on Windows, `Arial` at weight 800 renders as Arial Black (glyph advance about 9.33em). Weight 700 renders Arial Bold (about 8.5em). This is the cause of the 1.3px.
- **Not tested here:** macOS, iOS, Android, Safari, Firefox. Expected, not verified: Arial has no 800 face there, so weight 800 already renders as Arial Bold. That would make B visually identical to today's coupon on those platforms, and A's tight fit a Windows-only effect. Liberation Sans (Linux) is metric-compatible with Arial Bold.
- An extra reference variant (800 weight, 20px cap) reached 10.7px desktop spare but also overflowed the 16px-inset stress case. It is not recommended.

## 3. Recommendation: Option B (font-weight 700, size unchanged)

- It is the only option with safe spare in every tested case: 10.5px desktop, 22.1px at 320, and 6.1px even in the stress case.
- It keeps the exact 22px size, letter-spacing, centring, border, fill and padding. The only visible change is Windows-only: Arial Black to Arial Bold. The code stays clearly bold and is the same weight non-Windows users most likely see today.
- C only buys 4.7px on desktop, nothing on mobile, and still fails the stress case.
- Contrast is unaffected by weight: `#ba5100` on `#fff8f0` is 4.67:1 (AA text 4.5:1).

## 4. Finding: the Draft has drifted from the v5 post-image

- Draft version `29241340` reports `updated_at` **2026-10-29T01:08:56Z**. The v5 PATCH was 2026-10-28T12:14:04Z (form `updated_at`). Something saved the Draft after v5. This looks like the Klaviyo editor re-serializing it. I did not do this.
- The Main-step privacy block `01M5Y8JM4J04G2QQYXA9KZYHFJ` is now in editor-normalised HTML. The pre-v5 backup had `<p style='...color:#767676;...line-height:1.55;...'>…<a href=… style='color:#595959;…'>`.
- Current as-read:
  `<p style="text-align: center; line-height: 1.5; color: rgb(118, 118, 118); font-family: Arial, Helvetica, sans-serif; font-size: 14px;">By subscribing you agree to receive marketing emails from Retail Display Direct. <a target="_blank" rel="noopener noreferrer nofollow" href="https://www.retaildisplaydirect.com.au/privacy-policy/" style="text-decoration: underline; color: rgb(89, 89, 89);"><span style="color: rgb(89, 89, 89);">Privacy Policy</span></a></p>`
- Colours are equivalent (`rgb(118,118,118)` = `#767676`, `rgb(89,89,89)` = `#595959`). Line-height went 1.55 to 1.5 (about 0.7px per line), and `target`/`rel` and a `<span>` were added.
- Effect on the plan:
  - The v5/v6 `assertPreservedConfiguration` requires the substring `color:#767676` and would **STOP** on this Draft.
  - This block is unrelated to the v6 change, so it must stay out of the allowlist and be preserved byte-for-byte as currently stored.
  - The other blocks I checked (eyebrow, CTA, coupon, triggers, list) match the v5 post-image.
- Open question for the user: was the Draft opened or saved in the Klaviyo editor on 29 Oct? If a person is mid-edit, a PATCH could collide with them.

## 5. Revised exact-diff allowlist (Draft `29241340` only)

Nine leaf paths, unchanged in count from v6. Leaf 9 now carries two substitutions inside one string. Index paths are from the verified Draft inventory: Main = `steps.0`, Thank You = `steps.1`, `columns.0`, block index 0 in every row.

| # | Leaf path | Before (pinned) | After |
|---|---|---|---|
| 1 | `steps.0.columns.0.rows.2.blocks.0.properties.content` (block `01M5Y8JM3BHRZM32V9RBTBAVKK`) | eyebrow `<p>` has `color:#bd5600` | `color:#ba5100` (one occurrence, nothing else) |
| 2 | `steps.0.columns.0.rows.4.blocks.0.styles.color` (CTA `01M5Y8JM3Y2FFWMG5H025CCVCT`) | `#f47c20` | `#be5800` |
| 3 | `…styles.text_styles.text_color` | `#181818` | `#ffffff` |
| 4 | `…styles.hover_background_color` | `#e26f0d` | `#a64c08` |
| 5 | `…styles.hover_text_color` | `#181818` | `#ffffff` |
| 6 | `…styles.border_styles.color` | `#181818` | `#f47c20` |
| 7 | `…styles.border_styles.style` | `"solid"` | `null` |
| 8 | `…styles.border_styles.thickness` | `1` | `0` |
| 9 | `steps.1.columns.0.rows.0.blocks.0.properties.content` (coupon `01M5Y8JM0R49BFE8W8Z9D3JQGP`) | code `<span>` has `font-weight:800;…color:#b55409;` | `font-weight:700;…color:#ba5100;` (exactly these two substitutions) |

Exact coupon code `<span>` style, before and after:

- **Before:** `font-family:Arial,Helvetica,sans-serif;font-size:18px;font-size:clamp(17px,5vw,22px);font-weight:800;letter-spacing:1px;letter-spacing:clamp(0.5px,0.4vw,2px);color:#b55409;display:inline-block;max-width:100%;white-space:nowrap;`
- **After:** `font-family:Arial,Helvetica,sans-serif;font-size:18px;font-size:clamp(17px,5vw,22px);font-weight:700;letter-spacing:1px;letter-spacing:clamp(0.5px,0.4vw,2px);color:#ba5100;display:inline-block;max-width:100%;white-space:nowrap;`

Must remain byte-identical (not on the allowlist): everything else in the Draft (including the drifted privacy block above and the `#595959` rich-text link colour), all IDs, version name `RDD Welcome 10% Popup v4.2`, steps, triggers, list `SgePwp`, and the whole Live version.

## 6. Hardened Draft-only dry-run plan (v6 script, to be written only after approval)

Changes versus v5:

1. **Pre-image pinned by full-string equality, not substrings.** Assert the eyebrow, coupon and CTA leaves equal the exact before-values in section 5 (the current script uses `includes`/counts for several).
2. **Post-image pinned by full-string equality.** The new eyebrow and coupon content must equal the exact after-strings. Any other character difference is a STOP.
3. **Replace the brittle privacy check.** Remove the `color:#767676` substring assertion. Capture the privacy block's SHA-256 at dry-run time and assert it is unchanged in the planned definition. Record it in the dry-run output for the reviewer to compare with section 4.
4. **Drift gate.** Record the Draft version `updated_at`. Dry-run prints it. Apply requires it to equal the value reviewed at approval time. If a human edited the Draft since, STOP and re-review.
5. **Nine-leaf allowlist** (section 5) with both directions checked: no unexpected leaf and no missing leaf.
6. **Keep from v5:** only two allowlisted calls (the GET with fields `definition`, and PATCH `forms/UK3NkL`); no publish/unpublish/create/delete endpoints; no retry or fallback; Live byte-identical before and after; IDs `29272589` / `29241340`; exactly one `RDDWELCOME10`; list `SgePwp` and triggers unchanged; overall status LIVE; exclusive-create timestamped backup with read-back and SHA-256 verified; one post-write GET with full Draft equality to the plan.
7. **New contrast gates (computed in-script):** CTA white on `#be5800` ≥ 4.5 (4.58), hover white on `#a64c08` ≥ 4.5 (5.74), eyebrow `#ba5100` on `#ffffff` ≥ 4.5 (4.92), coupon `#ba5100` on `#fff8f0` ≥ 4.5 (4.67). Any miss is a STOP.
8. **Coupon geometry gate.** The script asserts the unchanged geometry strings (`clamp(17px,5vw,22px)`, ls clamp, `padding:12px`, `box-sizing:border-box`, `max-width:260px`, block padding 8/8/10/10). The rendered-width proof stays in the mockup, plus a mandatory Klaviyo Preview check at 320px, 375px and desktop on the Thank You step.
9. **Distinct approval token** (for example `UK3NkL:29241340:cta-be5800-v6`) so v5 approvals cannot be reused.

Execution status:
- The dry-run still needs a live GET with the Forms API key from `Brands/RDD/.env`, and the 28 Oct review recorded the Production Deploy denial as binding. Neither the script nor the dry-run has been written or run, and none will be without explicit approval for that step.
- Apply mode and publishing remain separate, explicitly approved steps. Publishing stays prohibited for this task.

## 7. Questions for the user

1. Approve **Option B** (weight 700, 22px cap)?
2. Was the Draft edited or saved in the Klaviyo editor around 29 Oct 01:08 UTC? If so, should that edit be preserved (the plan assumes yes, byte-for-byte)?
3. Should the v6 script be written now (no execution), so the dry-run can be requested separately?
