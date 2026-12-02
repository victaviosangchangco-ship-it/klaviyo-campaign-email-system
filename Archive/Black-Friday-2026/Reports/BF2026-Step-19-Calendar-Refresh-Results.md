# BF2026 — Step 19: Calendar Refresh & Warm-Up Carrier Finalization

**Date:** 2026-10-15
**Status:** STOPPED FOR DECISIONS

---

## 1. Calendar Import Safety Verification

### XLSX Import (`npm run calendar:import`)

| Check | Result |
|-------|--------|
| Reads from Lark API? | **No** — reads a local XLSX file only |
| Modifies Lark records? | **No** — purely offline |
| Local file overwritten | `config/campaign-calendar.generated.json` (backed up first) |
| Destructive local changes? | **No** — idempotent JSON regeneration |
| Credential exposure? | **None** — no API calls, no secrets in output |

**XLSX source:** `Calendar Campaign/RDD Campaign Calendar.xlsx` (last modified 2026-09-26).
The XLSX contains **RDD data only** — no SS or SC campaigns beyond one legacy entry each.

Import was run safely. Result: 55 campaigns (same as before — XLSX unchanged since Sept 26).

### Live Lark API Query (read-only)

Because the XLSX is RDD-only and stale, a **read-only** Lark API query was executed using
the platform's `LarkCalendarProvider` (GET requests only, no create/update/delete).

| Brand | Lark Config | API Result |
|-------|-------------|------------|
| **RDD** | Configured (`VJ16bGmDkaqLSQsnp5plyye4gFo`) | **55 campaigns** retrieved |
| **SS** | Configured (`L9D5bxduGaCsQWs1j1jlLhtUgMh`) | **51 campaigns** retrieved |
| **SC** | **Not configured** — no Lark calendar entry | Cannot query |

**No Lark records were created, updated, or deleted.**

---

## 2. Critical Data Discrepancy: Stale XLSX vs Live Lark

The live Lark data diverges **significantly** from the stale XLSX (dated Sept 26).
Per CLAUDE.md §2, the live Lark calendar is authoritative.

### RDD discrepancies

| Campaign | XLSX (Sept 26) | Live Lark (Oct 15) |
|----------|----------------|---------------------|
| **RDD-2026-44** | Oct 21, Cork & Pin Boards, PINBOARD10 10% | **Oct 27**, Cork & Pin Boards, **no promo** |
| **RDD-2026-45** | Oct 29, Halloween Storewide, SPOOKY13 13% | **Oct 20**, Pre-Christmas Trading Floor Prep, **no promo** |

**The Halloween / SPOOKY13 campaign from Step 18's recommendation no longer exists in live
Lark data.** RDD-2026-45 was changed from "Halloween Business Sale" to "Pre-Christmas Trading
Floor Prep" and moved from Oct 29 to Oct 20. The Step 18 carrier recommendation (RDD-2026-45)
is **invalidated**.

### SS data (new — not in XLSX at all)

The XLSX had only SS-2026-32 (Aug 12). Live Lark reveals 51 campaigns including 8 in Oct-Nov.

---

## 3. Warm-Up Carrier Identification (Live Lark Data)

### Warm-up window: October 27 – November 8, 2026

#### RDD — CARRIER: RDD-2026-44 (October 27)

| Field | Value (Live Lark) |
|-------|-------------------|
| Campaign ID | RDD-2026-44 |
| Send Date | **October 27, 2026** |
| Campaign Name | Stay Organised with Cork & Pin Boards |
| Product Categories | Cork Board & Pinboard |
| Audience | Segment: 60D Active Customers |
| Promotion | **None** |
| Status | pending |
| Draft exists? | **No** |
| Output exists? | **No** |

**Suitability:** Excellent carrier. No existing promo to conflict with BF teaser. The BF teaser
is additive content (one table row before the footer) — compliant with CLAUDE.md §7 Structure Lock.
Cork & Pin Boards topic and BF "coming soon" notice are complementary.

**BF teaser spec (from Step 16):** One discreet line before footer: "Black Friday is coming
this November. Subscribe for advance updates on our upcoming offers." No discount numbers.

**Other RDD campaigns in warm-up window:**

| Campaign | Date | Name | Promo |
|----------|------|------|-------|
| RDD-2026-48 | Nov 3 | BF VIP Preview – 15% Off Overstock | VIP10BF |

Note: RDD-2026-48 (Nov 3) is the BF VIP Preview — it transitions from warm-up to active BF
phase. It already has its own BF messaging and does NOT need a warm-up teaser.

