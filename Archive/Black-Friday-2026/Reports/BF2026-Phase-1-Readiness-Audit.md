# BF2026 Phase 1 Readiness Audit

**Date:** 13 October 2026
**Author:** Victavios (via Claude Code)
**Playbook version:** v1.0 (8 Oct 2026)
**Playbook location:** `Black-Friday-2026/Playbook/Black Friday 2026 Playbook.md`

---

## A. Executive Summary

Phase 1 setup is complete. The Black Friday 2026 module has been created inside the existing
Klaviyo Campaign Email System with shared planning directories, brand-specific campaign folders,
and dedicated CLAUDE.md instructions.

**Key findings:**
- RDD Klaviyo: partially ready — live flows for Welcome/AC/BA, but **Thank You and Cross-Sell
  flows are stuck in Draft** (must be live by 20 Nov). No 7-day purchaser suppression segment.
  No BF campaign drafts exist yet.
- SS and SC Klaviyo: **cannot be audited** — the MCP connector is authenticated to RDD only.
  Full audit requires separate account connections.
- Lark calendar: **stale** (generated 17 Sep, 26 days old). Contains 4 legacy RDD BF records
  with different codes/audiences than Bruce's new playbook. No SS or SC BF records exist.
  Nov 30 has a conflict (Braille Signage promo on the same date as the planned BF last-chance send).
- Official BF SKU list: **not yet released** (v1 expected 20 Oct).
- Several playbook conflicts require Bruce's clarification.

---

## B. Playbook Preservation

| Item | Status |
|------|--------|
| Original playbook preserved at | `Black-Friday-2026/Playbook/Black Friday 2026 Playbook.md` |
| Content modified? | No — verbatim copy of Bruce's English edition |
| Chinese edition precedence documented? | Yes — in `Black-Friday-2026/CLAUDE.md` §1 |

---

## C. Created Directory Structure

```
Black-Friday-2026/                          ← NEW (shared hub)
├── CLAUDE.md                               ← NEW
├── README.md                               ← NEW
├── Playbook/
│   └── Black Friday 2026 Playbook.md       ← NEW (Bruce's playbook)
├── SKU-Lists/                              ← NEW (empty, awaiting v1)
├── Master-Calendar/
│   └── BF2026-Email-Calendar.md            ← NEW
├── Coupon-QA/
│   └── coupon-qa-matrix.md                 ← NEW
├── Audience-QA/                            ← NEW (empty)
├── Reports/
│   └── BF2026-Phase-1-Readiness-Audit.md   ← NEW (this file)
└── Planning/
    └── product-eligibility-plan.md         ← NEW

Brands/RDD/Campaigns/Black-Friday-2026/     ← NEW
├── CLAUDE.md                               ← NEW (pointer to shared rules)
├── Draft/
├── Assets/
└── Reports/

Brands/SS/Campaigns/Black-Friday-2026/      ← NEW
├── CLAUDE.md                               ← NEW (pointer to shared rules)
├── Draft/
├── Assets/
└── Reports/

Brands/SC/Campaigns/Black-Friday-2026/      ← NEW
├── CLAUDE.md                               ← NEW (pointer to shared rules)
├── Draft/
├── Assets/
└── Reports/
```

---

## D. RDD Klaviyo Readiness

**Account:** RDD (public key `XAUdQX`, Retail Display Direct)

### Campaigns

| Item | Status | Detail |
|------|--------|--------|
| 2025 BF campaign history | READY | 4 campaigns exist as reference ("G \| Black Friday - 1" through "G \| Black Friday - 4", Nov 2025) |
| 2026 BF campaign drafts | **BLOCKED** | Zero 2026 BF drafts created |
| Current weekly cadence | READY | RDD-2026-43 (Oct 11) most recent send |

### Templates

| Item | Status | Detail |
|------|--------|--------|
| Campaign template library | READY | 30+ templates including automated weekly |
| Flow email templates | READY | All core flows have templates, updated Oct 6–8 |
| BF-specific templates | **BLOCKED** | None created for 2026 |

