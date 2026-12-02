# BF2026 Phase 2A — Design Review Report

**Date:** 2026-10-15
**Author:** Victavios (AI-assisted)
**Phase:** 2A — Email Template Design & Preparation
**Status:** Design concepts complete — 3 structural defects fixed 2026-10-15, pending Bruce's review

---

## 1. Deliverables Summary

| # | Deliverable | Status | Location |
|---|-------------|--------|----------|
| A | RDD BF design concept | Complete | `Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-BF2026-Design-Concept-v1.html` |
| B | SS BF design concept | Complete | `Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-BF2026-Design-Concept-v1.html` |
| C | SC BF design concept | Complete | `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-Design-Concept-v1.html` |
| E | Bruce's decisions log | Complete | `Black-Friday-2026/Planning/Bruce-Latest-Decisions.md` |
| F | Design review report | This document | `Black-Friday-2026/Reports/BF2026-Phase-2A-Design-Review.md` |

---

## 2. Brand Design Compliance Matrix

### RDD — Retail Display Direct

| Element | Brand Standard | Concept Implementation | Match? |
|---------|---------------|----------------------|--------|
| Accent colour | `#f47c20` (orange) | `#f47c20` | Yes |
| Button radius | 28px pill (CTA), 4px (price) | 28px CTA, 4px price badge | Yes |
| Font stack | Arial, Helvetica, sans-serif | Arial, Helvetica, sans-serif | Yes |
| Logo | Centered on orange header | Centered on `#f47c20` bar | Yes |
| Card style | White, 6px radius, `#e9e7e2` border, shadow | White, 6px radius, border, shadow | Yes |
| Section bg | `#f2f1ee` | `#f2f1ee` | Yes |
| Text colour | `#2a2e34` | `#2a2e34` | Yes |
| Trust strip | 4 items, monochrome glyphs | 4 items, monochrome glyphs | Yes |
| Dark mode | `.dm-bg` + `[data-ogsc]` | Present | Yes |
| Brandmark | 15px corner mark on cards | Present | Yes |

**BF-specific additions:** Dark hero section (`#1a1a1a`), BF eyebrow label, promo code dashed-border panel, multi-category headers with "BF Sale" badge.

### SS — Safety Sector

| Element | Brand Standard | Concept Implementation | Match? |
|---------|---------------|----------------------|--------|
| Accent colour | `#e11b22` (red) | `#e11b22` | Yes |
| Button radius | 0px (sharp corners) | 0px | Yes |
| Heading weight | 800 / Arial Black | 800 / Arial Black | Yes |
| Text transform | Uppercase CTAs | Uppercase | Yes |
| Logo | Left-aligned, bottom border | Left-aligned, `#ececec` border | Yes |
| Page bg | `#f0f0f0` | `#f0f0f0` | Yes |
| Card style | `#e6e6e6` border, 12px radius | 12px radius, `#e6e6e6` border | Yes |
| Price display | Plain red text (not button) | `font-size:17px; font-weight:800; color:#e11b22` | Yes |
| Trust strip | White cards, red-bordered circular glyphs | Present | Yes |
| Dark mode | Forces white bg / black text | `.dm-bg{#ffffff}; .dm-text{#000000}` | Yes |
| Column layout | Cerberus hybrid `div.col-2` | MSO ghost tables + inline-block | Yes |

**BF-specific additions:** Dark hero (`#1a1a1a`), black category headers, red coupon panel (full-bleed `#e11b22`), contact card.

### SC — SectorCare

