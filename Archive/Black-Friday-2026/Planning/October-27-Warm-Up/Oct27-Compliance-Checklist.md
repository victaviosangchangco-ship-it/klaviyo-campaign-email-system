# October 27 Warm-Up Campaign — Compliance Checklist

**Prepared:** 2026-10-19
**Applies to:** RDD-2026-44, SS-2026-39, SC (unassigned)
**Source:** BF 2026 Playbook v2.1, CLAUDE.md safety rules, BF Email Calendar

---

## 1. Playbook v2.1 Compliance

### BF Teaser Rules (Oct 27 – Nov 8 warm-up)

| Rule | RDD | SS | SC |
|------|-----|----|----|
| Normal weekly cadence maintained | YES | YES | PENDING (no draft) |
| BF teaser is understated, near footer | YES — section before footer | YES — footer line | N/A — NO BF teaser |
| No discount percentage mentioned | CHECK — calendar has PINBOARD10 10% | YES | N/A |
| No BF promo code revealed | YES | YES | N/A |
| No countdown timer | YES | YES | N/A |
| No main BF hero section | YES | YES | N/A |
| No early-access code | YES | YES | N/A |

### Coupon Stacking Rule (v2.1 Change)

| Rule | Status |
|------|--------|
| First-subscription 10% coupon CANNOT stack with EARLY or BF codes | NOTED — this reverses v1.0 which said it CAN stack |
| All BF codes are non-stackable ("cannot be combined with any other code") | NOTED |
| Codes apply ONLY to "Email 15% Code = Y" products | NOTED |

**Action:** Update the October 27 readiness checklist to reflect v2.1's no-stacking rule.

---

## 2. Global Safety Rules (CLAUDE.md §6)

| # | Rule | RDD | SS | SC |
|---|------|-----|----|----|
| 1 | No invented products/prices/SKUs/URLs/images | PASS — all from BigCommerce | PASS — all from BigCommerce | PENDING — no products selected |
| 2 | No send/schedule/activate campaigns | PASS — draft only | PASS — draft only | PASS — no draft exists |
| 3 | Every link live and verified (HTTP 200) | NEEDS RE-VERIFY (Oct 15 data) | NEEDS RE-VERIFY | PENDING |
| 4 | Every product verified on its own page | NEEDS RE-VERIFY | NEEDS RE-VERIFY | PENDING |
| 5 | Brand isolation (correct Klaviyo key/audience/products) | PASS | NEEDS .env key update | NEEDS .env key update |
| 6 | Draft-only Klaviyo (no send) | PASS | PASS | PASS |
| 7 | Separation of duties | PASS — reviewer ≠ author | PASS | PASS |
| 9 | No fabricated products to reach count | PASS — flagged 6/10 shortfall | PASS — 16 products | PENDING |
| 10 | Credentials in .env only | PASS | PASS | PASS |
| 11 | Live product-level stock verification before send | NEEDS DAY-BEFORE CHECK | NEEDS DAY-BEFORE CHECK | PENDING |

---

## 3. Content Rules (CLAUDE.md §9)

| Rule | RDD | SS | SC |
|------|-----|----|----|
| No repeated messaging across sections | CHECK in final draft | CHECK in final draft | PENDING |
| Fresh theme (not recycled) | YES — Cork & Pin Boards | YES — Workplace Safety Refresh | PENDING |
| Preview text non-empty and campaign-specific | YES | YES | PENDING |
| Icons: monochrome outline only | CHECK | CHECK | CHECK |
| Footer: minimalist, unsubscribe + privacy | YES | YES | PENDING |

---

## 4. Brand-Specific Compliance

### RDD