### Segments

| BF Requirement | Status | Detail |
|------|--------|--------|
| Past-customer segment (early access) | PARTIAL | "RDD \| All Purchasers \| All time" exists (created 13 Oct) — verify definition |
| 7-day purchaser suppression | **BLOCKED** | Does not exist — must be created by 20 Nov |
| Combined engagement audience | PARTIAL | Multiple lists exist (30-week active, 1-year active, Email List), but no unified BF audience |
| 60-day active segment | READY | "60D Active Customers" exists |

### Lists

| Item | Status | Detail |
|------|--------|--------|
| Main subscriber list | READY | "Email List" (SgePwp) |
| 30-week active list | READY | "Active Users in last 30 weeks" |
| 1-year active list | READY | "Active in the last one year (clone)" |
| BF combined engagement list | **BLOCKED** | Needs to be built from existing lists per Bruce's rules |

### Flows

| Flow | Live? | BF Ready? | Detail |
|------|-------|-----------|--------|
| Welcome Series | **LIVE** (v1) | PARTIAL | Needs BF messaging ("Subscribers also get a members-only Black Friday code on 21 Nov") |
| Abandoned Checkout | **LIVE** (v1) | READY | Triggering |
| Browse Abandonment | **LIVE** (v1) | READY | Triggering |
| Customer Thank You | **Draft** | **BLOCKED** | Must be live by 20 Nov — neither v1 nor v2 is live |
| Cross-Sell (Fulfilled Order) | **Draft** | **BLOCKED** | Must be live by 20 Nov — neither v1 nor v2 is live |
| Customer Winback | **LIVE** (v1) | READY | — |
| Price Drop Notification | **LIVE** (v1) | READY | — |

### Forms

| Item | Status | Detail |
|------|--------|--------|
| Sign-up forms | PARTIAL | 2 generic forms live ("G \| Sign-up Form", "Simple email signup") |
| 2025 BF form | NOT READY | Archived draft from 2025 |
| 2026 BF-specific form | **BLOCKED** | Not created |
| First-subscription 10% coupon | NOT VERIFIED | Cannot confirm coupon setup via current MCP access |

---

## E. Safety Sector Klaviyo Readiness

**Status: FULLY BLOCKED — NOT AUDITABLE**

The Klaviyo MCP connector is authenticated to RDD only. The SS Klaviyo account
(`SS_KLAVIYO_API_KEY`) is not accessible through this session.

| BF Requirement | Status | Action Needed |
|------|--------|---------------|
| 60-day active segment | NOT VERIFIED | Connect MCP to SS account |
| Abandoned Checkout flow | NOT VERIFIED | Connect MCP to SS account |
| Welcome flow | NOT VERIFIED | Connect MCP to SS account |
| Thank You / Cross-Sell flows | NOT VERIFIED | Connect MCP to SS account |
| Sign-up forms | NOT VERIFIED | Connect MCP to SS account |
| BF campaign drafts | NOT VERIFIED | Connect MCP to SS account |

---

## F. SectorCare Klaviyo Readiness

**Status: FULLY BLOCKED — NOT AUDITABLE**

The Klaviyo MCP connector is authenticated to RDD only. The SC Klaviyo account
(`SC_KLAVIYO_API_KEY`) is not accessible through this session.

| BF Requirement | Status | Action Needed |
|------|--------|---------------|
| All subscribers audience | NOT VERIFIED | Connect MCP to SC account |
| Flow statuses | NOT VERIFIED | Connect MCP to SC account |
| Sign-up forms | NOT VERIFIED | Connect MCP to SC account |
| BF campaign drafts | NOT VERIFIED | Connect MCP to SC account |

**Note:** SC flows are fixed in Q1 2027 backlog — campaigns only for BF.

---

## G. Lark Campaign Calendar Findings

**Source:** `config/campaign-calendar.generated.json` (generated 17 Sep 2026, 26 days stale)
**Warning:** Exceeds the 10-day staleness threshold. Live Lark may have newer data.