| Element | Brand Standard | Concept Implementation | Match? |
|---------|---------------|----------------------|--------|
| Accent colour | `#3d7a94` (teal) | `#3d7a94` | Yes |
| Button radius | 4px | 4px | Yes |
| Heading font | Georgia, 'Times New Roman', serif | Georgia, serif | Yes |
| Body font | 'Helvetica Neue', Helvetica, Arial, sans-serif | Present | Yes |
| Logo | Left-aligned on teal header | Left-aligned on `#3d7a94` | Yes |
| Page bg | `#f2f2f0` | `#f2f2f0` | Yes |
| Section bg | `#f5f1ea` | `#f5f1ea` | Yes |
| Card style | `#e6e0d6` border, 8px radius, shadow | Present | Yes |
| Footer bg | `#f0ebe4` | `#f0ebe4` | Yes |
| Trust strip | Bordered cards, teal glyphs on `#f5f1ea` circles | Present | Yes |
| Dark mode | `.dm-bg` + `[data-ogsc]` | Present | Yes |
| Brandmark | 15px corner mark on cards | Present | Yes |
| Body text size | 16px (accessibility) | 16px | Yes |
| Eyebrow text | Uppercase teal | Present | Yes |
| NDIS mention | Yes | "NDIS participants welcome" | Yes |

**BF-specific additions:** Deeper teal hero (`#2c5e72`), serif BF headline, white hero CTA (inverted contrast), teal border promo code panel, gentle "gift for a loved one" messaging.

---

## 3. Email Safety Contract Compliance

All three concepts verified against `Standards/email-safety-contract.md`:

| Rule | RDD | SS | SC |
|------|-----|----|----|
| No `<table>` inside `<a>` | Pass | Pass | Pass |
| `role="presentation"` on layout tables | Pass | Pass | Pass |
| `bgcolor` on both `<table>` and `<td>` | Pass | Pass | Pass |
| Six-digit hex only | Pass | Pass | Pass |
| Font restated on every text `<td>` | Pass | Pass | Pass |
| `{% unsubscribe_link %}` (URL-only tag) | Pass | Pass | Pass |
| No nested anchors | Pass | Pass | Pass |
| No `display:block` on image-wrapping `<a>` | Pass | Pass | Pass |
| `role="article" aria-roledescription="email" lang="en"` | Pass | Pass | Pass |
| Full-width wrapper `<table>` (Gmail) | Pass | Pass | Pass |
| MSO ghost tables for Outlook | Pass (outer+inner) | Pass (outer) | Pass (outer) |
| No duplicate `role` attributes | Pass | Pass | Pass |
| Responsive `.pc` stacking at 600px | Pass | Pass | Pass |
| Fixed-height reset on mobile | Pass | Pass | Pass |
| Tap targets >= 44px | Pass | Pass | Pass |
| `color-scheme: light dark` meta | Pass | Pass | Pass |
| Dark mode classes + `[data-ogsc]` | Pass | Pass | Pass |
| No `localhost` / placeholder URLs | Pass | Pass | Pass |
| Preheader present, single line | Pass | Pass | Pass |

---

## 4. Product & SKU Protection Compliance

| Check | Status |
|-------|--------|
| No real product names used | Pass — all "[Product Name Pending]" |
| No real prices used | Pass — all "[Price Pending]" |
| No real SKUs referenced | Pass — none present |
| No real product images used | Pass — placeholder boxes only |
| No fabricated product descriptions | Pass — all "[Description pending approved SKU list]" |
| No discount amounts stated | Pass — all "[DISCOUNT PENDING BRUCE'S REVIEW]" |
| No promo codes stated | Pass — all "[CODE PENDING]" |
| Clear placeholder labelling | Pass — visible in every section |
| "NOT FOR CUSTOMER SENDING" watermark | Pass — HTML comment at top of each file |

---

## 5. Structural Architecture Review

Each concept reuses its brand's proven weekly campaign architecture:

- **Container:** 600px fluid (`width:100%; max-width:600px`)
- **Product grid:** 2-column fixed-height card layout (`.pc` class, stacks on mobile)
- **Hero:** Text-based placeholder (designed banner artwork pending)
- **VML buttons:** Outlook-safe bulletproof buttons (RDD pill, SS sharp, SC rounded)
- **Footer:** Klaviyo merge tags, privacy links, company identity
- **No new structural HTML invented** — assembled from approved patterns

---

## 6. Differentiation Between Brands

