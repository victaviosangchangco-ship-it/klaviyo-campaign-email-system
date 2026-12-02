# BF2026 Phase 1.5 — Readiness Validation

**Date:** 13 October 2026
**Author:** Victavios (via Claude Code)
**Playbook version:** v1.0 (8 Oct 2026)
**Audit method:** Live Klaviyo API (3 brands) + Live Lark API (RDD + SS) + read-only inspection

---

## Executive Summary

Phase 1.5 completed full live audits of all three Klaviyo accounts and the live Lark calendars.
Key findings:

1. **Lark calendar is significantly updated** from the stale JSON — SS now has 6 BF-window
   campaigns, the Nov 30 conflict is resolved, and dates have shifted. But the calendar uses
   different promo codes and a different send structure than Bruce's playbook.
2. **SS Klaviyo is partially ready** — core lists and segments exist, flow templates are present
   but flow live/draft status cannot be confirmed (missing `flows:read` API scope).
3. **SC Klaviyo has critical blockers** — no verified sending domain, no past-customer segment,
   no BF history, and no Lark calendar integration at all.
4. **RDD status unchanged** from Phase 1 — Thank You and Cross-Sell flows still in Draft.
5. **All three brands** lack 7-day purchaser suppression segments.
6. **6 questions for Bruce** remain (updated from 7 — the Nov 30 conflict is now resolved).

---

## A. Verified Live Klaviyo Findings

### A1. RDD (Account XAUdQX — Retail Display Direct)

*Audited via: Klaviyo MCP connector (direct) + local tooling*

| Category | Item | Status | Detail |
|----------|------|--------|--------|
| **Campaigns** | 2026 BF drafts | **BLOCKED** | Zero BF drafts exist |
| | 2025 BF reference | READY | 4 campaigns available as reference |
| | Current weekly cadence | READY | RDD-2026-43 (Oct 11) most recent |
| **Segments** | Past customer (early access) | PARTIAL | "RDD \| All Purchasers \| All time" (SrNMNT) — created Oct 13, verify definition |
| | 60-day active | READY | "60D Active Customers" (RJbEzz) |
| | 7-day purchaser suppression | **BLOCKED** | Does not exist |
| **Lists** | Main subscriber list | READY | "Email List" (SgePwp) |
| | 30-week active | READY | "Active Users in last 30 weeks" (Tq4SSq) |
| | 1-year active | READY | "Active in the last one year (clone)" (RszNad) |
| **Flows** | Welcome Series | **LIVE** (v1) | Needs BF messaging addition |
| | Abandoned Checkout | **LIVE** (v1) | Triggering ✓ |
| | Browse Abandonment | **LIVE** (v1) | Triggering ✓ |
| | Customer Thank You | **DRAFT** | **BLOCKER** — must be live by 20 Nov |
| | Cross-Sell (Fulfilled Order) | **DRAFT** | **BLOCKER** — must be live by 20 Nov |
| | Customer Winback | **LIVE** (v1) | OK |
| | Price Drop Notification | **LIVE** (v1) | OK |
| **Forms** | Sign-up forms | PARTIAL | 2 generic forms live; no 2026 BF form |
| | First-sub 10% coupon | NOT VERIFIED | Cannot confirm via API |
| **Templates** | Campaign templates | READY | 30+ templates |
| | BF templates | **BLOCKED** | None created |
| **Config** | Sending domain | READY | `sales@retaildisplaydirect.com.au` verified |
| | Audience in config | READY | Can be set per campaign |

### A2. Safety Sector (Account T7SuPP)

*Audited via: Local multi-brand Klaviyo client (brand-parameterized API). MCP connector is RDD-only.*

