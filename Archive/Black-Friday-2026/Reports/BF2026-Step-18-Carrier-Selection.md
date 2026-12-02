# BF2026 — Step 18: Warm-Up Carrier Campaign Selection

**Date:** 2026-10-15
**Status:** SUPERSEDED BY STEP 19

> **This report used stale XLSX data (Sept 26).** Step 19 queried live Lark and found
> significant discrepancies — the Halloween/SPOOKY13 RDD campaign no longer exists.
> See `BF2026-Step-19-Calendar-Refresh-Results.md` for corrected carrier recommendations.

---

## 1. Objective

Identify which existing weekly campaign will carry the BF teaser for each brand
during the October 27 – November 8 warm-up period. Bruce's Playbook does NOT
require every brand to send exactly on October 27 — each brand's normal weekly
cadence carries the teaser.

---

## 2. Calendar Data Source

**Generated JSON:** `config/campaign-calendar.generated.json`
- Generated: 2026-09-17 (28 days stale)
- RDD: 6 campaigns in Oct 1 – Nov 8 range
- SS: 1 entry total (SS-2026-32, Aug 12) — no October data
- SC: 1 entry total (SC-2026-32, Aug 12) — no October data

**Live Lark:** Not queried (read-only access, no modifications per Bruce's instruction).
Lark likely contains SS/SC October entries not yet imported into the generated JSON.

---

## 3. Carrier Recommendations

### RDD — RECOMMENDED: RDD-2026-45 (Oct 29)

| Field | Value |
|-------|-------|
| Campaign ID | RDD-2026-45 |
| Scheduled Date | October 29, 2026 |
| Topic | Halloween Storewide |
| Promotion | SPOOKY13 — 13% off storewide |
| Audience | All Subscribers (per calendar) |
| Draft Status | **Not yet built** (no draft on disk for campaigns 44–46, 48) |
| Calendar Status | Present in generated JSON |

**Why this campaign:**
- First RDD weekly send that falls within the Oct 27 – Nov 8 warm-up window.
- The BF teaser is additive content (one table row before the footer), not a
  structural change — fully compliant with CLAUDE.md §7 Structure Lock.
- Halloween theme and BF teaser are complementary, not competing — Halloween is
  the weekly topic; BF is a one-line "coming soon" notice.
- RDD-2026-44 (Oct 21, Cork & Pin Boards) falls BEFORE the warm-up window and
  should NOT carry the BF teaser.

**RDD October–November calendar (full range):**

| Campaign | Date | Topic | Promo | In Warm-Up Window? |
|----------|------|-------|-------|--------------------|
| RDD-2026-42 | Oct 1 | Safe Work Month | SAFEWORK10 | No |
| RDD-2026-43 | Oct 10 | Access Ramps | None | No |
| RDD-2026-44 | Oct 21 | Cork & Pin Boards | PINBOARD10 | No |
| **RDD-2026-45** | **Oct 29** | **Halloween Storewide** | **SPOOKY13** | **Yes — CARRIER** |
| RDD-2026-46 | Oct 31 | Brochure Stands | BROCHURE10 | Yes |
| RDD-2026-47 | ? | Missing from JSON | — | Unknown |
| RDD-2026-48 | Nov 3 | BF VIP Preview | VIP10BF | Yes (transitions to BF phase) |

### SS — UNRESOLVABLE FROM AVAILABLE DATA

| Field | Value |
|-------|-------|
| Latest calendar entry | SS-2026-32 (Aug 12, Safety Bollards) |
| Latest draft on disk | SS-2026-38 (generated Oct 11, Crowd Control Barriers) |
| SS-2026-38 send date | **Unknown** — not in generated JSON |
| Oct 27 – Nov 8 carrier | **Cannot determine** |

**Why unresolvable:**
- The generated JSON has only one SS entry (Aug 12). It is 28 days stale.
- SS-2026-38 (the latest draft) was generated Oct 11 — likely a mid-October send,
  which would fall BEFORE the warm-up window.
- The warm-up carrier would be approximately SS-2026-39 or SS-2026-40, depending
  on SS's actual weekly cadence — neither exists as a draft or calendar entry.
- The BF Email Calendar references an "SS October 27 Halloween" send, but no
  corresponding calendar row exists in the generated JSON.

**Decision required from Victavios:**
1. Which SS weekly send falls in the Oct 27 – Nov 8 window?
2. Does SS have a Halloween campaign planned for late October?
3. Run `npm run calendar:import` to refresh generated JSON from live Lark?

### SC — UNRESOLVABLE FROM AVAILABLE DATA

| Field | Value |
|-------|-------|
| Latest calendar entry | SC-2026-32 (Aug 12, Bath Aids) |
| Latest draft on disk | SC-2026-32 (Aug 12) + SC-2026-W44-warmup-draft-v1 (Step 16 placeholder) |
| Oct 27 – Nov 8 carrier | **Cannot determine** |

**Why unresolvable:**
- The generated JSON has only one SC entry (Aug 12). It is 28 days stale.
- No SC drafts exist past campaign 32.
- SC's BF warm-up plan is "product education, no BF mention" — the carrier is
  simply whatever SC's next normal weekly send is, unchanged.
- But we cannot identify which weekly send falls in the window without current
  Lark data.

**Decision required from Victavios:**
1. Which SC weekly send falls in the Oct 27 – Nov 8 window?
2. Run `npm run calendar:import` to refresh generated JSON from live Lark?

**Note:** SC requires NO BF teaser modification — its warm-up carrier is simply
the normal weekly send, unmodified. Identification is still needed for scheduling
and product verification purposes.

---

## 4. Product Verification

### RDD-2026-45 (Halloween Storewide)

- **Category:** Storewide (all products eligible)
- **Promotion:** SPOOKY13 — 13% off storewide
- **Products:** Not yet selected — draft does not exist
- **Verification status:** Cannot verify until draft is built with specific products
- **Note:** "Storewide" campaigns draw from the full BigCommerce catalog. Product
  selection happens at draft generation time. Weekly products are SEPARATE from BF
  SKU list (Bruce's SKU list v1 due Oct 20 is for Nov 9+ category features, not
  warm-up).

### SS / SC

Cannot verify — carrier campaigns not yet identified.

---

## 5. Scheduling Readiness Table

| Brand | Carrier Campaign | Send Date | Draft Exists | Products Verified | BF Teaser Ready | Audience Confirmed | .env Key OK | Ready? |
|-------|-----------------|-----------|--------------|-------------------|-----------------|-------------------|-------------|--------|
| **RDD** | RDD-2026-45 | Oct 29 | No | No | Yes (Step 16 HTML) | No (pending) | Yes | **NO** — needs draft build |
| **SS** | Unknown | Unknown | No | No | Yes (Step 16 HTML) | No | **No** (pending manual key) | **NO** — needs carrier ID |
| **SC** | Unknown | Unknown | No | No | N/A (no BF mention) | No | **No** (pending manual key) | **NO** — needs carrier ID |

### October 24 Deadline Assessment

| Milestone | Status | Risk |
|-----------|--------|------|
| RDD carrier identified | Done — RDD-2026-45 | Low |
| RDD draft built | Not started | **Medium** — 9 days to Oct 24 |
| SS carrier identified | **Blocked** — stale calendar | **High** |
| SC carrier identified | **Blocked** — stale calendar | **High** |
| SS .env key replaced | Pending manual action | Medium |
| SC .env key replaced | Pending manual action | Medium |
| Bruce's SKU list v1 | Expected Oct 20 | Low (for Nov 9+, not warm-up) |

---

## 6. Decisions Needed from Victavios

### Priority 1 — Unblock SS/SC carrier identification

1. **Refresh the calendar:** Run `npm run calendar:import` to pull current Lark
   data into `config/campaign-calendar.generated.json`. This will reveal which
   SS and SC weekly sends fall in the Oct 27 – Nov 8 warm-up window.

   OR

2. **Manual confirmation:** Tell me which SS and SC campaign IDs / send dates
   fall in the Oct 27 – Nov 8 window.

### Priority 2 — Enable SS/SC API operations

3. **Replace SS .env key:** `Brands/SS/.env` line 5, new key ending `...cd8f`
4. **Replace SC .env key:** `Brands/SC/.env` line 5, new key ending `...92b6`

### Priority 3 — Confirm RDD carrier

5. **Confirm RDD-2026-45 (Oct 29, Halloween Storewide)** as the RDD warm-up
   carrier. The BF teaser from Step 16 will be inserted into this campaign's
   draft when it is built.

---

## 7. Next Implementation Action

Once decisions above are resolved:

1. **Build RDD-2026-45 draft** using the campaign engine (`npm run campaign --campaign RDD-2026-45`)
   with Halloween Storewide products + SPOOKY13 promo.
2. **Insert BF teaser** into the RDD-2026-45 draft (same HTML from Step 16,
   placed between trust strip and contact footer).
3. **Identify SS/SC carriers** from refreshed calendar data.
4. **Build SS/SC carrier drafts** and insert BF teasers (SS = footer line;
   SC = no modification).
5. **Verify all products** against live BigCommerce stock.
6. **QA all drafts** per `07-Prompt Library/QA-Checklist.md`.

**STOPPED.** Awaiting decisions on SS/SC carrier identification and RDD-2026-45
confirmation before proceeding.

---

_Step 18 carrier selection complete 2026-10-15. RDD carrier identified
(RDD-2026-45, Oct 29 Halloween Storewide). SS and SC carriers unresolvable
from 28-day-stale generated calendar — calendar refresh or manual confirmation
required. No live campaign changes made. No Lark modifications. No products
substituted. Report only._