| Dimension | RDD | SS | SC |
|-----------|-----|----|----|
| Tone | Promotional, multi-brand showcase | Professional, business-focused | Gentle, supportive, gift-oriented |
| Hero mood | Dark luxury + orange pop | Dark industrial + red authority | Warm teal + elegant serif |
| Headline | "BLACK FRIDAY. MORE WAYS TO DISPLAY." | "SAFER SPACES. SMARTER CHOICES." | "Thoughtful Care. Everyday Comfort." |
| Categories shown | Display, Ergonomic, Presentation | Crowd Control, Safety Signage, Industrial | Mobility, Bathroom Safety, Bedroom |
| Promo panel | Dashed-border orange | Full-bleed red | Teal-bordered, rounded |
| Category headers | Beige rounded pill | Black sharp bar | Warm beige rounded |
| CTA language | "Shop the Sale" / "Explore" | "SHOP THE SALE" / "EXPLORE" (uppercase) | "Shop the Sale" / "Explore" (sentence) |

---

## 7. Known Blockers & Dependencies for Phase 2B

| Blocker | Owner | Impact |
|---------|-------|--------|
| SKU list (`BF2026SKUlist.xlsx`) not yet issued | Bruce | Cannot populate real products, prices, images |
| Discount amounts under review | Bruce | Promo code sections remain placeholder |
| Promo code names proposed but unconfirmed | Bruce / BigCommerce | Cannot validate codes |
| Hero banner artwork not yet created | Design / Regine | Hero sections use text placeholders |
| Revised playbook may change structure | Bruce | Template structure may need revision |
| SC product direction evolving | Bruce | Categories may shift (new products first, then shower chairs etc.) |

---

## 8. Recommendations

1. **Hero artwork:** Commission BF hero banners per brand. Each concept has a text-based hero placeholder that can be swapped for a designed image with no structural changes.
2. **Product count:** Current concepts show 2 placeholders per category (6 total per brand). Production templates should expand to 8-12 products per the playbook when SKU list arrives.
3. **Early access variant:** Each template will need an early-access version (21 Nov send) with different CTA and messaging. The base structure supports this with copy changes only.
4. **SC gift-guide variant:** The 24 Nov SC send is a "gift guide + BF code" — consider a slightly warmer layout with gift-wrapping messaging for that variant.
5. **Test across clients:** Once real content is populated, test on Gmail (web + Android + iOS), Apple Mail (desktop + iPhone), and Outlook before Klaviyo import.

---

## 9. Defect Fixes Applied (2026-10-15)

Three structural HTML defects identified during code-level QA were fixed with zero design changes.

| # | Defect | File(s) | Fix | Verified |
|---|--------|---------|-----|----------|
| 1 | Broken SC logo URL — word "tried" injected into image hash | SC | Replaced with approved logo URL from shipped `SC-2026-32.html` (`XAUdQX/images/f7015926-...`) | Yes — tag balance, URL syntax |
| 2 | Duplicate `role` attribute (`role="presentation"` + `role="article"` on same element) | RDD, SS, SC | Removed `role="presentation"` from outer wrapper; outer table now correctly has only `role="article"` | Yes — 0 duplicate role attrs in all 3 files |
| 3 | RDD missing Gmail outer wrapper `<table>` — used deprecated `<center>` instead | RDD | Replaced `<center>` with `<table width="100%" bgcolor="#ffffff" role="article">` + MSO ghost table, matching SS/SC pattern | Yes — tag balance, MSO conditionals paired |

**Post-fix validation:**
- All tags balanced (table, tr, td, div, a) across all three files
- Zero duplicate `role` attributes
- No structural `<center>` wrapper elements remaining (only VML button centers in MSO conditionals)
- File sizes: RDD 44KB, SS 36KB, SC 40KB (all under 102KB Gmail clip threshold)
- No design, content, or styling changes made

---

## 10. Phase 2A Completion Statement

Phase 2A deliverables are complete. All three brand design concepts:
- Follow each brand's established design system exactly
- Use only placeholder content (no real products, prices, or promo codes)
- Comply with the email safety contract
- Reuse proven structural architecture (no new HTML patterns)
- Are clearly marked as internal design concepts, not for customer sending

**Phase 2B should not begin until Bruce provides the approved SKU list and confirms discount amounts.**

---

_Report generated 2026-10-15. Phase 2A only — no Klaviyo, Lark, or live deployment actions taken._