### Existing BF/Cyber Records (RDD Only)

| ID | Date | Name | Code | Audience |
|----|------|------|------|----------|
| RDD-2026-48 | 3 Nov | BF VIP Preview - 15% Off Overstock | VIP10BF | segment: RDD - VIP Subscribers |
| RDD-2026-49 | 10 Nov | November Newsletter / BF Preview | (none) | segment: RDD - Active Subscribers |
| RDD-2026-50 | 27 Nov | BF Business Sale - 15% Off Storewide | BFRIDAY | list: RDD - All Subscribers |
| RDD-2026-52 | 1 Dec | Cyber Monday - 15% Off Storewide | CYBER10 | list: RDD - All Subscribers |

**These legacy records use different codes and audiences than Bruce's new playbook.**
Bruce's playbook specifies RDDBF26 / RDDEARLY26 codes and different audience rules.

### SS and SC: Zero BF Calendar Entries

No SS or SC campaigns exist in the calendar from Aug 12 onward.

### BF Send Date Conflicts

| Target Date | Status | Issue |
|-------------|--------|-------|
| 21 Nov | OPEN | No campaign — needs creation |
| 24 Nov | OPEN | No campaign — needs creation |
| 27 Nov | OCCUPIED | RDD-2026-50 exists but uses old codes/audiences |
| 30 Nov | **CONFLICT** | RDD-2026-51 (Braille Signage - 10% Off) occupies this date with a non-BF category promo to "All Subscribers" |

### Key Gaps

1. **No 21 Nov early access send** in any brand's calendar
2. **No 24 Nov main BF send** in any brand's calendar
3. **Nov 30 conflict:** RDD-2026-51 (Braille Signage) must be moved or absorbed
4. **17-day gap** from Nov 10 to Nov 27 with no BF touches to the full RDD list
5. **Promo code mismatch:** VIP10BF vs RDDEARLY26, BFRIDAY vs RDDBF26
6. **Missing campaign ID RDD-2026-47** in the sequence (potential slot for a BF teaser)

### Calendar Staleness

The generated JSON is 26 days old. Live Lark must be verified before any write operations.

---

## H. Coupon Feasibility Findings

Detailed matrix: `Black-Friday-2026/Coupon-QA/coupon-qa-matrix.md`

### Key Technical Concerns

| Concern | Risk | Status |
|---------|------|--------|
| SS/SC shared BigCommerce store — channel-specific coupon restrictions | HIGH | Must verify BigCommerce supports channel-aware promotions preventing cross-store redemption |
| Two-code checkout (10% first-sub + 15% BF) | HIGH | BigCommerce may only accept one coupon per order — must test; if blocked, report to Bruce |
| Auto 5% + BF 15% anti-stacking | HIGH | Regine's auto discount and Victavios's coupon must not combine — requires promotion priority config |
| AEDT timezone in BigCommerce scheduler | MEDIUM | Verify promotion start/end times respect AEDT, not UTC |
| Six codes total to create and test by 13 Nov / 18 Nov | MEDIUM | Timeline is tight — code creation depends on SKU list v1 (20 Oct) |

---

## I. Audience & Suppression Readiness

| Requirement | RDD | SS | SC |
|------------|-----|----|----|
| Past customer segment | PARTIAL (just created, verify) | NOT VERIFIED | NOT VERIFIED |
| 7-day purchaser suppression | **BLOCKED** | NOT VERIFIED | NOT VERIFIED |
| Main BF audience (per brand rules) | PARTIAL (lists exist, not combined) | NOT VERIFIED | NOT VERIFIED |
| Last-chance audience | PARTIAL (1-year list exists) | NOT VERIFIED | NOT VERIFIED |

---

## J. Official SKU List Availability

**Status: PENDING OFFICIAL RELEASE**

| Version | Expected | Available? |
|---------|----------|-----------|
| v1 | 20 Oct 2026 | **NO** — 7 days away |
| v2 | 13 Nov 2026 | No |
| v3 | 19 Nov 2026 | No |

