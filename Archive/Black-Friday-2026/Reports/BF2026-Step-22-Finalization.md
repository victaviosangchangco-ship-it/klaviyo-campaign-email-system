# BF2026 — Step 22: October 27 Warm-Up Campaign Finalization

**Date:** 2026-10-16
**Status:** STOPPED — AWAITING APPROVAL

---

## 1. RDD-2026-44 — Hero Creative Brief

### Campaign Context

| Field | Value |
|-------|-------|
| **Campaign** | RDD-2026-44 — "Stay Organised with Cork & Pin Boards" |
| **Send date** | 2026-10-21 (calendar) — warm-up carrier for BF 2026 |
| **Subject** | Organise Your Workspace & Save 10% |
| **CTA target** | `https://www.retaildisplaydirect.com.au/cork-board-pinboard/` |
| **Products** | 6 verified (category limitation) |
| **BF teaser** | Present (line 370-378 of v1) |
| **Draft** | `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-44-draft-v1.html` |

### Hero Banner Creative Brief

**Deliverable:** 600 x 335px hero banner (1200 x 670px @2x recommended)

| Spec | Requirement |
|------|-------------|
| **Format** | JPEG, <200KB, email-optimised |
| **Palette** | Orange `#f47c20` accent, dark text `#2a2e34`, white/light background |
| **Alt text** | "Stay organised with cork and pin boards from Retail Display Direct" |
| **CTA link** | `https://www.retaildisplaydirect.com.au/cork-board-pinboard/` |
| **Headline** | **Cork & Pin Boards** |
| **Supporting copy** | *Organise your workspace* or *Wall-mounted & freestanding options* |

### Approved Source Product Images (All BigCommerce, HTTP 200 verified)

Use these four genuine product photos as source material. Do not substitute with stock photography.

| # | Product | BigCommerce Image URL | Notes |
|---|---------|----------------------|-------|
| 1 | Corkboard 1200x900mm | `https://cdn11.bigcommerce.com/s-ugqmr0qfvf/products/896/images/3117/CORK1290__03192.1710726541.500.750.jpg?c=2` | Clean wall-mounted cork board. Best hero lead. |
| 2 | Corkboard 1500x900mm | `https://cdn11.bigcommerce.com/s-ugqmr0qfvf/products/897/images/8740/CORK1590__040061__66957.1786330719.500.750.jpg?c=2` | Larger variant, similar angle. |
| 3 | Whiteboard/Corkboard Combo 1200x900mm | `https://cdn11.bigcommerce.com/s-ugqmr0qfvf/products/1018/images/3169/COMBI__35304.1777048652.500.750.jpg?c=2` | Dual-function board showing both surfaces. |
| 4 | Freestanding Pinboard Grey | `https://cdn11.bigcommerce.com/s-ugqmr0qfvf/products/1301/images/3085/MOBILE_PINBOARD_GREY__90605.1655701910.500.750.jpg?c=2` | Mobile pinboard on castors, adds variety. |

### Recommended Composition

- Composite of 2-3 products on a clean white/light background
- "Cork & Pin Boards" as primary text with orange `#f47c20` accent
- Products arranged naturally (per RDD hero pattern), not a collage grid
- Subtle orange accent bar or element consistent with RDD brand header

### RDD HTML Hero Insertion Point

The hero lives at line 167 of `RDD-2026-44-draft-v1.html`:

```html
<img src="https://assets-rdd.vercel.app/Replace_product_in_design_template_202608162013.jpeg"
     alt="Stay organised with cork and pin boards from Retail Display Direct"
     width="600" height="335" ... />
```

**Replace the `src` value only** with the final hero's hosted URL (ImageKit or Vercel). All
other attributes (alt, width, height, classes, wrapping link) are already correct.

### Fallback Option

If hero artwork cannot be produced before October 24, remove the entire hero table
(lines 165-169) and let the heading at line 175 carry the visual weight. This matches
the SS template pattern which uses no hero image.

---

## 2. SS-2026-39 — Final QA (Bike Rack Excluded)

### Stock Concern

Step 21 flagged **Bike Rack Galvanized Circular** (product 562) at stock level **1**.

**NOTE:** BigCommerce API stock verification was blocked by auto-mode permission during this
session. The stock level of 1 was last verified in Step 21 (2026-10-15). Given stock = 1 is
too low for a campaign send (risk of overselling), the product has been removed from v3
regardless of whether stock has changed since yesterday.

### v3 Changes (from v2)

| Change | Detail |
|--------|--------|
| **Bike Rack removed** | Product card for Bike Rack Galvanized Circular (AUD $132.00) deleted |
| **Grid restructured** | Key Safe + Indoor Convex Mirror now pair (row 6); Wall Cigarette Bins + Cable Protector Drop-Over pair (row 7); Skateboard Deterrent centred solo (row 8, `center-half` class) |
| **Preview text updated** | "16 products" → "15 products" |
| **Category header updated** | "16 products across 13 categories" → "15 products across 12 categories" |

### v3 Product Grid (15 products, 8 rows)

| Row | Left | Right |
|-----|------|-------|
| 1 | Surface Mounted Safety Bollard 900mm ($61.69) | Safety Convex Mirror 450mm ($52.49) |
| 2 | Expandable Barrier 3 Metre ($124.02) | Retractable Belt Barrier Post Black/Red ($32.90) |
| 3 | A Frame Sign Sandwich Board 900x600 ($91.20) | Cable Protector 2 Channel ($42.34) |
| 4 | Rubber Wheel Stop 1650mm ($45.00) | Lockable Notice Board 4xA4 ($174.42) |
| 5 | Rubber Speed Hump 250mm Module ($11.75) | Anti Slip Stair Nosing 10mm ($28.35) |
| 6 | Key Safe Lock Box Wall Mounted ($12.21) | Indoor Convex Mirror 450mm ($58.81) |
| 7 | Wall Cigarette Bins ($95.92) | Cable Protector Drop-Over ($15.82) |
| 8 | Skateboard Deterrent ($5.09) | *(centred solo)* |

