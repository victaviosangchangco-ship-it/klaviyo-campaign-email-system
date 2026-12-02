# RDD Black Friday 2026 — V2 Design Comparison Report

**Date:** 2026-10-15
**Author:** Victavios (AI-assisted)
**File:** `Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-BF2026-Design-Concept-v2.html`

---

## 1. Weekly Reference Used

**Primary:** `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-43-draft-v3.html` (588 lines, brochure holders campaign — the most recent and most polished RDD weekly)

**Cross-reference:** `Brands/RDD/Campaigns/Weekly/Output/RDD-2026-37.html` (approved output, projector screens)

The v2 design was rebuilt from the RDD-2026-43 weekly reference, preserving its exact section architecture, CSS, typography, colour tokens, and component patterns.

---

## 2. Sections Preserved from Weekly (Identical Architecture)

| Section | Weekly Source | V2 Status |
|---------|-------------|-----------|
| CSS head (client resets, responsive, dark mode) | Lines 1–162 of RDD-2026-43 | Preserved — identical selectors and breakpoints, plus BF-specific mobile classes |
| Orange header bar + centered logo + dark mode swap | Lines 177–187 | Preserved — identical markup, same logo URLs, same dm-logo-light/dark classes |
| Introduction with orange accent bar + H1 + body | Lines 195–207 | Preserved — same accent bar (40px × 3px), 32px/700 H1, 15px/1.6 body paragraph |
| Category header (rounded `#f2f1ee` bg, pill badge) | Lines 234–256 | Preserved — same border-radius, padding, layout; "In Stock" changed to "BF Sale" |
| Product card architecture | Lines 258–499 | Preserved — identical: brandmark → 200px image → 57px name → 34px desc → orange price badge |
| Product grid panel (`#f2f1ee` bg, 2-col layout) | Same lines | Preserved — same `.pc` class, 50% width, 6px padding, identical card borders/shadows |
| CTA bridge on `#f8f8f8` | Lines 501–517 | Preserved — same bg, Trebuchet MS 26px/800 heading, VML pill button |
| Trust strip on `#f2f1ee` | Lines 519–545 | Preserved — identical 4 items, same Unicode glyphs, same copy |
| Footer on `#ece9e3` | Lines 547–579 | Preserved — identical contact block, social icons, company info, compliance links |

---

## 3. BF-Specific Elements Introduced

| Element | Design Treatment | Notes |
|---------|-----------------|-------|
| **Hero section** | Dark `#1a1a1a` background with `#f47c20` orange eyebrow label, white 38px headline, light grey subtitle, orange pill CTA | Replaces weekly's full-width image hero. Matches weekly hero proportions (~600×300 visual area). Restrained text treatment pending approved artwork. |
| **BF eyebrow** | "BLACK FRIDAY 2026" — 11px uppercase, 2.5px tracking, `#f47c20` | Minimal, branded — not oversized or repetitive |
| **Promo code panel** | Compact dashed-border section on `#fef7f0` background, 28px Courier code, orange colour | NOT full-bleed or oversized. Uses weekly's rounded panel pattern (`border-radius:10px`). Promo code RDDBF26 is placeholder pending Bruce. |
| **Multi-category structure** | 3 categories (Display Solutions, Ergonomic Solutions, Presentation & Office) each with own header + 4 product slots | Reuses weekly's category header + product grid pattern exactly. |
| **Category badge** | "BF Sale" orange pill (same as weekly "In Stock" badge, different text) | Consistent styling — not excessive or repeated within cards |
| **Hero CTA** | "Shop Black Friday" orange pill button with VML fallback | Same button architecture as weekly |

---

## 4. Key Differences from V1

| Aspect | V1 | V2 |
|--------|----|----|
| **Source** | Built from generic email template | Rebuilt from approved RDD-2026-43 weekly reference |
| **Header** | Orange bar with logo (similar) | Identical to weekly header (same markup) |
| **Hero** | Large black text-only block, oversized | Dark hero with restrained proportions matching weekly |
| **Promo code** | Oversized coupon section dominating layout | Compact inline panel using weekly design language |
| **Product cards** | Grey placeholder boxes with visible "[Product Name Pending]" labels | Clean card slots using exact weekly card architecture — subtle placeholder, no visible pending labels |
| **Category headers** | Multiple repetitive boxed headers with BF SALE badges | Weekly-style rounded headers with single subtle "BF Sale" pill |
| **Trust strip** | Trust strip present but different styling | Identical to weekly trust strip |
| **Footer** | Similar but slightly different structure | Identical to weekly footer |
| **Wrapper** | Used deprecated `<center>` tag | Proper `<table width="100%">` + MSO ghost table |
| **CSS** | Separate CSS set | Same CSS as weekly with minimal BF additions |
| **Visual quality** | "Generic and unfinished" (user feedback) | Matches weekly campaign premium quality |

---

## 5. Structural Validation

| Check | Result |
|-------|--------|
| `<table>` open/close | 48 / 48 — balanced |
| `<tr>` open/close | 84 / 84 — balanced |
| `<td>` open/close | 95 / 95 — balanced |
| Duplicate `role` attributes | 0 |
| `localhost`/dev URLs | 0 |
| File size | ~46KB (well under 102KB Gmail clip threshold) |
| `role="article"` on outer wrapper | Present |
| MSO ghost tables | Present (outer container) |
| `{% unsubscribe_link %}` | Present |
| `color-scheme: light dark` | Present |
| Dark mode selectors | `.dm-bg` + `[data-ogsc]` present |
| Preheader text | Present, non-empty |
| "NOT FOR CUSTOMER SENDING" | Present (HTML comment) |

---

## 6. What Remains Pending

| Item | Owner | Required Before |
|------|-------|----------------|
| Approved BF hero artwork | Design / Regine | Replace text hero with designed banner image |
| Bruce's SKU list (BF2026SKUlist.xlsx) | Bruce | Populate real products, prices, images in card slots |
| Confirmed promo code and discount | Bruce / BigCommerce | Validate RDDBF26 code and discount amount |
| Product count expansion | Post-SKU | Expand from 8 template slots to 10–16 real products |
| Early access variant messaging | Content | 21 Nov send variant with different CTA/copy |

---

## 7. What Requires Manual Visual Inspection

1. **Hero section proportions** — verify the text-based hero feels visually balanced at 600px and on mobile (the dark-on-brand ratio)
2. **Promo code panel sizing** — confirm the compact dashed-border treatment is prominent enough without dominating
3. **Category header spacing** — verify 30px top padding between categories provides sufficient visual separation
4. **Product card placeholder appearance** — confirm the subtle `#f9f8f6` placeholder areas look clean (not like broken images)
5. **Mobile stacking** — verify 3 category sections + 8 product cards don't create excessive scroll length
6. **Dark mode rendering** — check `.dm-bg` / `[data-ogsc]` treatment on hero dark section (dark-on-dark)
7. **Overall brand recognition** — confirm the email "feels like a premium RDD weekly campaign with a Black Friday overlay"

---

_Report generated 2026-10-15. RDD v2 only — SS and SC v2 awaiting visual approval of this design approach._
