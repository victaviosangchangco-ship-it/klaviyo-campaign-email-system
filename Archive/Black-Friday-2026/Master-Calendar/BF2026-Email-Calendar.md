# Black Friday 2026 — Email Send Calendar

Source: Bruce's BF 2026 Playbook v1.0, Victavios section.
All times AEDT (UTC+11).

---

## Warm-Up Period (27 Oct – 20 Nov)

### 27 Oct – 8 Nov: Weekly cadence with BF teasers

| Brand | Content | BF Element |
|-------|---------|------------|
| RDD | Normal weekly cadence | Add one BF teaser line — no discount numbers |
| SS | Normal weekly cadence | Footer teaser only |
| SC | Normal weekly cadence | Product education, no BF mention |

#### Actual send reconciliation — 27 October 2026

The following user-verified Klaviyo sends superseded the planned RDD and SS weekly topics for
27 October. This historical reconciliation does not change the approved Black Friday schedule below.

| Brand / account | Authoritative Lark ID | Historical local workbook ref | Actual sent campaign | Klaviyo campaign ID | Audience | Status | Planned-versus-actual difference |
|-----------------|-----------------------|-------------------------------|----------------------|----------------------|----------|--------|-------------------------------|
| RDD / `XAUdQX` | `RDD-2026-45` | `RDD-2026-57` | `RDD-BF2026-Oct27-Teaser` | `01M5V4D8Y4PBPCG87J63QX0G51` | 60D Active Customers | Sent | Replaced the Lark plan `Pre-Christmas Trading Floor Prep`. The historical workbook also recorded Cork & Pin Boards as displaced. Neither topic was rescheduled. |
| SS / `T7SuPP` | `SS-2026-40` | `SS-2026-40` | `SS-BF2026-Oct27-Teaser` | `01M5VE42HCDXN91ZNT6XGHV6CT` | 60D Active Customers | Sent | Replaced `Halloween Workplace Safety Refresh`. The displaced topic was not rescheduled. |

The native Lark IDs above are authoritative. `RDD-2026-57` remains an audit-only reference to the
retired local workbook and does not replace the existing Lark identity. The runtime JSON fallback is
derived directly from Lark. No future campaign or displaced topic was rescheduled.

### 9–20 Nov: Category features + early access mentions

| Brand | Content | BF Element |
|-------|---------|------------|
| RDD | Category features, gift guide | Mention "customer early access on 21 Nov". One send = low-price acrylic feature (products under $10 — the only email showing these) |
| SS | Safety essentials | No explicit BF messaging |
| SC | Care gift guide | Gentle tone, no hard sell |

---

## BF Campaign Sends

### Send 1: 21 November — Early Access + Subscriber Preview

**Split audience send:**

| Brand | Audience A: Past Customers | Audience B: Other Subscribers |
|-------|---------------------------|-------------------------------|
| RDD | EARLY access code (RDDEARLY26), valid today + tomorrow. Multiple categories + sub-brands | BF preview — RDDBF26 code revealed, **clearly stating it works from 23 Nov, not today** |
| SS | SSEARLY26, several categories | SSBF26 preview, valid from 23 Nov |
| SC | SCEARLY26, gentle tone | Gift guide preview, SCBF26 valid from 23 Nov |
| Stack | No send | No send |

**Suppression:** Exclude 7-day purchasers on all brands.

**CRITICAL:** The 21 Nov subscriber email gives non-customers the BF code early. It must state clearly that the code works **from 23 Nov** — there is no email on 23 Nov itself.

### Send 2: 24 November — Main BF Week

| Brand | Audience | Content | Code |
|-------|----------|---------|------|
| RDD | All engagement lists combined | BF is on — picks across categories and sub-brands | RDDBF26 |
| SS | 60-day active segment | Several categories, business tone | SSBF26 |
| SC | All subscribers | Gift guide with BF code, several categories | SCBF26 |

**Suppression:** 7-day purchasers.

### Send 3: 27 November — Black Friday

| Brand | Audience | Content | Code |
|-------|----------|---------|------|
| RDD | All engagement lists combined | BF code reminder, fresh set of categories + sub-brands | RDDBF26 |
| SS | Same as main | Same, fresh categories | SSBF26 |
| SC | **NO SEND** | — | — |

**Suppression:** 7-day purchasers.

### Send 4: 30 November — Cyber Monday / Last Chance

| Brand | Audience | Content | Code |
|-------|----------|---------|------|
| RDD | 1-year active list | Cyber Monday + last chance (ends tomorrow), fresh categories | RDDBF26 |
| SS | Engaged 240-day + customer list | Fresh categories, last chance | SSBF26 |
| SC | All subscribers | Gentle reminder | SCBF26 |

**Suppression:** 7-day purchasers.