No substitute SKU list has been created. Product eligibility plan documented at:
`Black-Friday-2026/Planning/product-eligibility-plan.md`

---

## K. Playbook Conflicts Requiring Bruce's Confirmation

### K1. Automatic Discount Start Date Conflict

- **Regine's section opening:** "the automatic 5% site discount, **19 Nov 00:00** – 1 Dec 23:59"
- **Regine's setup table:** "23 Nov 00:00 – 1 Dec 23:59 (AEDT)"
- **Risk:** If 19 Nov is correct, the auto discount runs during early access (21–22 Nov), potentially conflicting with the EARLY code. If 23 Nov is correct, early access has no site discount.
- **Question for Bruce:** Which date is correct — does the auto 5% start on 19 Nov or 23 Nov?

### K2. "Sitewide" vs Selected-Product Promotions

- **Banners say:** "5% off sitewide" (RDD, SS)
- **SKU rules say:** Only products with "Own site 5% off = Y" get the discount
- **Risk:** Banners may mislead customers into expecting discounts on all products
- **Question for Bruce:** Should banners say "sitewide" when only selected products are discounted?

### K3. Promo Code Name vs Discount Mismatch

- **RDD-2026-48** (legacy calendar): Code "VIP10BF" but promo text says "15% off"
- **Risk:** Code name suggests 10%, text says 15%
- **Question for Bruce:** Are the legacy calendar promo codes being replaced by the new playbook codes?

### K4. Two-Code Checkout Feasibility

- **Playbook says:** First-sub 10% coupon "can stack with other offers (the automatic 5% and the BF code)"
- **Technical risk:** BigCommerce may only accept one coupon per order
- **Playbook acknowledges this:** "Test first whether BigCommerce and Shopify accept two codes on one order (10% coupon + BF code); if not, tell Bruce."
- **Action:** Must test by 18 Nov

### K5. Legacy Calendar Records vs New Playbook

- Calendar has 4 RDD BF records with old codes (VIP10BF, BFRIDAY, CYBER10) and old audience segmentation
- Playbook specifies new codes (RDDEARLY26, RDDBF26) and different audiences
- **Question for Bruce:** Should the 4 legacy calendar records be updated to match the new playbook, or replaced entirely?

### K6. Nov 30 Scheduling Conflict

- RDD-2026-51 (Braille Signage - 10% Off) is scheduled for Nov 30 — the same date as the BF last-chance/Cyber Monday send
- **Risk:** Two emails to "RDD - All Subscribers" on the same day with conflicting messages (category promo vs BF urgency)
- **Question for Bruce:** Should RDD-2026-51 be moved to a different date?

### K7. Missing Weekly Campaigns During BF Warm-Up

- SS and SC have no calendar entries from Aug 12 onward
- Playbook requires warm-up weeklies from 27 Oct with BF teasers
- **Question for Bruce:** Are SS and SC weekly campaigns being planned separately, or should they be added to the calendar now?

---

## L. Victavios's Preparation Checklist (from Playbook)

| # | Task | Deadline | Status | Dependency |
|---|------|----------|--------|------------|
| 1 | Pick hero products from "Email hero OK = Y" | 24 Oct | BLOCKED | SKU list v1 (20 Oct) |
| 2 | Schedule first warm-up email | 24 Oct | BLOCKED | Hero products selected |
| 3 | Sign-up pop-ups live on all 4 sites | 27 Oct | NOT STARTED | Form creation + testing |
| 4 | First-subscription 10% coupon active | 27 Oct | NOT VERIFIED | BigCommerce setup |
| 5 | BF line added to Welcome flow | 27 Oct | NOT STARTED | Welcome flow update |
| 6 | Low-price acrylic feature email | 9–20 Nov | BLOCKED | SKU list + product validation |
| 7 | All 6 codes created in BigCommerce | 13 Nov | NOT STARTED | SKU list v1 |
| 8 | Test orders for every code | 18 Nov | NOT STARTED | Codes created |
| 9 | 4 BF emails built and approved | 18 Nov | NOT STARTED | Hero products + content |
| 10 | 7-day purchaser suppression segments | 20 Nov | NOT STARTED | Segment creation |
| 11 | AC flows confirmed triggering (RDD, SS) | 20 Nov | PARTIAL (RDD confirmed) | SS audit needed |
| 12 | Thank You + Cross-Sell flows live | 20 Nov | **BLOCKED** (both in Draft) | Flow activation |
| 13 | Send: early access + BF preview | 21 Nov | NOT STARTED | Everything above |
| 14 | Send: main BF | 24 Nov | NOT STARTED | — |
| 15 | Send: BF reminder | 27 Nov | NOT STARTED | — |
| 16 | Send: last chance | 30 Nov | NOT STARTED | — |
| 17 | Confirm all 6 codes expired | 2 Dec 09:00 | NOT STARTED | — |

