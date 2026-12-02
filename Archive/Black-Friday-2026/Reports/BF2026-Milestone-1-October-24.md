# BF2026 — Milestone 1: October 24 Delivery Report

**Date:** 2026-10-16
**Milestone deadline:** 2026-10-24
**Status:** IN PROGRESS — dependencies outstanding
**Author:** Claude (automated preparation, no live changes made)

---

## 1. Executive Summary

Bruce's Playbook v1.0 sets one October 24 deliverable for Victavios (Email/Klaviyo):

> **By 10/24:** Pick each brand's hero products from "Email hero OK = Y" in the SKU list;
> schedule the first warm-up email.

**Current state:** The warm-up carrier emails (RDD-2026-44 and SS-2026-39) are drafted and
product-verified. However, two critical dependencies block milestone completion:

1. **Bruce's SKU list v1 (due Oct 20) has NOT been received.** Hero product selection from
   "Email hero OK = Y" cannot begin without it.
2. **RDD hero artwork** has not been produced — a creative brief with exact source images is
   prepared and waiting for artwork production.

SS-2026-39-draft-v3 (15 products, Bike Rack excluded) is ready for visual approval and
Klaviyo draft creation. RDD-2026-44-draft-v1 is ready except for the hero image replacement.
SC remains blocked pending schedule information.

---

## 2. Bruce's Exact Milestone Requirements

### October 24 — Victavios (Email / Klaviyo)

| Requirement | Status | Evidence |
|-------------|--------|----------|
| Review v1 SKU list | **BLOCKED** | `Black-Friday-2026/SKU-Lists/` is empty — v1 not received |
| Identify "Email hero OK = Y" SKUs per brand | **BLOCKED** | Depends on SKU list |
| Select hero products per brand | **BLOCKED** | Depends on SKU list |
| Schedule first warm-up email | **NOT SCHEDULED** | Carrier drafts prepared; scheduling requires approval |

### October 20 — Bruce (SKU Handoff)

| Requirement | Status |
|-------------|--------|
| Issue BF2026SKUlist.xlsx v1 (locked) | **NOT RECEIVED** as of 2026-10-16 |

---

## 3. Completed Tasks (Steps 1–22)

| Step | Task | Status | Evidence |
|------|------|--------|----------|
| 19 | Calendar refresh (live Lark) | VERIFIED | Carriers confirmed: RDD-2026-44 + SS-2026-39, both Oct 27 |
| 20 | Warm-up draft implementation | VERIFIED | RDD v1 (407 lines, 6 products) + SS v1 (543 lines, 16 products) |
| 21 | Final QA (all URLs, images, links) | VERIFIED | SS v2: 36/36 URLs HTTP 200; RDD: all URLs HTTP 200 |
| 22 | SS Bike Rack removal + RDD hero brief | VERIFIED | SS v3 (15 products); hero brief with 4 source images |

---

## 4. RDD-2026-44 — Cork & Pin Boards

### Campaign Status

| Field | Value | Source |
|-------|-------|--------|
| Campaign ID | RDD-2026-44 | Live Lark (Step 19) |
| Send Date | **October 27, 2026** | Live Lark (authoritative; generated JSON shows Oct 21 — stale) |
| Campaign Name | Stay Organised with Cork & Pin Boards | Live Lark |
| Product Category | Cork Board & Pinboard | Live Lark |
| Audience | Live Lark: not explicitly resolved; XLSX: "RDD - All Subscribers" | Requires confirmation |
| Promotion | **CONFLICT:** XLSX says PINBOARD10 10%; Live Lark says **no promo** | Requires confirmation |
| Draft | `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-44-draft-v1.html` | Step 20 |
| Products | 6/6 verified (stock 21-88 each, all HTTP 200) | Step 21 |
| Hero | **PLACEHOLDER** — W37 Projector Screens template, not Cork & Pin Boards | Step 21 |
| BF Teaser | Present, correct copy, correct placement | Step 21 |
| Structure Lock | Compliant (all from RDD-2026-37) | Step 21 |

### Promo Code Discrepancy

The subject line says "Save 10%" and the XLSX calendar references PINBOARD10. However, live
Lark shows **no promotion** for this campaign. This MUST be resolved before send:

- If no promo: revise subject line to remove "& Save 10%"
- If promo active: verify PINBOARD10 code exists in BigCommerce