| Category | Item | Status | Detail |
|----------|------|--------|--------|
| **Connectivity** | API access | READY | Account T7SuPP confirmed live |
| | API scope | PARTIAL | **Missing `flows:read` and `forms:read`** — upgrade needed |
| **Segments** | 60-day active (BF main audience) | READY | "60D Active Customers" (UuyeSE) ✓ |
| | Engaged 240-day (last chance) | READY | "Engaged 240D" (Tdv6tq) ✓ |
| | Past customer (early access) | **BLOCKED** | Does not exist — must be created |
| | 7-day purchaser suppression | **BLOCKED** | Does not exist — must be created |
| **Lists** | Main subscriber list | READY | "Email List" (TvB2sC) |
| | Customer list | READY | "Safety Sector Customer List" (Y6Axmi) |
| | All list | READY | "All" (QWJ2Rr) |
| | Cross-contamination? | FLAG | "Rdd Customer List" (S6wERj) in SS account — investigate |
| **Flows** | Welcome Series | PARTIAL | Templates exist (Email 1–4, updated Oct 10). **Cannot confirm LIVE** (no `flows:read` scope) |
| | Abandoned Checkout | PARTIAL | Templates exist (Email 1–3, updated Oct 10). **Cannot confirm LIVE** |
| | Browse Abandonment | PARTIAL | Template exists (Email 1, updated Oct 11). **Cannot confirm LIVE** |
| | Customer Winback | PARTIAL | Templates exist (Email 1–2, updated Oct 10). **Cannot confirm LIVE** |
| | Price Drop | PARTIAL | Template exists (Email 1, updated Oct 10). **Cannot confirm LIVE** |
| | Back In Stock | PARTIAL | Template exists; BIS metric present. **Cannot confirm LIVE** |
| | Thank You / Post-Purchase | **NOT FOUND** | No template exists — **gap** |
| | Cross-Sell | **NOT FOUND** | No template exists — **gap** |
| **Forms** | Sign-up forms | NOT VERIFIED | Cannot query (missing `forms:read`). Form metrics exist |
| | First-sub 10% coupon | NOT VERIFIED | |
| **Campaigns** | 2026 BF drafts | NOT STARTED | Zero BF drafts |
| | 2025 BF reference | READY | 2 campaigns (G Black Friday, G Black Friday -1) |
| | Total campaigns sent | READY | 61 campaigns on record |
| **Config** | Sending domain | READY | `sales@safetysector.com.au` verified |
| | Audience in config | **BLOCKED** | `audience.name: null`, `audience.id: null` — must be set |
| **E-commerce** | BigCommerce integration | READY | Full metric set (58 metrics): Placed Order, Started Checkout, etc. |

### A3. SectorCare (Account W2Ua5v)

*Audited via: Local multi-brand Klaviyo client. MCP connector is RDD-only.*

| Category | Item | Status | Detail |
|----------|------|--------|--------|
| **Connectivity** | API access | READY | Account W2Ua5v confirmed live |
| | API scope | PARTIAL | **Missing `flows:read` and `forms:read`** — upgrade needed |
| **Segments** | All subscribers (BF main audience) | N/A | Use list-based audience (see Lists below) |
| | VIP Eligible | INFO | "SC - VIP Eligible" (Rs8XaC) |
| | Winback Eligible | INFO | "SC - Winback Eligible" (TiVTA2) |
| | Past customer (early access) | **BLOCKED** | Does not exist — must be created |
| | 7-day purchaser suppression | **BLOCKED** | Does not exist — must be created |
| **Lists** | All Subscribers | READY | "All Subscribers" (Rp5ZJF) + "SC - All Subscribers" (Vetxku) — verify which is primary |
| | SectorCare Subscribers | READY | "SectorCare Subscribers" (TBZWeJ) |
| | SectorCare Customers | READY | "SectorCare Customers" (RKhGyB) — potential early access source |
| | Email List | READY | "Email List" (TqLX9s) |
| | B2B Contacts | INFO | "SectorCare B2B Contacts" (W43eEe) |
| | NDIS Enquiries | INFO | "NDIS Enquiries" (WQEzTm) |
| **Flows** | Welcome Series | PARTIAL | Templates exist (Email 1–3, updated Oct 10–11). **Cannot confirm LIVE** |
| | Abandoned Checkout | PARTIAL | Templates exist (Email 1–3, updated Oct 10). **Cannot confirm LIVE** |
| | Abandoned Cart | PARTIAL | Templates exist (Email 1–3, updated Oct 10). **Cannot confirm LIVE** |
| | Browse Abandonment | PARTIAL | Templates exist (Email 1–2). **Cannot confirm LIVE** |
| | Post Purchase Onboarding | PARTIAL | Templates exist (Email 1–2, updated Sep 9). **Cannot confirm LIVE** |
| | Back In Stock | PARTIAL | Template exists. BIS form metrics present |
| | Cross-Sell | **NOT FOUND** | No template exists — **gap** (but SC flows are Q1 2027 backlog) |
| **Forms** | Sign-up forms | NOT VERIFIED | Cannot query. Form metrics exist |
| | First-sub 10% coupon | NOT VERIFIED | |
| **Campaigns** | 2026 BF drafts | NOT STARTED | Zero BF drafts or BF history (only 9 total campaigns ever) |
| **Config** | Sending domain | **BLOCKED** | `sender.fromEmail: null` — **must be verified** before any BF draft |
| | Audience in config | **BLOCKED** | `audience.name: null`, `audience.id: null` — must be set |
| **E-commerce** | BigCommerce integration | READY | Metrics present (49 total). Note: duplicate Placed Order / Started Checkout metrics — possible prior integration reset |