#### SS — CARRIER: SS-2026-39 (October 27)

| Field | Value (Live Lark) |
|-------|-------------------|
| Campaign ID | SS-2026-39 |
| Send Date | **October 27, 2026** |
| Campaign Name | Halloween Workplace Safety Refresh |
| Product Categories | Storewide |
| Audience | Segment: 60D Active Customers |
| Promotion | **None** |
| Status | pending |
| Draft exists? | **No** |
| Output exists? | **No** |

**Suitability:** Excellent carrier. Halloween theme with no existing promo. The BF footer
teaser is additive — per BF Email Calendar spec, SS gets a **footer teaser only** (one
understated line above unsubscribe).

**BF teaser spec (from Step 16):** Footer line: "Black Friday is coming this November.
Subscribers receive advance updates." 14px, `#6f6f6f`, centered.

**Other SS campaigns in warm-up window:**

| Campaign | Date | Name | Promo |
|----------|------|------|-------|
| SS-2026-42 | Nov 3 | BF VIP Early Access – 15% Off Overstock | BFCMVIP10 |

Note: SS-2026-42 (Nov 3) is SS's BF VIP equivalent — already has BF messaging.

#### SC — UNRESOLVABLE

| Field | Value |
|-------|-------|
| Lark Config | **Not configured** — no SC calendar in `config/lark-calendar.json` |
| Generated JSON | Only SC-2026-32 (Aug 12, Bath Aids) |
| Oct 27–Nov 8 carrier | **Cannot determine** |

**SC has no Lark calendar connection.** Only RDD and SS bases are configured. SC's October
schedule cannot be determined from any available data source.

Per BF Email Calendar: SC's warm-up is "product education, no BF mention" — the carrier is
the normal weekly send, unmodified. But we cannot identify which send falls in the window.

**Decision required:** Victavios must provide SC's October schedule manually, or configure
a SC Lark calendar entry in `config/lark-calendar.json`.

---

## 4. Product Verification

### RDD-2026-44 — Cork Board & Pinboard