### v3 Verification

| Check | Result |
|-------|--------|
| **File** | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v3.html` |
| **Product count** | 15 (verified: 15 price buttons) |
| **Bike Rack references** | 0 (grep confirmed) |
| **BF teaser** | Present in footer (unchanged) |
| **Structure lock** | Compliant — only product card removal, no architecture changes |
| **Preview text** | Updated to 15 products |
| **Category header** | Updated to 15 products across 12 categories |
| **All other products** | Unchanged from v2 (all verified HTTP 200 in Step 21) |

### Screenshots

**Not rendered.** Desktop/mobile screenshot rendering requires browser automation which is
outside the current session's tool permissions. Recommend opening `SS-2026-39-draft-v3.html`
in a browser to visually verify:

1. Row 6 (Key Safe + Indoor Convex Mirror) renders as a clean 2-column pair
2. Row 7 (Wall Cigarette Bins + Cable Protector Drop-Over) renders correctly
3. Row 8 (Skateboard Deterrent) renders as a centred half-width card on desktop, full-width on mobile
4. No empty card slots or broken layout

---

## 3. SectorCare — Information Request

**SC has no Lark calendar configuration and only one historical calendar entry (SC-2026-32,
Aug 12, Bath Aids). To identify SC's next approved weekly campaign, the following is needed:**

1. **SC's October 27 – November 8 send schedule** — which campaign ID and send date?
2. **Product education topic** — what product category should SC's warm-up feature?
3. **SC Lark Base connection details** (optional, for automated resolution):
   - Lark Base appToken (27 chars)
   - tableId
   - viewId (optional)

**Per BF Playbook:** SC receives no BF teaser in the warm-up period — its carrier is the normal
weekly send, unmodified. But we need to know WHICH weekly send falls in the warm-up window to
verify products and confirm scheduling.

**Available SC templates:** SC-2026-32.html (Bath Aids) is the most recent approved output.

---

## 4. Approval Readiness

| Brand | Draft | Version | Products | Bike Rack | BF Teaser | Hero | Ready? |
|-------|-------|---------|----------|-----------|-----------|------|--------|
| **RDD** | `RDD-2026-44-draft-v1.html` | v1 | 6/6 OK | N/A | Correct | **PLACEHOLDER** | **No** — hero needed |
| **SS** | `SS-2026-39-draft-v3.html` | **v3** | **15/15 OK** | **Removed** | Correct | N/A (text heading) | **Yes** — pending visual check |
| **SC** | N/A | — | — | — | — | — | **Blocked** — no schedule |

---

## 5. Remaining Dependencies Before October 24

| # | Brand | Dependency | Owner | Deadline | Severity |
|---|-------|-----------|-------|----------|----------|
| 1 | **RDD** | Hero artwork per creative brief above | Victavios / design | Oct 22 (2 days buffer) | **High** |
| 2 | **RDD** | Hero image hosting (ImageKit upload + URL insertion) | Victavios | Oct 23 | High |
| 3 | **RDD** | 6 products vs 10 minimum — accept or add complementary | Victavios | Oct 22 | Medium |
| 4 | **SS** | Visual browser check of v3 grid layout | Victavios | Oct 20 | Medium |
| 5 | **SS** | Re-verify remaining 15 product stock levels (API blocked) | Victavios | Oct 24 (send day) | Medium |
| 6 | **SC** | Provide SC campaign schedule for warm-up window | Victavios | Oct 20 | **Blocker** |
| 7 | **All** | .env key verification (SS key `...cd8f`, SC key `...92b6`) | Victavios | Before any Klaviyo draft | Medium |

---

## 6. Recommended Next Steps

1. **Immediate:** Open `SS-2026-39-draft-v3.html` in browser and verify layout after Bike Rack removal
2. **By Oct 22:** Create RDD hero artwork using the four source images above, host via ImageKit
3. **By Oct 22:** Decide on RDD product count (6 as-is, or expand to complementary products)
4. **By Oct 22:** Provide SC schedule information
5. **By Oct 23:** Insert hosted hero URL into RDD draft (creates v2), final QA pass
6. **By Oct 24:** Klaviyo draft creation for both RDD and SS (after explicit approval)

---

## 7. What Was NOT Done (Per Rules)

- No live Klaviyo campaigns created, modified, scheduled, or sent
- No Lark calendar records created, updated, or deleted
- No products invented — all from prior BigCommerce verification
- No prices invented — all from prior BigCommerce API data
- No changes to November BF master templates
- No changes to approved Output/ files
- v2 draft preserved — v3 is a new file
- BigCommerce API stock check attempted but blocked by auto-mode permissions

**STOPPED.** SS-2026-39-draft-v3 ready for visual approval (Bike Rack removed, 15 products,
grid restructured). RDD-2026-44 hero creative brief prepared with exact source images.
SC remains blocked pending schedule information. No live changes made.

---

_Step 22 complete 2026-10-16. SS draft v3 created: Bike Rack Galvanized Circular removed
(stock 1), grid restructured to 15 products in 8 rows (7 pairs + 1 centred solo), counts
updated. RDD hero creative brief prepared with 4 verified BigCommerce product image sources
and exact HTML insertion point. SC information request prepared._