---

## B. Updated RDD Findings

No changes from Phase 1 audit. RDD flow status confirmed via MCP on 13 Oct:

- Thank You: still **DRAFT** (both v1 RTuz3W and v2 UpRTUM)
- Cross-Sell: still **DRAFT** (both v1 YqdxW8 and v2 UV6VMF)
- These remain the #1 RDD blocker for the 20 Nov deadline.

---

## C. Live Lark Calendar Reconciliation

**Source:** Live Lark API (read-only), queried 13 Oct 2026
**Records:** 113 total (55 RDD + 51 SS mapped, 7 unmapped)
**SC:** Not in Lark (no SC calendar base configured)

### C1. Major Changes from Stale JSON (Sep 17)

| Change | Stale (Sep 17) | Live (Oct 13) |
|--------|---------------|---------------|
| SS BF campaigns | ZERO | 6 campaigns in BF window |
| RDD-2026-50 date | Nov 27 (Friday) | **Nov 24 (Tuesday)** |
| RDD-2026-49 date | Nov 10 | **Nov 17** |
| RDD-2026-51 | Nov 30, pending, BRAILLE10 | **Dec 3, SUPERSEDED** — conflict resolved |
| RDD-2026-48 audience | RDD - VIP Subscribers | **60D Active Customers** |
| RDD-2026-50 audience | RDD - All Subscribers | **60D Active Customers** |
| Total campaigns | ~53 (RDD only) | 106 (55 RDD + 51 SS) |

### C2. BF Window Campaigns (Live)

| Date | RDD | SS |
|------|-----|----|
| Oct 20 | RDD-2026-45 (moved from Oct 29) | — |
| **Oct 27** | RDD-2026-44 (Cork & Pin Boards) | SS-2026-39 (Halloween Safety) |
| **Nov 3** | RDD-2026-48 (BF VIP Preview, VIP10BF) | SS-2026-42 (BF VIP Early Access, BFCMVIP10) |
| **Nov 10** | RDD-2026-46 (Brochure Stands) | SS-2026-41 (Cable Protectors) |
| **Nov 17** | RDD-2026-49 (BF Preview) | SS-2026-49 (Get Site-Ready) |
| **Nov 24** | RDD-2026-50 (BF Sale, BFRIDAY) | SS-2026-43 (BF Week, BLACKFRIDAY15) |
| **Dec 1** | RDD-2026-52 (Cyber Monday, CYBER10) | SS-2026-44 (Cyber Monday, CYBER10) |
| Dec 8 | RDD-2026-53 (Christmas) | SS-2026-45 (Christmas) |

### C3. Nov 30 Conflict — RESOLVED

RDD-2026-51 (Braille Signage) was superseded on Sep 25 and moved to Dec 3. No collision
with BF sends. This is no longer a question for Bruce.

### C4. Playbook vs Live Calendar — Gap Analysis

| Playbook Requirement | Calendar Status | Gap |
|---------------------|----------------|-----|
| **21 Nov early access send** | **MISSING** | No campaign exists. Critical gap — this is the loyalty/EARLY code reveal |
| 24 Nov main BF send | READY | RDD-2026-50, SS-2026-43 exist |
| **27 Nov BF reminder** | **MISSING** | No campaign exists |
| **30 Nov last chance** | **MISSING** | Cyber Monday is on Dec 1 instead (RDD-2026-52, SS-2026-44) |
| SC campaigns (any date) | **MISSING** | SC has no Lark calendar at all |
| Oct 27 warm-up | READY | RDD-2026-44, SS-2026-39 exist |
| Nov 3 VIP early send | READY | RDD-2026-48, SS-2026-42 exist |

