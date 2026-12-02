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

---

## Post-BF

| Date | Action |
|------|--------|
| 1 Dec 23:59 | Hard stop — all BF activity ends |
| 2 Dec 09:00 | Confirm all 6 codes have expired |
| 7 Dec | Weekly cadence resumes (all brands) |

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
