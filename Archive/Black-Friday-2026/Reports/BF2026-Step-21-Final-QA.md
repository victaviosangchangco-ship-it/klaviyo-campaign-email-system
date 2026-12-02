# BF2026 — Step 21: October 27 Warm-Up Draft Final QA

**Date:** 2026-10-15
**Status:** STOPPED — QA COMPLETE, AWAITING APPROVAL

---

## 1. RDD-2026-44 — Cork & Pin Boards

### Product Verification (All 6 confirmed)

| # | Product | Price | Stock | Image URL | Page URL | Status |
|---|---------|-------|-------|-----------|----------|--------|
| 1 | Corkboard & Pinboard 1200x900mm | $70.25 | 88 | `CORK1290__03192...jpg` | `/Pinboard-for-sale-in-1200x900mm/` | 200 OK |
| 2 | Corkboard & Pinboard 1500x900mm | $100.86 | 59 | `CORK1590__040061__66957...jpg` | `/cork-notice-board-for-sale-1500x900mm/` | 200 OK |
| 3 | Whiteboard & Corkboard 1200x900mm | $65.20 | 38 | `COMBI__35304...jpg` | `/whiteboard-and-corkboard-1200x900mm/` | 200 OK |
| 4 | Corkboard & Pinboard 900x600mm | $30.05 | 54 | `CORK1290__48184...jpg` | `/corkboard-and-pinboard-for-sale-900x600mm/` | 200 OK |
| 5 | Whiteboard & Corkboard 900x600mm | $32.38 | 46 | `COMBI__90754...jpg` | `/whiteboard-and-corkboard-for-sale-sydney/` | 200 OK |
| 6 | Freestanding Pinboard 1500x1200mm Grey | $215.05 | 21 | `MOBILE_PINBOARD_GREY__90605...jpg` | `/freestanding-pinboard-1500x1200mm-grey/` | 200 OK |

**All 9 unique image URLs: HTTP 200** (6 products + 2 logos + 1 brandmark)
**All 9 unique page links: HTTP 200** (6 products + homepage + category + privacy)

### Hero Image Status: PLACEHOLDER — Needs Replacement

Current hero: `https://assets-rdd.vercel.app/Replace_product_in_design_template_202608162013.jpeg`
- **HTTP status:** 200 (the image file exists and loads)
- **Problem:** This is the W37 Projector Screens template hero — not related to Cork & Pin Boards
- **The filename itself says "Replace_product_in_design_template"** — it was always a placeholder

### Hero Artwork Brief

**Requirements for RDD-2026-44 hero banner:**

| Spec | Value |
|------|-------|
| **Dimensions** | 600 x 335px (1200 x 670px @2x recommended) |
| **Format** | JPEG, compressed for email (<200KB) |
| **Theme** | Cork & Pin Boards — office/workplace organisation |
| **Brand palette** | Orange #f47c20 accent, dark text #2a2e34, white background |
| **CTA link target** | `https://www.retaildisplaydirect.com.au/cork-board-pinboard/` |
| **Alt text** | "Stay organised with cork and pin boards from Retail Display Direct" |

**Recommended hero composition using genuine product images:**

The following BigCommerce product photos are available as source material. All are verified
HTTP 200 with correct image content:

1. **Corkboard 1200x900mm** — `https://cdn11.bigcommerce.com/s-ugqmr0qfvf/products/896/images/3117/CORK1290__03192.1710726541.500.750.jpg?c=2`
   Clean wall-mounted cork board, straight-on product shot. Best for hero lead.

2. **Corkboard 1500x900mm** — `https://cdn11.bigcommerce.com/s-ugqmr0qfvf/products/897/images/8740/CORK1590__040061__66957.1786330719.500.750.jpg?c=2`
   Larger cork board variant, similar angle.

3. **Whiteboard/Corkboard Combo 1200x900mm** — `https://cdn11.bigcommerce.com/s-ugqmr0qfvf/products/1018/images/3169/COMBI__35304.1777048652.500.750.jpg?c=2`
   Dual-function board showing both whiteboard and cork surfaces.