### C5. Promo Code Discrepancies

| Calendar Code | Playbook Code | Brand | Issue |
|--------------|---------------|-------|-------|
| VIP10BF | RDDEARLY26 | RDD | Different code; VIP10BF name suggests 10% but text says 15% |
| BFCMVIP10 | SSEARLY26 | SS | Different code; same 10%-vs-15% ambiguity |
| BFRIDAY | RDDBF26 | RDD | Different code |
| BLACKFRIDAY15 | SSBF26 | SS | Different code |
| CYBER10 (shared) | RDDBF26 / SSBF26 | Both | Calendar has separate Cyber Monday code; playbook reuses BF code |
| — | SCEARLY26, SCBF26 | SC | Calendar has nothing for SC |

---

## D. October 27 Setup Dependencies

Full checklist: `Black-Friday-2026/Planning/october-27-readiness-checklist.md`

| Task | RDD | SS | SC | Stack |
|------|-----|----|----|-------|
| Sign-up pop-up live | PARTIAL (2 forms live) | NOT VERIFIED (no `forms:read`) | NOT VERIFIED | NOT VERIFIED |
| Pop-up routes to correct list | TO VERIFY | TO VERIFY | TO VERIFY | TO VERIFY |
| BF teaser line in pop-up | NOT STARTED | NOT STARTED | NOT STARTED | NOT STARTED |
| First-sub 10% coupon | NOT VERIFIED | NOT VERIFIED | NOT VERIFIED | NOT VERIFIED |
| One-use-per-person | NOT VERIFIED | NOT VERIFIED | NOT VERIFIED | NOT VERIFIED |
| Welcome flow BF message | NOT STARTED | NOT STARTED | NOT STARTED | NOT STARTED |
| Past customer segment | PARTIAL | **BLOCKED** | **BLOCKED** | N/A |
| 7-day suppression segment | **BLOCKED** | **BLOCKED** | **BLOCKED** | N/A |

---

## E. Outstanding Technical Blockers

### Priority 1 — Blocks BF Draft Creation

| Blocker | Brand(s) | Action | Owner |
|---------|----------|--------|-------|
| SC sending domain not verified | SC | Verify `sales@sectorcare.com.au` in Klaviyo | Victavios |
| SS/SC audience not set in config | SS, SC | Set `audience.name`/`audience.id` in brand configs | Victavios |
| Thank You flow in Draft | RDD | Activate v1 or v2 by 20 Nov | Victavios |
| Cross-Sell flow in Draft | RDD | Activate v1 or v2 by 20 Nov | Victavios |

### Priority 2 — Blocks BF Audience Sends

| Blocker | Brand(s) | Action | Owner |
|---------|----------|--------|-------|
| No past-customer segment | SS, SC | Create "All Purchasers" segments | Victavios |
| No 7-day suppression segment | ALL | Create dynamic segments | Victavios |
| SS/SC API key scope | SS, SC | Add `flows:read`, `forms:read` scopes | Victavios (Klaviyo UI) |

### Priority 3 — Blocks Full Audit

| Blocker | Brand(s) | Action | Owner |
|---------|----------|--------|-------|
| SS/SC flow status unknown | SS, SC | Upgrade API scopes, then verify | Victavios |
| SC not in Lark calendar | SC | Decision from Bruce (Q6) | Bruce |
| Promo code discrepancy | ALL | Decision from Bruce (Q4) | Bruce |
| SKU list v1 not released | ALL | Await 20 Oct | Bruce |

---

## F. Questions for Bruce

Updated from Phase 1 — reduced from 7 to 6 (Nov 30 conflict resolved).

Full draft message: `Black-Friday-2026/Planning/bruce-clarification-request.md`