#### Retail Display Direct November 30 draft verification

29 November update: V7 final design and product grid correction. Products are split into Fresh Picks for Your Business (15 products not featured in the actual 21, 24 and 27 Nov sends, CABIN01BLA as product #1, FRESH PICKS pill) and Weekly Recommendations (5 repeats: 83103, CSRA3P, 86112, OBH2, OBHA5). The hero link now opens the Mobile Pedestal Cabinet 3 Drawer page, matching product card 1. The existing ImageKit banner, introduction, RDDBF26 offer, subject, preheader, sender and audience are unchanged. The existing Klaviyo draft 01M8JZ6NYZ1MPJ1ES6RXW6W20J was updated in place (saved template XpBWGH). Readback verified 20 unique cards, headings, prices, images and links, Draft status and no schedule. The earlier live draft already matched V6, so the Last Chance Picks screenshot was a stale view. All 20 SKUs were live-checked on 29 Nov and are eligible for promotion 101. CABIN01BLA shows 4 BigCommerce units (LOW STOCK); Padstow and CSG stock are not verified. Freshness is 15 of 20 (75%) against the sent window, or 50% if the 17 Nov weekly is also counted. HTML RDD-Nov30-CyberMonday-ORIGINAL-HERO-V7.html. Report: Reports/BF2026-Nov30-RDD-V7-Correction-2026-11-29.md. Review only. Open items: warehouse confirmation, 13 Nov v2 and 19 Nov v3 master SKU lists, email-client testing, separate send approval.

30 November update: **V8.** Subject line changed from "Cyber Monday Is Here! Save 15% on Eligible Products" to "Last Chance to Save 15% on Retail & Workspace Essentials". Weekly Recommendations expanded from 5 to 10 products (added 83104, LEC02A, TVSCA55, SSDHPBLA, SSDDWBCALW — all RDDBF26-eligible, verified against bf2026-sku-product-ids.json). Layout changed from centered last card to 5 rows of 2. Total products now 25 (15 Fresh Picks + 10 Weekly Recommendations). CABIN01BLA remains product #1 (4 BigCommerce units — LOW STOCK, warehouse not verified). Corrected freshness: **64% (16/25)** against actual Nov 21, 24 and 27 sends — 9 repeats (83103, CSRA3P, 86112, OBH2, OBHA5, 83104, LEC02A, TVSCA55, SSDHPBLA). Previously reported 80% was incorrect because LEC02A was previously featured. Klaviyo draft 01M8JZ6NYZ1MPJ1ES6RXW6W20J updated in place (template Sb6vws cloned to SFe3BH, 66,332 bytes). Readback verified 25 SKUs, correct subject, Draft status, no schedule. HTML RDD-Nov30-CyberMonday-ORIGINAL-HERO-V8.html. Review only. Open items: warehouse confirmation (CABIN01BLA critical), master SKU lists v2/v3, email-client testing, separate send approval. Superseded by V9 below.

30 November update (later same day): **V9 — FINAL VERSION.** Single targeted change: the hero banner's clickable destination was changed from the single Mobile Pedestal Cabinet 3 Drawer product page to the full storefront range, `https://www.retaildisplaydirect.com.au/products/` (verified live HTTP 200). The hero image, all 25 product cards (CABIN01BLA still product #1), individual product-card links, subject line, preview text, sender and audience are all unchanged from V8. Klaviyo draft 01M8JZ6NYZ1MPJ1ES6RXW6W20J updated in place: template "Automation: Cyber Monday Last Chance" assigned (clone TTg8wn, 66,346 bytes). The platform's own verification-key readback (RDD_FORMS_API_KEY) returned 403 on the template-relationship endpoint — a key-scope limitation, not a write failure. Independently confirmed the write succeeded using the campaign-scoped key (read-only check): assigned template content contains the new `/products/` hero link and all 25 `data-sku` cards; campaign status re-confirmed Draft, not scheduled. HTML RDD-Nov30-CyberMonday-ORIGINAL-HERO-V9.html (V7/V8 retained). Review only. Open items: warehouse confirmation (CABIN01BLA critical, 4 units), master SKU lists v2/v3, email-client testing, separate send approval.

#### Safety Sector November 30 draft verification

29 November update: V7 new hero banner. The hero was replaced with the new Cyber Monday Industrial Wheel Chock banner, hosted at ss/black-friday-2026/2026-11-30/ss-bf2026-nov30-new-hero-rwc180-v7-email-1200.jpg (HTTP 200, original kept unaltered). The pictured chock is the RWC180 Industrial Rubber Wheel Chock 250x250x180mm design, so product #1 stays RWC180 and the hero link now opens its product page. RWC180 is $22.16 with 23 BigCommerce units (Padstow 23, CSG 0; NetSuite not verified) and is eligible for SSBF26 (promotion 45). RWC180 was also featured on 21, 24 and 27 Nov. Only the hero image and link changed: same 20 cards, 10 Fresh Picks and 10 Weekly Recommendations, freshness 9 of 20 (45%). Existing Klaviyo draft 01M8JZ5670BBDXSCFSCG5E3VMW updated in place (saved template TmXDFC); readback verified the banner URL, hero equals product 1, 20 cards, prices, images, links and eligibility, Draft status, no schedule, and unchanged settings. HTML SS-Nov30-LastChance-NEW-HERO-V7.html. Report: Reports/BF2026-Nov30-SS-NewHero-V7-2026-11-29.md. Review only. Open items: warehouse confirmation, 13 Nov v2 and 19 Nov v3 master SKU lists, recent order-event check, email-client testing, separate send approval.

30 November update: **V8.** Two targeted fixes applied. (1) Bottom CTA changed from "SHOP BEFORE IT'S GONE" to "SHOP THE FULL RANGE" (both MSO VML and standard HTML versions). (2) Mobile trust section alignment corrected: added `text-align:center!important; box-sizing:border-box!important` to `.trust-card` responsive CSS and inline `text-align:center` to all 4 trust-card td elements, so the 4 trust items (Australia-Wide Delivery, Up to 10-Year Warranty, 30-Day Returns, Trusted by 100,000+) center properly on mobile. All 20 products, hero banner (RWC180), and remaining content preserved unchanged. Freshness unchanged at 45% (9/20). Klaviyo sync: template R7vr4G assigned to draft 01M8JZ5670BBDXSCFSCG5E3VMW. **API readback returned 403** — known SS key scope limitation (SS_KLAVIYO_API_KEY lacks templates:read; verification requires SS_FORMS_API_KEY or manual Klaviyo UI). RWC180 inventory recheck blocked (BigCommerce shared-store token not accessible via current tools; last verified 29 Nov at 23 units Padstow). HTML SS-Nov30-LastChance-NEW-HERO-V8.html. Review only. Open items: **manual Klaviyo UI verification required** (desktop + mobile preview), warehouse confirmation, master SKU lists v2/v3, email-client testing, separate send approval. Superseded by V9 below.

30 November update (later same day): **V9 — FINAL VERSION.** Single targeted change: the hero banner's clickable destination was changed from the single RWC180 (Industrial Rubber Wheel Chock) product page to the full storefront range, `https://www.safetysector.com.au/products/` (verified live HTTP 200). The hero image, all 20 product cards (RWC180 still product #1), individual product-card links, the V8 "SHOP THE FULL RANGE" CTA fix, the V8 mobile trust-section centering fix, subject line, preview text, sender and audience are all unchanged from V8. Klaviyo draft 01M8JZ5670BBDXSCFSCG5E3VMW updated in place: template "Automation: Cyber Monday Last Chance" assigned (clone UiLqgf, 67,009 bytes). This time the full sync chain — including the SS_FORMS_API_KEY verification readback that returned 403 on V8 — succeeded end-to-end: `RESULT: DRAFT UPDATED + VERIFIED (not scheduled/sent)`. Independently re-confirmed via a direct read of the assigned template: new `/products/` hero link present, 20 `data-sku` cards, "Shop the Full Range" CTA present. Audience (`Tdv6tq`, `Y6Axmi`) unchanged. HTML SS-Nov30-LastChance-NEW-HERO-V9.html (V7/V8 retained). Review only. Open items: warehouse confirmation (RWC180 last verified 29 Nov at 23 units Padstow — recheck still blocked by BigCommerce shared-store token access), master SKU lists v2/v3, email-client testing, separate send approval.

#### SectorCare November 30 draft verification

November 30 V4 introduction verified. Supporting What Matters Most replaces the repeated Gentle Reminder headline. Added a slate divider and outlined SCBF26 coupon in the existing cream panel. Original banner and WAIR01BLA as product #1, both product groups and 20 cards in V3 order verified. Draft / unscheduled. HTML SC-Nov30-GentleReminder-ORIGINAL-HERO-V4.html and saved Klaviyo template UtieF7. Desktop and mobile browser QA passed. Release hold: observed audience is legacy Vetxku, which differs from previously verified consent-qualified lists TBZWeJ and TqLX9s. Rolling purchaser segment Vy5qj7 remains. No audience edits were made. Warehouse confirmation, newer SKU lists and email-client QA pending.

29 November update: High-stock hero V2. SectorCare Foldable Shower Chair with Backrest and Handles (SCAL03SSIL) is the hero and product #1 with 82 BigCommerce catalog units and storefront price AUD $55.80. BigCommerce locations Padstow 82, CSG 0. Bruce’s Padstow + CSG confirmation is pending. 20 unique cards; 6 new SKUs against the prior send window (previously 6). Coupon SCBF26 eligibility verified. V2 SC-Nov30-GentleReminder-HIGH-STOCK-V2.html. Banner https://ik.imagekit.io/5jjsemhse/sc/black-friday-2026/2026-11-30/sc-bf2026-nov30-high-stock-scal03ssil-v2.jpg. Klaviyo draft 01M8K0DX0K5RSZRKGJRS95Z0H2; saved HTML verified with unchanged campaign settings and no schedule. Review only.

| Field | Verified checkpoint |
|---|---|
| Status | Draft / Review only. No Klaviyo send time or schedule. |
| Campaign | SC \| Black Friday Gentle Reminder \| 30 Nov 2026 |
| Campaign and message | [Draft editor](https://www.klaviyo.com/campaign/01M8K0DX0K5RSZRKGJRS95Z0H2/wizard); REST campaign `01M8K0DX0K5RSZRKGJRS95Z0H2`; message `01M8K0DX0Y8RHT4SJ7BVJWEE31`. The URL is derived from the campaign ID. |
| Subject and theme | A Gentle Reminder About Your Black Friday Offer; gentle reminder. |
| Products and freshness | 20 products. The actual November 21 and 24 sends verified; no November 27 SC campaign was found. Manual Portable Wheelchair is new to the comparison window. |
| Hero stock | `WAIR01BLA`; BigCommerce catalog total 23. Padstow and CSG quantities and Bruce confirmation are pending. |
| Included (OR) | SectorCare Subscribers (`TBZWeJ`) and Email List (`TqLX9s`). Live audit found 52 of 52 explicit, reachable subscribers in the combined lists. Four unsubscribed list members remain excluded by Klaviyo. |
| Excluded | SC BF 7-Day Purchaser Suppression (`Vy5qj7`), rolling Zapier Placed Order (`VitPAK`). Legacy `Vetxku` excluded from the audience selection. |
| Estimated recipients | 49; Smart Sending on. |
| Review HTML and QA | `SC-Nov30-GentleReminder-FINAL-REVIEW.html`. Attached HTML verified. Edge desktop and mobile checks passed. |
| Remaining sending blockers | Warehouse quantities, Bruce approval, 13 and 19 November master SKU revisions, and actual email-client QA. |


---

## Post-BF

| Date | Action |
|------|--------|
| 1 Dec 23:59 | Hard stop — all BF activity ends |
| 2 Dec 09:00 | Confirm all 6 codes have expired |
| 7 Dec | Weekly cadence resumes (all brands) |

#### RDD 7 December weekly: proposed featured products (recorded 29 Nov 2026)

Proposed only, not approved. SNAPA3AH (A3 Snap Frame 25mm Silver Aluminium Poster Frame with 3M Tape, $12.15) and SNAPA4AH (A4 Snap Frame 25mm Silver Aluminium Poster Frame with 3M Tape, $11.79) were excluded from the 30 Nov Black Friday send because neither is eligible for RDDBF26 or on the master SKU list. Consider a dedicated "Discover What's New" section ("Explore the latest additions to our retail display range.") with both products, official storefront images and verified prices. Conditions: confirm brand attribution (tracker says Sector Care, BigCommerce RDD lists brand 90 Snap Frames) and launch status (tracker S11 Set Active 13 Oct 2026, never emailed, S12 Email Prep pending). Re-verify price, stock and links before the build. No Dec 7 row exists in the generated calendar, so no Lark record was changed. See Reports/BF2026-Nov30-RDD-NewArrivals-SNAPA3AH-SNAPA4AH-Assessment-2026-11-29.md.

---

## Coupon Code Summary

| Code | Brand | Discount | Valid (AEDT) | Audience |
|------|-------|----------|--------------|----------|
| RDDEARLY26 | RDD | 15% | 21 Nov 00:00 – 22 Nov 23:59 | Past customers |
| SSEARLY26 | SS | 15% | 21 Nov 00:00 – 22 Nov 23:59 | Past customers |
| SCEARLY26 | SC | 15% | 21 Nov 00:00 – 22 Nov 23:59 | Past customers |
| RDDBF26 | RDD | 15% | 23 Nov 00:00 – 1 Dec 23:59 | All email recipients |
| SSBF26 | SS | 15% | 23 Nov 00:00 – 1 Dec 23:59 | All email recipients |
| SCBF26 | SC | 15% | 23 Nov 00:00 – 1 Dec 23:59 | All email recipients |

All codes are **proposed** — status: PENDING CREATION IN BIGCOMMERCE.

---

## No-Send Rules

- No thank-you or review-request emails during BF period
- No BF emails for Stack
- No SC email on 27 Nov
- No email on 23 Nov (the campaign start date)
- No BF emails after 1 Dec 23:59