**Do not assume either state.** Flag for Victavios.

### Hero Status: BLOCKED

- Creative brief prepared (Step 22) with 4 verified BigCommerce source images
- HTML insertion point identified (line 167, replace `src` value only)
- Fallback: remove hero entirely (let heading carry visual weight)
- **Cannot be marked complete until final artwork is supplied and hosted**

### Products (All verified Step 20/21, stock as of 2026-10-15)

| # | Product | Price | Stock |
|---|---------|-------|-------|
| 1 | Corkboard & Pinboard 1200x900mm | $70.25 | 88 |
| 2 | Corkboard & Pinboard 1500x900mm | $100.86 | 59 |
| 3 | Whiteboard & Corkboard 1200x900mm | $65.20 | 38 |
| 4 | Corkboard & Pinboard 900x600mm | $30.05 | 54 |
| 5 | Whiteboard & Corkboard 900x600mm | $32.38 | 46 |
| 6 | Freestanding Pinboard 1500x1200mm Grey | $215.05 | 21 |

**Product count:** 6 (below 10 weekly minimum — category has only 7 purchasable products,
1 OOS). Accept or expand with complementary products.

---

## 5. SS-2026-39 — Halloween Workplace Safety Refresh

### Campaign Status

| Field | Value | Source |
|-------|-------|--------|
| Campaign ID | SS-2026-39 | Live Lark (Step 19) |
| Send Date | **October 27, 2026** | Live Lark (authoritative) |
| Campaign Name | Halloween Workplace Safety Refresh | Live Lark |
| Product Category | Storewide | Live Lark |
| Audience | Segment: 60D Active Customers | Step 20 |
| Promotion | None | Live Lark |
| Draft | **`Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v3.html`** | Step 22 |
| Products | **15/15 verified** (Bike Rack removed, stock 1) | Step 22 |
| Hero | N/A (text heading — matches SS template pattern) | N/A |
| BF Teaser | Present, footer line, correct copy | Step 21 |
| Structure Lock | Compliant (all from SS-2026-32) | Step 21 |

### v3 Changes (from v2)

- Bike Rack Galvanized Circular removed (stock 1, unsuitable for campaign)
- Grid restructured: 7 full pairs + 1 centred solo (Skateboard Deterrent)
- Preview text and category header updated: 16 → 15 products, 13 → 12 categories

### Products (15, all verified Step 21, stock as of 2026-10-15)

| # | Product | Price | Stock |
|---|---------|-------|-------|
| 1 | Surface Mounted Safety Bollard 900mm | $61.69 | 156 |
| 2 | Safety Convex Mirror 450mm | $52.49 | 53 |
| 3 | Expandable Barrier 3 Metre | $124.02 | 41 |
| 4 | Retractable Belt Barrier Post Black/Red | $32.90 | 94 |
| 5 | A Frame Sign Sandwich Board 900x600 | $91.20 | 26 |
| 6 | Cable Protector 2 Channel | $42.34 | 46 |
| 7 | Rubber Wheel Stop 1650mm | $45.00 | 47 |
| 8 | Lockable Notice Board 4xA4 | $174.42 | 47 |
| 9 | Rubber Speed Hump 250mm Module | $11.75 | 93 |
| 10 | Anti Slip Stair Nosing 10mm | $28.35 | 37 |
| 11 | Key Safe Lock Box Wall Mounted | $12.21 | 51 |
| 12 | Indoor Convex Mirror 450mm | $58.81 | 53 |
| 13 | Wall Cigarette Bins | $95.92 | 21 |
| 14 | Cable Protector Drop-Over | $15.82 | 119 |
| 15 | Skateboard Deterrent | $5.09 | 249 |

**Note:** Stock levels last verified 2026-10-15. BigCommerce API re-verification was blocked
by auto-mode permissions during Step 22. Manual re-check recommended on send day (Oct 27).

### Approval Readiness

| Check | Status |
|-------|--------|
| Products verified | 15/15 OK |
| Images (BigCommerce CDN) | All HTTP 200 (Step 21) |
| Product page links | All HTTP 200 (Step 21) |
| BF teaser | Present, correct |
| No localhost/placeholder links | Confirmed |
| Dark mode | dm-bg, dm-text, dm-logo classes present |
| Responsive | All SS mobile classes present |
| MSO/Outlook | VML roundrect CTA preserved |
| Footer | Unsubscribe + Privacy Policy |
| **Visual browser check** | **PENDING** — recommend opening v3 in browser |
| **Ready for approval?** | **READY FOR APPROVAL** (pending visual check) |