- **Category:** Cork Board & Pinboard (BigCommerce)
- **Promotion:** None (live Lark confirms no promo code)
- **Products:** Not yet selected — no draft exists
- **Verification:** Cannot verify until draft is built with specific products
- **Note:** Weekly products are separate from BF SKU list (Bruce's list v1 due Oct 20)

### SS-2026-39 — Storewide (Halloween themed)

- **Category:** Storewide
- **Promotion:** None
- **Products:** Not yet selected — no draft exists
- **Verification:** Cannot verify until draft is built
- **Note:** "Storewide" draws from full SS BigCommerce catalog

### SC — Cannot verify (carrier unknown)

---

## 5. October 24 Scheduling Readiness

| Item | RDD-2026-44 | SS-2026-39 | SC |
|------|-------------|------------|-----|
| **Campaign ID** | RDD-2026-44 | SS-2026-39 | Unknown |
| **Send Date** | Oct 27 | Oct 27 | Unknown |
| **Products** | Not selected | Not selected | N/A |
| **HTML Draft** | Does not exist | Does not exist | N/A |
| **Audience** | 60D Active Customers | 60D Active Customers | Unknown |
| **Status** | pending | pending | Unknown |
| **Scheduling conflicts** | None detected | None detected | Unknown |
| **Promo conflicts** | None (no promo) | None (no promo) | N/A |
| **BF teaser ready** | Yes (Step 16 HTML) | Yes (Step 16 HTML) | N/A (no BF) |
| **.env key** | OK | **Pending manual** | **Pending manual** |
| **Ready?** | **NO** — needs draft | **NO** — needs draft + key | **NO** — carrier unknown |

### Timeline Risk Assessment

| Milestone | Days to Oct 24 | Status | Risk |
|-----------|----------------|--------|------|
| RDD-2026-44 draft build | 9 | Not started | **Medium** |
| SS-2026-39 draft build | 9 | Not started | **Medium** |
| SC carrier identification | 9 | Blocked | **High** |
| SS .env key replacement | — | Pending manual | Medium |
| SC .env key replacement | — | Pending manual | Medium |
| Product verification | — | Blocked by drafts | Medium |
| Visual QA | — | Blocked by drafts | Low |
| Klaviyo sync | — | Blocked by everything above | Low |

---

## 6. Recommended Next Implementation (Task 4)

### RDD-2026-44 (Oct 27, Cork & Pin Boards)

1. **Reuse template:** Build from `Brands/RDD/Campaigns/Weekly/Output/RDD-2026-37.html`
   (most recent approved RDD weekly output).
2. **Build draft:** Use campaign engine or manual assembly with Cork Board & Pinboard products
   from BigCommerce.
3. **Insert BF teaser:** Same HTML from Step 16 — one table row between trust strip and
   contact footer. Copy: "Black Friday is coming this November. Subscribe for advance updates
   on our upcoming offers."
4. **Preserve:** No Halloween or SPOOKY13 promo exists in this campaign — no promo to preserve.
5. **Subject/preview:** Use live Lark values. Subject: derive from "Stay Organised with Cork &
   Pin Boards". Preview text: generate from campaign context (none in Lark).
6. **Output:** `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-44-draft-v1.html`

### SS-2026-39 (Oct 27, Halloween Workplace Safety Refresh)

1. **Reuse template:** Build from `Brands/SS/Campaigns/Weekly/Output/SS-2026-32.html`
   (most recent approved SS weekly output).
2. **Build draft:** Use campaign engine or manual assembly with Storewide SS products.
3. **Insert BF teaser:** Footer line from Step 16 — above unsubscribe in black footer.
   Copy: "Black Friday is coming this November. Subscribers receive advance updates."
4. **Preserve:** Halloween theme in subject/hero. No existing promo to conflict.
5. **Subject/preview:** Use live Lark values. Subject: derive from "Halloween Workplace Safety
   Refresh". Preview text: generate from campaign context.
6. **Output:** `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v1.html`

### SC

**Blocked.** Cannot proceed until the SC October carrier is identified.

### Drafts Ready for Visual QA

None — both RDD-2026-44 and SS-2026-39 drafts must be built first.

The **Step 16 warm-up drafts** (`RDD-2026-W44-warmup-draft-v1.html`, `SS-2026-W44-warmup-draft-v1.html`)
used placeholder products from previous campaigns. They demonstrated BF teaser placement but are
NOT suitable for final QA — they need to be rebuilt with the correct products for the Oct 27 sends.

---

## 7. Decisions Needed

### Priority 1 — Confirm carriers

1. **Confirm RDD-2026-44** (Oct 27, Cork & Pin Boards) as the RDD warm-up carrier.
2. **Confirm SS-2026-39** (Oct 27, Halloween Workplace Safety Refresh) as the SS warm-up carrier.

### Priority 2 — Unblock SC

3. **Provide SC October schedule** — which SC campaign falls in the Oct 27–Nov 8 window?
   Options:
   - Add SC to `config/lark-calendar.json` (requires SC Lark Base appToken + tableId)
   - Manually confirm the SC carrier campaign ID and send date

### Priority 3 — Enable operations

4. **Replace SS .env key:** `Brands/SS/.env` line 5, new key ending `...cd8f`
5. **Replace SC .env key:** `Brands/SC/.env` line 5, new key ending `...92b6`

### Priority 4 — Awareness

6. **Acknowledge XLSX staleness:** The local XLSX (`Calendar Campaign/RDD Campaign Calendar.xlsx`,
   Sept 26) diverges significantly from live Lark. The Halloween/SPOOKY13 RDD campaign no longer
   exists. Future campaign resolution should use the Lark API provider, not the XLSX import.

---

## 8. Summary

| Brand | Carrier | Date | Source | BF Teaser | Draft Status |
|-------|---------|------|--------|-----------|--------------|
| **RDD** | RDD-2026-44 | Oct 27 | Live Lark (confirmed) | Section before footer | Needs building |
| **SS** | SS-2026-39 | Oct 27 | Live Lark (confirmed) | Footer line only | Needs building |
| **SC** | Unknown | Unknown | No data source | None (per BF calendar) | Blocked |

**Next implementation action:** Build RDD-2026-44 and SS-2026-39 drafts using approved
weekly templates + correct BigCommerce products, then insert Step 16 BF teasers.

**STOPPED.** No Lark modifications made. No live Klaviyo changes. No campaigns created,
scheduled, or sent. No products substituted. Report only.

---

_Step 19 calendar refresh complete 2026-10-15. Live Lark API queried read-only — 55 RDD
and 51 SS campaigns retrieved. Critical finding: stale XLSX data was wrong about
RDD-2026-45 (Halloween/SPOOKY13 no longer exists). Correct carriers identified from live
data: RDD-2026-44 (Oct 27, Cork & Pin Boards) and SS-2026-39 (Oct 27, Halloween Workplace
Safety Refresh). SC remains blocked (no Lark config). No remote or local modifications
beyond regenerating the generated JSON from the same XLSX._