| # | Question | Type | Urgency |
|---|----------|------|---------|
| 1 | Auto discount start: 19 Nov or 23 Nov? | Fact check | Before Nov setup |
| 2 | "Sitewide" banner vs selected-product discount | Fact check | Before banner design |
| 3 | Two-code checkout (10% + 15%) feasibility | Technical | Before 13 Nov |
| 4 | Calendar codes vs playbook codes (which are authoritative?) | Confirmation | Before code creation |
| 5 | Missing 21 Nov and 27 Nov calendar sends | Calendar gap | Before 27 Oct |
| 6 | SC has no Lark calendar — how to manage? | Calendar gap | Before 27 Oct |

---

## G. Priority-Ranked Next Actions

### This Week (13–19 Oct)

| # | Action | Effort | Dependency |
|---|--------|--------|------------|
| 1 | **Send Bruce clarification request** (6 questions) | Low | None |
| 2 | **Upgrade SS/SC API keys** — add `flows:read`, `forms:read` | Low | Klaviyo admin access |
| 3 | **Verify SC sending domain** (`sales@sectorcare.com.au`) | Low | Klaviyo admin access |
| 4 | **Set SS/SC audience in config** | Low | Decide which list/segment |
| 5 | **Verify RDD past-customer segment** definition | Low | None |
| 6 | **Investigate "Rdd Customer List" in SS** account | Low | None |
| 7 | **Regenerate calendar JSON** from live Lark (`npm run calendar:import`) | Medium | Lark XLSX export |

### When SKU List v1 Arrives (20 Oct)

| # | Action | Effort | Dependency |
|---|--------|--------|------------|
| 8 | Import and parse BF2026SKUlist.xlsx | Medium | SKU list |
| 9 | Cross-reference email-eligible SKUs vs BigCommerce | Medium | SKU list |
| 10 | Select hero products (`Email hero OK = Y`) | Medium | SKU list |

### By 27 Oct

| # | Action | Effort | Dependency |
|---|--------|--------|------------|
| 11 | Create/update sign-up pop-ups (4 sites) | Medium | Form design |
| 12 | Verify first-sub 10% coupon is active | Medium | BigCommerce access |
| 13 | Add BF line to Welcome flow (all brands) | Low | Flow access |
| 14 | Create past-customer segments (SS, SC) | Low | Klaviyo access |
| 15 | Create 7-day suppression segments (all 3) | Low | Klaviyo access |
| 16 | Schedule first warm-up email | Medium | Hero products selected |

### By 20 Nov

| # | Action | Effort | Dependency |
|---|--------|--------|------------|
| 17 | Activate Thank You flow (RDD) | Medium | Flow review/approval |
| 18 | Activate Cross-Sell flow (RDD) | Medium | Flow review/approval |
| 19 | Create SS Thank You + Cross-Sell templates | High | Design + approval |
| 20 | Build 4 BF email HTML drafts per brand | High | Content + hero products |
| 21 | Create all coupon codes in BigCommerce | Medium | Bruce's code decision |
| 22 | Complete coupon QA matrix | High | Codes created |

---

## H. Files Created or Modified in Phase 1.5

### New Files

| File | Purpose |
|------|---------|
| `Black-Friday-2026/Reports/BF2026-Phase-1.5-Validation.md` | This report |
| `Black-Friday-2026/Planning/october-27-readiness-checklist.md` | Oct 27 deadline preparation |

### Modified Files

| File | Change |
|------|--------|
| `Black-Friday-2026/Planning/bruce-clarification-request.md` | Updated with live Lark findings; reduced from 7 to 6 questions |

### Unchanged (Preserved from Phase 1)

| File | Status |
|------|--------|
| `Black-Friday-2026/Reports/BF2026-Phase-1-Readiness-Audit.md` | Preserved as historical record |
| `Black-Friday-2026/Playbook/Black Friday 2026 Playbook.md` | Unchanged (verbatim) |
| `Black-Friday-2026/CLAUDE.md` | Unchanged |
| All brand CLAUDE.md pointers | Unchanged |

---

## Audit Integrity

- **No live Klaviyo data was modified.** All queries were read-only (GET requests).
- **No Lark records were created, edited, or deleted.** Live Lark queries were pure GET.
- **No BigCommerce data was modified.** Coupon/promotion checks are documented but not executed.
- **No campaign HTML was generated.** This is a readiness audit, not a production phase.
- **MCP connector limitation documented.** SS/SC audited via local multi-brand tooling, not MCP.

---

_Phase 1.5 complete. Do not proceed to Phase 2 without explicit user approval._