---

## 6. SC — SectorCare

### Status: BLOCKED

| Field | Status |
|-------|--------|
| Lark Calendar Config | Not configured (only RDD + SS in `config/lark-calendar.json`) |
| Generated JSON | Only SC-2026-32 (Aug 12, Bath Aids) |
| Oct 27–Nov 8 carrier | Cannot determine |
| BF teaser required | No (per BF Playbook — SC carrier is normal weekly, unmodified) |

### Information Required from Victavios

1. **SC's October 27 – November 8 send schedule:** campaign ID and send date
2. **Product education topic:** which product category for SC's warm-up
3. **SC Lark Base connection details** (optional): appToken (27 chars), tableId, viewId

---

## 7. BF Hero SKU Selection Status

### Status: BLOCKED BY BRUCE SKU HANDOFF

Bruce's BF2026SKUlist.xlsx v1 was due **October 20, 2026**. As of October 16, the file has
not been received:

```
Black-Friday-2026/SKU-Lists/   ← empty directory
```

### What Happens When Received

1. **Import:** Place `BF2026SKUlist.xlsx` in `Black-Friday-2026/SKU-Lists/`
2. **Validate:** Check version, column headers (Chinese with English mappings per Playbook)
3. **Filter:** Extract rows where `Email hero OK = Y` (`Email 可主推`) per brand
4. **Cross-check:** Verify stock via BigCommerce/NetSuite, apply exclusions (< $10 inc GST, Accessories, Gift, Golf except EGC001, Kits, Tier R1, `缺数据`)
5. **Select:** Choose hero products per brand for BF campaign emails
6. **Record:** Document SKU references in `Black-Friday-2026/SKU-Lists/hero-selections.md`

### Warm-Up vs BF Hero Products

The warm-up carriers (Oct 27) use the brand's regular weekly product theme (Cork & Pin Boards
for RDD, Storewide safety for SS). BF hero products from the SKU list are for the **November
BF campaign emails** (starting Nov 21), not the warm-up carriers. However, the Playbook says
hero selection must happen by Oct 24 to allow artwork lead time.

---

## 8. Outstanding Blockers and Owners

| # | Brand | Blocker | Owner | Deadline | Severity |
|---|-------|---------|-------|----------|----------|
| 1 | **All** | SKU list v1 not received | **Bruce** | Oct 20 (overdue) | **CRITICAL** |
| 2 | **RDD** | Hero artwork not produced | **Victavios** | Oct 22 | **HIGH** |
| 3 | **RDD** | Promo code PINBOARD10 — XLSX vs Lark conflict | **Victavios** | Oct 24 | HIGH |
| 4 | **RDD** | Hero image hosting (ImageKit/Vercel) | Victavios | Oct 23 | HIGH |
| 5 | **SC** | No campaign schedule for warm-up window | **Victavios** | Oct 20 | **BLOCKER** |
| 6 | **SS** | Visual browser check of v3 | Victavios | Oct 22 | MEDIUM |
| 7 | **SS** | Stock re-verification (API blocked in Step 22) | Victavios | Oct 27 (send day) | MEDIUM |
| 8 | **All** | .env key verification (SS `...cd8f`, SC `...92b6`) | Victavios | Before Klaviyo draft | MEDIUM |

---

## 9. Approval and Scheduling Requirements

### Pre-Scheduling Checklist (per CLAUDE.md and BF Playbook)

| Gate | RDD | SS | SC |
|------|-----|----|----|
| Draft approved by Victavios | Pending | Pending | N/A |
| Hero asset final | **No** | N/A | N/A |
| All products verified in-stock | Yes (Oct 15) | Yes (Oct 15, re-check needed) | N/A |
| All image URLs HTTP 200 | Yes | Yes | N/A |
| All product links HTTP 200 | Yes | Yes | N/A |
| BF teaser correct | Yes | Yes | N/A |
| Preview text non-empty | Yes | Yes | N/A |
| No localhost/placeholder URLs | Yes | Yes | N/A |
| Responsive rendering verified | Pending visual | Pending visual | N/A |
| Klaviyo draft created | **No** | **No** | N/A |
| Klaviyo clickability verified | **No** | **No** | N/A |
| User approval recorded | **No** | **No** | N/A |

