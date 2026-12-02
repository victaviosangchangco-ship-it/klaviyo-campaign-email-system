# BF2026 — Step 17: Warm-Up Campaign Visual QA

**Date:** 2026-10-15
**Status:** STOPPED FOR APPROVAL

---

## 1. Draft File Paths

| Brand | Draft File | Lines |
|-------|-----------|-------|
| RDD | `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-W44-warmup-draft-v1.html` | 677 |
| SS | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-W44-warmup-draft-v1.html` | 572 |
| SC | `Brands/SC/Campaigns/Weekly/Draft/SC-2026-W44-warmup-draft-v1.html` | 569 |

## 2. Visual QA Dashboard

Interactive QA artifact published:
**https://claude.ai/artifact/K4YfzkJbZMGHF8qwpPTV3k**

Includes per-brand:
- Email structure mockups (desktop 600px / mobile 375px toggle)
- BF teaser placement verification
- Brand token validation
- Full QA checklists
- Calendar gap analysis
- Product verification matrix

## 3. Product Verification Results

### RDD — Products from RDD-2026-37 (Projector Screens)

| # | Product | Source | Status |
|---|---------|--------|--------|
| All | ~16 products across Projector Screens, Media Stands, Whiteboards, Lecterns | RDD-2026-37 approved output | **Placeholder** — verified at time of W37 send, not confirmed for Oct 27 |

### SS — Products from SS-2026-32 (Safety Bollards)

| # | Product | Price | Status |
|---|---------|-------|--------|
| 1 | Surface Mounted Safety Bollard 900mm | $61.20 | Placeholder |
| 2 | Surface Mounted Parking Bollard 140mm x 1200mm | $173.25 | Placeholder |
| 3 | Inground Safety Bollard 900mm | $93.50 | Placeholder |
| 4 | Inground Parking Bollard 1200mm | $187.00 | Placeholder |
| 5 | Removable Safety Bollard 1000mm | $155.00 | Placeholder |
| 6 | Removable Security Bollard 950mm | $110.50 | Placeholder |
| 7 | SS Removable Security Bollard 900mm | $346.50 | Placeholder |
| 8 | SS Safety Bollard 900mm | $280.35 | Placeholder |
| 9 | SS Security Bollard 1200mm | $456.50 | Placeholder |
| 10 | 316 SS Inground Bollard 900mm | $226.95 | Placeholder |
| 11 | 316 SS Fixed Bollard 1200mm | $464.10 | Placeholder |
| 12 | Parking Space Protector | $89.10 | Placeholder |
| 13 | Fold Down Bollard | $93.50 | Placeholder |
| 14 | Fold Down Parking Bollard | $176.00 | Placeholder |
| 15 | Car Park Bollard 165 x 1300mm | $205.00 | Placeholder |
| 16 | Disabled Car Park Bollard 165 x 1300mm | $225.25 | Placeholder |

All 16 products verified at time of SS-2026-32 send. Prices and stock need re-verification before Oct 27.

### SC — Products from SC-2026-32 (Bath Aids)

| # | Product | Price | Status |
|---|---------|-------|--------|
| 1 | 3-in-1 Folding Shower Chair, Commode and Walker (Blue) | $81.00 | Placeholder |
| 2 | 3-in-1 Folding Shower Chair, Commode and Walker (White) | $84.60 | Placeholder |
| 3 | Lightweight Aluminium Commode Chair | $81.00 | Placeholder |
| 4 | Height Adjustable Commode Chair | $116.10 | Placeholder |
| 5 | 360 Swivel Transfer Shower Chair | $162.00 | Placeholder |
| 6 | U-Shaped Shower Chair with Backrest | $52.20 | Placeholder |
| 7 | Wall Mounted Folding Shower Seat | $54.00 | Placeholder |
| 8 | Height Adjustable Aluminium Shower Stool | $35.10 | Placeholder |
| 9 | U-Shaped Shower Seat | $42.30 | Placeholder |
| 10 | Transfer Bath Bench with Backrest | $90.00 | Placeholder |
| 11 | Heavy Duty Transfer Bath Bench | $125.10 | Placeholder |
| 12 | Foldable Shower Chair with Backrest | $104.00 | Placeholder |
| 13 | 360 Swivel Shower Chair with Handles | $123.30 | Placeholder |
| 14 | 360 Swivel Bath Seat with Backrest | $142.20 | Placeholder |
| 15 | Adjustable Bath Board with Dual Support Rails | $34.20 | Placeholder |
| 16 | Adjustable Bath Board with Soft Grip Handle | $41.40 | Placeholder |

All 16 products verified at time of SC-2026-32 send.

---

## 4. HTML Issues Requiring Correction

| # | Brand | Issue | Severity | Action |
|---|-------|-------|----------|--------|
| 1 | All | Products are placeholders from previous sends | **High** | Replace with Oct 27 approved selection |
| 2 | All | Hero images are from previous campaign themes | **High** | Replace with Oct 27 hero |
| 3 | All | Subject line / preview text not updated for Oct 27 | **Medium** | Update `<title>` and preheader text |
| 4 | All | No Oct 27 calendar entry exists | **Blocker** | Create calendar entries or confirm carrier campaign |

No structural HTML defects found. BF teasers correctly inserted. All locked architecture preserved.

---

## 5. Brand Readiness Status

### RDD

| Item | Status |
|------|--------|
| BF teaser HTML | **Ready** — approved copy, correct placement |
| Template structure | **Ready** — RDD-2026-37 approved architecture |
| Products | **Not ready** — placeholder from W37 |
| Hero | **Not ready** — W37 Projector Screens hero |
| Calendar entry | **Missing** — nearest: RDD-2026-44 (Oct 21) and RDD-2026-45 (Oct 29) |
| Audience | **Not confirmed** — depends on calendar entry |
| Scheduling | **Not started** |
| Weekly automation conflict | **Unknown** — no Oct 27 entry to check against |

### SS

| Item | Status |
|------|--------|
| BF footer teaser HTML | **Ready** — approved copy, correct placement |
| Template structure | **Ready** — SS-2026-32 approved architecture |
| Products | **Not ready** — placeholder from W32 |
| Hero | **Not ready** — W32 Safety Bollards theme |
| Calendar entry | **Missing** — no October entries in generated JSON |
| Audience | **Not confirmed** |
| Scheduling | **Not started** |
| .env key | **Pending manual replacement** (key ending `...cd8f`) |

### SC

| Item | Status |
|------|--------|
| Template (no BF) | **Ready** — correct per BF calendar |
| Template structure | **Ready** — SC-2026-32 approved architecture |
| Products | **Not ready** — placeholder from W32 |
| Hero | **Not ready** — W32 Bath Aids theme |
| Calendar entry | **Missing** — no October entries in generated JSON |
| Audience | **Not confirmed** |
| Scheduling | **Not started** |
| .env key | **Pending manual replacement** (key ending `...92b6`) |

---

## 6. Missing Requirements Before October 24

| # | Requirement | Owner | Impact |
|---|------------|-------|--------|
| 1 | **Oct 27 calendar entries (all 3 brands)** | Bruce / Calendar process | Blocks product selection, audience, scheduling |
| 2 | **Product selection for Oct 27** | Follows calendar entry | Blocks final draft content |
| 3 | **Hero images for Oct 27** | Follows product selection | Blocks visual completion |
| 4 | **SS .env key replacement** | Victavios (manual) | Blocks SS API operations |
| 5 | **SC .env key replacement** | Victavios (manual) | Blocks SC API operations |
| 6 | **Lark calendar import** (SS/SC October data) | Calendar import process | Confirms whether Lark has Oct entries not yet in JSON |

---

## 7. Calendar Analysis

The generated JSON (`config/campaign-calendar.generated.json`) shows:

**RDD October campaigns:**
- RDD-2026-44: Oct 21, "Cork & Pin Boards", 10% off (PINBOARD10)
- RDD-2026-45: Oct 29, "Halloween Storewide", 13% off (SPOOKY13)

**Gap:** No Oct 27 entry. The BF warm-up teaser could attach to:
- **Option A:** RDD-2026-45 (Oct 29 Halloween) — closest to Oct 27, already has a promotional theme
- **Option B:** Create a dedicated RDD Oct 27 entry

**SS/SC:** Only one entry each (both Aug 12). The generated JSON likely hasn't been refreshed with recent Lark data. Live Lark may have October entries.

**Decision required:** Which campaign carries the BF teaser for each brand?

---

## 8. Recommended Next Action

1. **Check live Lark calendars** for SS and SC October entries (`npm run calendar:import` to refresh the generated JSON, or check Lark UI directly)
2. **Decide the Oct 27 carrier campaign** for each brand — either the nearest existing weekly or a new dedicated entry
3. **Confirm product selection** once the carrier campaign is identified
4. **Replace placeholder products** in each draft with the confirmed selection
5. **Create/select hero images** for the Oct 27 theme
6. **Update subject lines and preview text** in each draft
7. **Replace SS/SC .env keys** manually
8. **Open each draft in browser** for pixel-accurate rendering at 600px (desktop) and 375px (mobile)
9. **Re-verify product stock and prices** via BigCommerce before send
10. **Approve and sync** to Klaviyo templates

---

_Step 17 QA complete 2026-10-15. BF teaser HTML verified correct in all three drafts.
Primary blocker: no October 27 calendar entries exist for any brand — product selection,
hero images, and audience cannot be finalized until this is resolved. Structural HTML
and approved BF copy are ready. Stopped for approval._