4. **Freestanding Pinboard Grey** — `https://cdn11.bigcommerce.com/s-ugqmr0qfvf/products/1301/images/3085/MOBILE_PINBOARD_GREY__90605.1655701910.500.750.jpg?c=2`
   Mobile pinboard on castors — adds variety to a product composite.

**Suggested approach:** Composite of 2-3 product images on a clean background with the
heading "Cork & Pin Boards" and an orange #f47c20 accent element. The RDD hero pattern
(from prior approved campaigns) uses a full-width banner with products arranged naturally,
not a collage grid.

**Alternative:** If hero artwork cannot be produced before October 24, the draft can ship
with a text-only heading (remove the hero `<img>` section entirely, let the heading carry
the visual weight). This matches the SS template pattern, which has no hero image.

### RDD Draft Status

| Check | Result |
|-------|--------|
| File | `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-44-draft-v1.html` (407 lines) |
| Products | 6/6 verified, all in stock, all images 200, all links 200 |
| BF teaser | Present, correct copy, correct placement (line 370-378) |
| Structure lock | Compliant — all architecture from RDD-2026-37 |
| Dark mode | dm-bg, dm-text, dm-logo classes preserved |
| Responsive | pc, mp, hh, tap, pricebtn, trust-card classes preserved |
| MSO conditionals | CTA VML roundrect preserved |
| Footer | Unsubscribe + Privacy Policy + Manage Preferences |
| Hero | **PLACEHOLDER** — blocker for final approval |
| Product count | 6 (below 10 minimum — category limitation, not a draft defect) |
| **Ready for approval?** | **No** — needs hero replacement or removal |

---

## 2. SS-2026-39 — Halloween Workplace Safety Refresh

### Image Verification Results (v1 → v2)

**v1 had 14 broken product images** (truncated URLs missing filenames) and **6 broken
product page links** (incorrect URL slugs). All corrected in v2 using verified BigCommerce
API data.

| # | Product | v1 Image | v2 Image | v1 Link | v2 Link |
|---|---------|----------|----------|---------|---------|
| 1 | Surface Mounted Safety Bollard 900mm | OK | OK | OK | OK |
| 2 | Safety Convex Mirror 450mm | **404** | 200 | **404** | 200 |
| 3 | Expandable Barrier 3 Metre | OK (old filename) | 200 (updated) | **404** | 200 |
| 4 | Retractable Posts Black/Red | **404** | 200 | **404** | 200 |
| 5 | A Frame Sign Sandwich Board | **404** | 200 | **404** | 200 |
| 6 | Cable Protector 2 Channel | **404** | 200 | OK | OK |
| 7 | Rubber Wheel Stop 1650mm | **404** | 200 | OK | OK |
| 8 | Lockable Notice Board 4xA4 | **404** | 200 | **404** | 200 |
| 9 | Rubber Speed Hump 250mm Module | **404** | 200 | **404** | 200 |
| 10 | Anti Slip Stair Nosing 10mm | **404** | 200 | **404** | 200 |
| 11 | Key Safe Lock Box Wall Mounted | **404** | 200 | OK | OK |
| 12 | Bike Rack Galvanized Circular | **404** | 200 | OK | OK |
| 13 | Indoor Convex Mirror 450mm | **404** | 200 | OK | OK |
| 14 | Wall Cigarette Bins | **404** | 200 | OK | OK |
| 15 | Cable Protector Drop-Over | **404** | 200 | OK | OK |
| 16 | Skateboard Deterrent | **404** | 200 | **404** | 200 |

**v2 verification: ALL 36 URLs return HTTP 200** (18 images + 18 links)

### Additional Fix: HTML Attribute Quoting

v2 also fixed 14 missing closing `"` on `src` attributes (caused by the truncated URL
pattern in v1). All `src` attributes now properly quoted.