### Scheduling (NOT done — draft-only policy)

No campaigns have been scheduled or sent. Scheduling requires:
1. Explicit Victavios approval
2. Klaviyo draft creation via `npm run sync:campaign`
3. Post-import clickability verification
4. Client matrix check (Gmail, Apple Mail, Outlook)
5. Final stock re-check on send day

---

## 10. Target Completion Dates

| Date | Action | Owner |
|------|--------|-------|
| **Oct 16 (today)** | This report delivered | Claude |
| **Oct 20** | Follow up on Bruce's SKU list v1 | Victavios → Bruce |
| **Oct 20** | Provide SC campaign schedule | Victavios |
| **Oct 22** | Produce RDD hero artwork (4 source images in Step 22 brief) | Victavios |
| **Oct 22** | Visual browser check of SS v3 | Victavios |
| **Oct 22** | Resolve PINBOARD10 promo conflict (Lark vs XLSX) | Victavios |
| **Oct 23** | Host RDD hero on ImageKit, insert URL, create v2 | Victavios + Claude |
| **Oct 24** | Select BF hero SKUs from v1 list (if received) | Victavios + Claude |
| **Oct 24** | Klaviyo draft creation for RDD + SS (after approval) | Claude |
| **Oct 24** | **MILESTONE 1 COMPLETE** | — |
| **Oct 27** | Send warm-up emails (after final stock check) | Victavios |
| **Oct 27** | Pop-ups live, 10% coupon active, BF in Welcome flow | Victavios |

---

## 11. Next Deadline: October 27

Per Bruce's Playbook, Victavios's October 27 deliverables:

1. Sign-up pop-ups working and live on all four sites
2. First-subscription 10% coupon active
3. BF line added to the Welcome flow
4. First warm-up emails sent (RDD + SS carriers)

---

## 12. Supporting Reports and Artifact Paths

| Artifact | Path |
|----------|------|
| **This report** | `Black-Friday-2026/Reports/BF2026-Milestone-1-October-24.md` |
| Step 19 — Calendar refresh | `Black-Friday-2026/Reports/BF2026-Step-19-Calendar-Refresh-Results.md` |
| Step 20 — Warm-up implementation | `Black-Friday-2026/Reports/BF2026-Step-20-Warmup-Implementation.md` |
| Step 21 — Final QA | `Black-Friday-2026/Reports/BF2026-Step-21-Final-QA.md` |
| Step 22 — Finalization | `Black-Friday-2026/Reports/BF2026-Step-22-Finalization.md` |
| RDD draft | `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-44-draft-v1.html` |
| SS draft (current) | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v3.html` |
| SS draft (superseded) | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v2.html` |
| SS draft (superseded) | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v1.html` |
| BF Playbook | `Black-Friday-2026/Playbook/Black Friday 2026 Playbook.md` |
| BF CLAUDE.md | `Black-Friday-2026/CLAUDE.md` |
| SKU Lists directory | `Black-Friday-2026/SKU-Lists/` (empty — v1 not received) |
| RDD hero source images | See Step 22 report, Section 1 |

---

## 13. What Was NOT Done (Per Rules)

- No live Klaviyo campaigns created, modified, scheduled, or sent
- No Lark calendar records created, updated, or deleted
- No unapproved SKU substitutions — hero selection blocked by missing SKU list
- No promotional discount assumptions — PINBOARD10 conflict flagged, not resolved
- No credentials exposed
- No changes to November BF master templates

---

**STOPPED.** Milestone 1 report prepared. SS-2026-39-draft-v3 is READY FOR APPROVAL.
RDD-2026-44 BLOCKED on hero artwork. BF hero SKU selection BLOCKED on Bruce's SKU list v1
(due Oct 20, not received). SC BLOCKED on schedule information. No live changes made.

---

_Milestone 1 report generated 2026-10-16. Two critical blockers: (1) Bruce's SKU list v1
not received (overdue Oct 20), (2) RDD hero artwork not produced. SS warm-up carrier is
the closest to approval-ready. Eight days remain to milestone deadline._