| Check | Status | Detail |
|-------|--------|--------|
| Orange #f47c20 header | PASS (in draft v1) | |
| Logo centred | PASS | |
| Card border-radius 6px | PASS | |
| Price button #f47c20, 4px radius | PASS | |
| Warm footer (#ece9e3) | PASS | |
| Manage Preferences link | PASS (present) | |
| Products from retaildisplaydirect.com.au | PASS | |
| No SC/SS product URLs | PASS | |

### SS

| Check | Status | Detail |
|-------|--------|--------|
| Black/red industrial branding | PASS (in draft) | |
| Logo LEFT-aligned | PASS | |
| Card border-radius 0px | PASS | |
| Price button #000000, 0px radius | PASS | |
| Black footer (#000000) | PASS | |
| Products from safetysector.com.au | PASS | |
| Professional B2B tone | CHECK in copy | |
| No hard-sell language | CHECK in copy | |

### SC

| Check | Status | Detail |
|-------|--------|--------|
| Teal/navy branding | PENDING | |
| Warm, accessible tone | PENDING | |
| No em dashes | PENDING | |
| Products from sectorcare.com.au | PENDING | |
| Poppins typeface (or email fallback) | PENDING | |
| $20 off $200 promo standard (if promo) | N/A — no promo in Oct 27 | |

---

## 5. Pre-Send Verification Checklist

Complete these before each brand's Oct 27 send:

### Day Before Send (Oct 26)

- [ ] **Stock re-verification** — send hero products to Bruce for stock check (v2.1 requirement)
- [ ] **RDD:** Re-verify all 6 cork board products (price, stock, URL, image)
- [ ] **SS:** Re-verify all 16 products; swap Bike Rack (stock 1) and check Wall Cigarette Bins (stock 8)
- [ ] **SC:** Verify all selected products (pending theme/selection)
- [ ] **All brands:** Check for any price changes since Oct 15

### Send Day (Oct 27)

- [ ] **Clickability verified** post-Klaviyo import (all CTAs, product links, footer links)
- [ ] **Responsive rendering** verified (Gmail mobile price badges, Outlook)
- [ ] **All images** load correctly (HTTP 200, correct dimensions)
- [ ] **Preview text** displays correctly in inbox preview
- [ ] **BF teaser** is appropriately understated (RDD, SS) or absent (SC)
- [ ] **No localhost/placeholder URLs** in final HTML
- [ ] **Unsubscribe and Privacy Policy links** functional
- [ ] **Klaviyo merge tags** resolve correctly

---

## 6. Blocking Issues Summary

### Critical (must resolve before send)

| # | Brand | Issue | Owner | Deadline |
|---|-------|-------|-------|----------|
| 1 | RDD | Hero image is placeholder (Projector Screens) | Bruce/Victavios | Oct 25 |
| 2 | RDD | Klaviyo draft mismatch (Sit Stand Desks vs Cork & Pin Boards) | Victavios | Oct 26 |
| 3 | RDD | PINBOARD10 promo decision (keep or remove for BF warm-up) | Bruce | Oct 24 |
| 4 | SS | Bike Rack stock = 1 | Bruce (swap decision) | Oct 24 |
| 5 | SS | .env key replacement | Victavios | Oct 24 |
| 6 | SC | No calendar entry, no theme, no products | Bruce | Oct 22 |
| 7 | SC | .env key replacement | Victavios | Oct 24 |

### Non-Critical (should resolve, not blocking)

| # | Brand | Issue | Owner |
|---|-------|-------|-------|
| 8 | RDD | Product count shortfall (6 of 10) | Bruce |
| 9 | SS | No calendar JSON entry | Victavios |
| 10 | SS | SS Klaviyo audit not complete | Victavios |
| 11 | SC | No Lark config | Victavios |
| 12 | SC | SC Klaviyo audit not complete | Victavios |
| 13 | All | Stock data from Oct 15 — needs Oct 26 re-verification | Victavios + Bruce |

---

## 7. BF SKU List (v2.1) Summary

**Data date:** NetSuite On Hand as at 19 October 2026

| Brand | Total SKUs | Email Feature OK = Y | Code Only (Feature=N, Code=Y) |
|-------|-----------|---------------------|-------------------------------|
| RDD | 153 | 140 | 11 |
| SS | 125 | 104 | 21 |
| SC | 52 | 43 | 9 |

**Note:** The Oct 27 warm-up campaigns use regular weekly products, not BF-specific selections. The BF SKU list becomes relevant from Nov 21 onwards when BF email features begin. However, any Oct 27 product that also appears in the BF SKU list should be noted for messaging continuity.

---

## 8. Playbook Version Control

| Version | Date | Status | Key Difference |
|---------|------|--------|---------------|
| v1.0 | Oct 7, 2026 | Superseded by v2.1 | Broader scope (ads, marketplace, daily report) |
| v2.1 | Oct 7, 2026 (revised) | **CURRENT** | Email-only, 2 owners, no-stack coupon rule |

**File locations:**
- v1.0: `Black-Friday-2026/Playbook/Black Friday 2026 Playbook.md`
- v2.1: `.scratch/bf2026-playbook-v21-extracted.txt` (extracted text — needs proper filing)

**Action:** Move v2.1 to `Black-Friday-2026/Playbook/` as the canonical version, or update `Black-Friday-2026/CLAUDE.md` to reference the correct location.

---

_Compliance checklist prepared 2026-10-19. All findings based on verified data.
No campaigns sent, scheduled, or modified. No products invented._
