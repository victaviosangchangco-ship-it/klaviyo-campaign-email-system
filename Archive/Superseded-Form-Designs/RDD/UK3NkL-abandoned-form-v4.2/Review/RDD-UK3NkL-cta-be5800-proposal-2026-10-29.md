# RDD Welcome 10% Popup — CTA `#be5800` Proposal (v6, NOT APPLIED)

**Date:** 29 October 2026
**Form:** `UK3NkL` — `RDD Welcome 10% Popup v4.2` (status LIVE)
**Target (if later approved):** existing Draft version `29241340` only. Live `29272589` untouched.
**State:** visual proposal only. No PATCH, publish, create or unpublish was performed. The only Klaviyo calls were read-only GETs.

Visual comparison: `Draft/Form-Designs/RDD-UK3NkL-cta-be5800-visual-comparison-v6.html` (+ `.png`).
It is a browser mockup, not Klaviyo Preview.

## Baselines (read-only GET, 29 Oct 2026)

| Variant | CTA fill | CTA text | Border | Hover fill / text | Eyebrow | Coupon code |
|---|---|---|---|---|---|---|
| 1. Original (= Live `29272589`) | `#f47c20` | `#ffffff` | none (0px, style null) | not set (null/null) | `#f47c20` | `#f47c20`, 26px/3px |
| 2. Current Draft (v5, already in Draft `29241340`) | `#f47c20` | `#181818` | 1px solid `#181818` | `#e26f0d` / `#181818` | `#bd5600` | `#b55409`, clamp |
| 3. Proposed (v6) | `#be5800` | `#ffffff` | none (reverted to Live values) | `#a64c08` / `#ffffff` | `#ba5100` | `#ba5100`, clamp |

## Exact property-level diff (Proposed vs current Draft `29241340`)

Nine leaf changes. Anything else in the Draft must be byte-identical.

| # | Location (Draft version) | Property | Current | Proposed |
|---|---|---|---|---|
| 1 | Main > eyebrow html_text `01M5Y8JM3BHRZM32V9RBTBAVKK` | `properties.content` (inline `color` on "Exclusive Welcome Offer" `<p>`) | `#bd5600` | `#ba5100` |
| 2 | Main > CTA button `01M5Y8JM3Y2FFWMG5H025CCVCT` | `styles.color` (fill) | `#f47c20` | `#be5800` |
| 3 | same | `styles.text_styles.text_color` | `#181818` | `#ffffff` |
| 4 | same | `styles.hover_background_color` | `#e26f0d` | `#a64c08` |
| 5 | same | `styles.hover_text_color` | `#181818` | `#ffffff` |
| 6 | same | `styles.border_styles.color` | `#181818` | `#f47c20` (Live value) |
| 7 | same | `styles.border_styles.style` | `"solid"` | `null` (Live value) |
| 8 | same | `styles.border_styles.thickness` | `1` | `0` (Live value) |
| 9 | Thank You > coupon html_text `01M5Y8JM0R49BFE8W8Z9D3JQGP` | `properties.content` (inline `color` on the `RDDWELCOME10` `<span>`) | `#b55409` | `#ba5100` |

Unchanged (explicitly):
- CTA `height` 50, `radius` 6, font 16/700, `width` fill, `padding`, `label`, `action` (submit, `next_step`, list `SgePwp`), `drop_shadow`.
- Coupon container CSS: `border:2px dashed #f47c20`, `padding:12px`, `box-sizing:border-box`, `max-width:260px`, `background:#fff8f0`, `margin:0 auto 14px`.
- Coupon code CSS apart from `color`: `font-size:clamp(17px,5vw,22px)`, `letter-spacing:clamp(0.5px,0.4vw,2px)`, `display:inline-block`, `max-width:100%`, `white-space:nowrap`, 800 weight.
- Coupon block padding 8/8/10/10, `#767676` fine print, `#595959` links, triggers, form styles, all IDs, version names.

**Border:** proposed reverts to the exact Live values (no border). A same-colour border on `#be5800` adds nothing visible, and the dark border was only needed to carry the `#f47c20`+`#181818` design.

**Hover:** `#a64c08` is the hover value from the earlier v4 palette. It is a step darker than the fill and keeps white text at 5.74:1. Live has no hover set (platform default).

## Contrast (WCAG 2.x)

| Pair | Ratio | AA text 4.5:1 | AA UI 3:1 |
|---|---:|---|---|
| White on `#f47c20` (Original CTA) | 2.71 | FAIL | n/a |
| `#181818` on `#f47c20` (Current Draft CTA) | 6.55 | pass | n/a |
| **White on `#be5800` (Proposed CTA)** | **4.58** | **pass (thin margin)** | n/a |
| White on `#a64c08` (Proposed hover) | 5.74 | pass | n/a |
| `#be5800` fill vs white popup | 4.58 | n/a | pass |
| `#ba5100` on white (eyebrow) | 4.92 | pass | n/a |
| `#ba5100` on `#fff8f0` (coupon code) | 4.67 | pass | n/a |
| `#bd5600` on `#fff8f0` (v5 eyebrow colour used on coupon) | 4.44 | FAIL | n/a |
| `#f47c20` on `#fff8f0` (Original coupon) | 2.57 | FAIL | n/a |

## Coupon fit — measured from the rendered DOM (Edge, each frame at its true width)

"Spare" is the gap between the code's text box and the inside edge of the dashed border's padding, left / right.

| Popup width | Code size / spacing | Code width | Inner width | Spare L / R | Original (Live) | Draft v5 | Proposed v6 |
|---:|---|---:|---:|---|---|---|---|
| 320px | 17px / 1.28px | 174.0 | 204 | 15.0 / 15.0 | overflows by 86.7px | fits, centred | fits, centred |
| 375px | 18.75px / 1.5px | 193.0 | 232 | 19.5 / 19.5 | overflows by 31.7px | fits, centred | fits, centred |
| 540px | 22px / 2px | 229.3 | 232 | 1.3 / 1.3 | overflows by 18.7px | fits, centred | fits, centred |

Proposed v6 and Draft v5 give identical coupon geometry: only the text colour differs.

### Risk to flag: desktop spare width is only 1.3px per side

- The 28 Oct review estimated 209.8px at the desktop cap (22.2px spare), using Arial Bold advance widths.
- In Edge on Windows, `font-family:Arial` at `font-weight:800` renders about 9% wider than Arial Bold. That is consistent with Windows mapping weight 800 to Arial Black. The measured width is 229.3px.
- The code still fits, and the margin is the same in v5 and v6. On macOS/iOS/Android, where Arial has only a bold face, it will be narrower.
- This also means the 28 Oct estimate for 320px (158.9px) was low. The real Windows-render width is 174px, with 15px spare per side.
- Optional hardening, **not** in the diff and **not** applied (it changes typography): `font-weight:700` on the code, or a 21px clamp cap. This needs a separate decision.

## Verify before any later apply

1. Klaviyo Preview at desktop, mobile and 320px, on both Main and Thank You steps (the mockup is not a substitute).
2. Reuse the v5 script safeguards (fresh GET, IDs pinned, Live byte-identical, exact leaf allowlist now nine leaves, backup + SHA-256, exclusive-create). Do not reuse its exact-diff list unchanged.
3. Publishing remains a separate, explicitly approved step.