---

## M. Important Deadlines (Next 30 Days)

| Deadline | Task | Days Away |
|----------|------|-----------|
| **20 Oct** | SKU list v1 from Bruce | 7 |
| **24 Oct** | Hero product selection + first warm-up scheduled | 11 |
| **27 Oct** | Pop-ups live, 10% coupon active, Welcome flow updated | 14 |
| **31 Oct** | (Lorelie) Seasonality adjustments in Google accounts | 18 |
| **9 Nov** | Start low-price acrylic email window | 27 |
| **13 Nov** | All 6 codes created; SKU list v2; GMC Promotions submitted | 31 |

---

## N. Recommended Phase 2 Work

### Immediate (This Week, 13–19 Oct)

1. **Connect Klaviyo MCP to SS and SC accounts** for full audit
2. **Verify RDD "All Purchasers" segment** definition is correct for early access
3. **Confirm with Bruce:** Auto discount start date (19 Nov vs 23 Nov)
4. **Confirm with Bruce:** Legacy calendar record handling (update vs replace)
5. **Confirm with Bruce:** Nov 30 scheduling conflict resolution

### When SKU List v1 Arrives (20 Oct)

6. Import and parse `BF2026SKUlist.xlsx`
7. Cross-reference email-eligible SKUs against BigCommerce product catalog
8. Select hero products from `Email hero OK = Y` candidates
9. Begin warm-up email content planning

### By 27 Oct

10. Create/update sign-up pop-ups on all 4 sites
11. Verify first-subscription 10% coupon is active
12. Add BF messaging to Welcome flow
13. Schedule first warm-up email

### By 13 Nov

14. Create all 6 coupon codes in BigCommerce
15. Build 4 BF email HTML drafts per brand (21, 24, 27, 30 Nov)
16. Update Lark calendar with new BF records

### By 18 Nov

17. Complete coupon QA testing (full matrix)
18. Get all 4 BF emails approved by Bruce
19. Activate Thank You and Cross-Sell flows (RDD — and SS/SC if applicable)

### By 20 Nov

20. Build 7-day purchaser suppression segments (all 3 brands)
21. Verify all flows are triggering
22. Final pre-launch check

---

## Task Summary

| Category | Completed | Pending | Blocked | Not Verified |
|----------|-----------|---------|---------|--------------|
| Directory setup | 15 items | 0 | 0 | 0 |
| Playbook preservation | 1 | 0 | 0 | 0 |
| BF instructions | 5 files | 0 | 0 | 0 |
| Planning docs | 3 files | 0 | 0 | 0 |
| RDD Klaviyo audit | 1 | 3 | 4 | 1 |
| SS Klaviyo audit | 0 | 0 | 0 | 6 |
| SC Klaviyo audit | 0 | 0 | 0 | 6 |
| Lark calendar audit | 1 | 0 | 0 | 0 |
| Coupon feasibility | 1 (matrix) | 0 | 0 | 4 |
| SKU list | 0 | 1 | 1 | 0 |

**No live Klaviyo, Lark, or BigCommerce data was modified during this audit.**

---

_Phase 1 complete. Do not proceed to Phase 2 without explicit user approval._