### SS Draft Status

| Check | Result |
|-------|--------|
| File | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v2.html` (543 lines) |
| Products | 16/16 verified, all in stock, all images 200, all links 200 |
| Low stock flag | Bike Rack Galvanized Circular — stock 1 (consider swap) |
| BF teaser | Present, correct copy, correct placement (footer, 14px #6f6f6f) |
| Structure lock | Compliant — all architecture from SS-2026-32 |
| Header | Red #e11b22, left-aligned logo |
| Card style | 0px radius, black #000000 price buttons, #fbeaea panels |
| Dark mode | dm-bg, dm-text, dm-logo-light/dark classes preserved |
| Responsive | All SS mobile classes preserved |
| MSO conditionals | CTA VML roundrect preserved |
| Footer | Black #000000, Unsubscribe + Privacy Policy |
| Theme | Halloween Workplace Safety Refresh |
| **Ready for approval?** | **Yes** — pending low-stock Bike Rack decision |

---

## 3. Visual QA Checklist

### Desktop (600px width)

| Check | RDD-2026-44 (v1) | SS-2026-39 (v2) |
|-------|-------------------|-----------------|
| Header bar colour | #f47c20 orange | #e11b22 red |
| Logo placement | Centred | Left |
| Hero | Placeholder (W37) — **BLOCKER** | N/A (text heading) |
| Heading typography | 32px, weight 700, #2a2e34 | 30px, weight 800, #000000 |
| Intro copy | Single para, no repetition of hero | Two paras, actionable |
| Category header pill | "Cork Board & Pinboard" + "In Stock" badge | "Workplace Safety Essentials" + "In Stock" badge |
| Product cards | 2-col grid, 3 rows, 6 products | 2-col grid, 8 rows, 16 products |
| Card border-radius | 6px | 0px |
| Price button colour | #f47c20 orange | #000000 black |
| Price button radius | 4px | 0px |
| CTA button | "Explore the Full Range" — /cork-board-pinboard/ | "Explore the Range" — safetysector.com.au/ |
| Use-case section | 3 items (Offices, Schools, Breakrooms) | N/A |
| Trust strip | 4 cards, RDD warm palette | 4 cards, SS bordered |
| BF teaser | Section, 16px, #2a2e34, #f2f1ee bg | Footer line, 14px, #6f6f6f |
| Footer | Warm #ece9e3, full contact block | Black #000000, minimal |
| Unsubscribe | Present | Present |
| Privacy Policy | Present | Present |

### Mobile (stacking at < 600px)

| Check | RDD | SS |
|-------|-----|-----|
| `.pc` blocks to `width:100%` | Yes (CSS line 107) | Yes (CSS line 107) |
| Product images scale `width:100%` | Yes (CSS line 108) | Yes (CSS line 108) |
| Brandmarks stay 15px | Yes (CSS line 110) | Yes (CSS line 110) |
| Price buttons stay inline | Yes (CSS line 115) | Yes (CSS line 115) |
| Side gutter `.mp` 16px | Yes (CSS line 117) | Yes (CSS line 117) |
| Heading scales to 28px | Yes (CSS line 118) | Yes (CSS line 118) |

### Dark Mode

| Check | RDD | SS |
|-------|-----|-----|
| `.dm-bg` → #111111 | Yes (CSS line 153) | Yes (CSS line 153) |
| `.dm-text` → #ffffff | Yes (CSS line 154) | Yes (CSS line 154) |
| Logo swap (light hidden / dark shown) | Yes | Yes |
| `[data-ogsc]` fallback | Yes (CSS line 158-161) | Yes (CSS line 158-161) |

### Link Verification

| Check | RDD | SS |
|-------|-----|-----|
| No localhost | Confirmed | Confirmed |
| No 127.0.0.1 | Confirmed | Confirmed |
| No placeholder # | Confirmed | Confirmed |
| No empty href | Confirmed | Confirmed |
| All product links → correct brand domain | retaildisplaydirect.com.au | safetysector.com.au |
| Klaviyo unsubscribe tag | Present | Present |

---

## 4. SectorCare Assessment

### What Victavios Needs to Provide

SC has **no Lark calendar configuration** (`config/lark-calendar.json` has entries for RDD
and SS only). The generated JSON has only one SC entry (SC-2026-32, Aug 12, Bath Aids).

**To identify the appropriate SC warm-up carrier, Victavios must provide:**

1. **SC's October 27 – November 8 weekly send schedule** — which campaign ID and send date?
2. **Product education topic** — what product category should SC's warm-up feature?
3. **SC Lark Base connection details** (optional, for future automated resolution):
   - Lark Base appToken
   - tableId
   - viewId (optional)

**Per BF Email Calendar:** SC gets no BF teaser — the carrier is the normal weekly send,
unmodified. But we need to know WHICH weekly send falls in the warm-up window to verify
products and confirm scheduling.

**Available SC templates:** SC-2026-32.html (Bath Aids, most recent approved output) is the
recommended base. SC-2026-W29.html and SC-2026-W30.html are also available.

---

## 5. Corrected Draft File Paths

| Brand | Version | File | Status |
|-------|---------|------|--------|
| **RDD** | v1 | `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-44-draft-v1.html` | Current — hero is placeholder |
| **SS** | v1 | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v1.html` | Superseded by v2 |
| **SS** | **v2** | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v2.html` | **Current** — all URLs verified |

---

## 6. Remaining Blockers

| # | Brand | Blocker | Severity | Owner | Action |
|---|-------|---------|----------|-------|--------|
| 1 | **RDD** | Hero image is placeholder (W37 Projector Screens) | **High** | Victavios / design | Create hero artwork per brief above, or remove hero section |
| 2 | **RDD** | 6 products vs 10 weekly minimum | **Medium** | Victavios | Accept category limitation or add complementary products |
| 3 | **SS** | Bike Rack Galvanized Circular — stock 1 | **Low** | Victavios | Consider swap before send |
| 4 | **SC** | No carrier identified — no Lark config | **Blocker** | Victavios | Provide SC schedule |
| 5 | **SS/SC** | .env key replacements pending | **Medium** | Victavios (manual) | SS key ending `...cd8f`, SC key ending `...92b6` |

---

## 7. Approval Readiness

| Brand | Draft | Products | Images | Links | BF Teaser | Structure | Ready? |
|-------|-------|----------|--------|-------|-----------|-----------|--------|
| **RDD** | v1 | 6/6 OK | 6/6 200 | 6/6 200 | Correct | Locked | **No** — hero placeholder |
| **SS** | **v2** | 16/16 OK | **16/16 200** | **16/16 200** | Correct | Locked | **Yes** (pending Bike Rack decision) |
| **SC** | N/A | N/A | N/A | N/A | N/A | N/A | **No** — blocked |

---

## 8. What Was NOT Done (Per Rules)

- No live Klaviyo campaigns created, modified, scheduled, or sent
- No Lark calendar records created, updated, or deleted
- No products invented — all from live BigCommerce verification
- No prices invented — all from live BigCommerce API
- No changes to BF master templates
- No changes to approved Output/ files
- v1 drafts preserved (not overwritten) — v2 is a new file

**STOPPED.** QA complete. SS-2026-39-draft-v2 is ready for approval (all URLs verified 200).
RDD-2026-44-draft-v1 needs hero artwork before approval. SC remains blocked pending schedule.

---

_Step 21 QA complete 2026-10-15. SS draft corrected: 14 broken image URLs and 8 broken
product links fixed from BigCommerce API data, plus 14 HTML attribute quoting errors
repaired. All 36 SS URLs now verified HTTP 200. RDD draft verified clean (all URLs 200)
but hero remains a placeholder. Hero artwork brief prepared with 4 genuine product image
sources. SC blocked — no Lark calendar config. No live changes made._
