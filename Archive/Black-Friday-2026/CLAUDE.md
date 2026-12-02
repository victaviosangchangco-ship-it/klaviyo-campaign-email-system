# CLAUDE.md — Black Friday 2026

This document controls all Black Friday 2026 work inside the Klaviyo Campaign Email System.
It supplements (does not replace) the root `CLAUDE.md`. The root's global safety rules,
brand isolation, and draft-only Klaviyo policy remain in full force.

---

## 1. Authoritative Source

**Read Bruce's playbook before performing any BF task:**

`Black-Friday-2026/Playbook/Black Friday 2026 Playbook.md` — **superseded 20 Oct 2026 by
Playbook v2.1** (source PDF: `C:\Users\Win11\Downloads\Black Friday 2026 Playbook.pdf`,
dated 7 Oct 2026 on the document itself). v2.1 overrides any conflicting guidance below that
was written against v1.0 (8 Oct 2026). Where this file and v2.1 disagree, **v2.1 wins** —
flag any further discrepancy for Bruce rather than silently picking one.

This is the English edition of the Chinese playbook 《2026 黑五执行手册》.

> **CRITICAL: If the English and Chinese editions ever differ, the Chinese edition wins**
> until Bruce updates the English one. Do not silently resolve conflicting instructions
> between the two editions — flag them for Bruce.

## 2. SKU List Authority

The **only** source for BF product eligibility is `BF2026SKUlist.xlsx` issued by Bruce.

- **Never independently select, invent, or propose promotional SKUs.**
- Use only `Email 15% code = Y` (column: `Email 85折码`) SKUs for email coupon eligibility.
- Use only `Email hero OK = Y` (column: `Email 可主推`) SKUs for email hero features.
- Products under $10 inc GST are excluded from BF emails (one dedicated pre-BF email only).
- Excluded classes: Gift, Accessories, Golf Supplies (except EGC001), all Kits, Item Tier R1.
- SKUs marked `缺数据` (missing data) are in no BF activity.

SKU list versions live in `Black-Friday-2026/SKU-Lists/`:
- v1: 20 Oct (set-up work)
- v2: 13 Nov (adjusted for stock)
- v3: 19 Nov (final before early access)

## 3. Promotional Rules

### Email-only discount (15%)
- Codes: RDDBF26, SSBF26, SCBF26 (proposed — verify actual codes with Bruce)
- Valid: 23 Nov 00:00 – 1 Dec 23:59 AEDT
- **Must NOT stack with the automatic 5% site discount.** Final price = 85% of list, not 80.75%.
- Can be combined with the first-subscription 10% coupon only.

### Customer early access (15%)
- Codes: RDDEARLY26, SSEARLY26, SCEARLY26 (proposed)
- Valid: 21 Nov 00:00 – 22 Nov 23:59 AEDT
- Sent only to past customers of each brand.

### Automatic site discount (5%)
- Valid: 23 Nov 00:00 – 1 Dec 23:59 AEDT (per Regine's setup section)
- **NOTE:** Regine's opening paragraph says "19 Nov" but the setup table says "23 Nov 00:00 –
  1 Dec 23:59". This is a **known conflict in Bruce's playbook** — flagged for Bruce's
  clarification. Do not silently pick one.

### Stacking rules

**CORRECTED 20 Oct 2026 per Playbook v2.1 (p.5).** The table below previously said (from
v1.0) that the first-subscription 10% coupon *could* stack with the BF code and the auto
site discount — v2.1 says the opposite. v2.1 is authoritative; treat the first-sub 10%
coupon as **non-stacking with everything**, full stop.

| Combination | Allowed? |
|-------------|----------|
| BF code (15%) + auto site discount (5%) | **NO** — must not stack |
| EARLY code (15%) + auto site discount (5%) | **NO** — early access period has no auto discount |
| First-sub 10% coupon + BF code (15%) | **NO** — v2.1: "cannot be combined with any other offer, including the EARLY and BF codes" |
| First-sub 10% coupon + EARLY code (15%) | **NO** — same v2.1 rule |
| First-sub 10% coupon + auto site discount (5%) | **NO** (not addressed by name in v2.1, but "any other offer" reads as covering it — flag for Bruce if a stacking exception is intended here) |
| BF code + any other code | **NO** |

## 4. Campaign Dates (All AEDT)

| Date | Event | Hard boundary? |
|------|-------|----------------|
| 21 Nov 00:00 | Customer early access opens | Yes |
| 22 Nov 23:59 | Early access ends | Yes |
| 23 Nov 00:00 | Main BF campaign starts | Yes |
| 1 Dec 23:59 | **Hard stop — no extension** | Yes |
| 7 Dec | Weekly cadence resumes | — |

**All dates and times are AEDT (UTC+11).** Never use UTC or another timezone for BF scheduling.

## 5. Email Send Calendar

| Date | RDD | SS | SC |
|------|-----|----|----|
| 21 Nov | Early access (past customers) + BF preview (other subscribers) | Same | Same |
| 24 Nov | Main BF send | Main BF send | Gift guide + BF code |
| 27 Nov | BF reminder | BF reminder | **No send** |
| 30 Nov | Cyber Monday / last chance | Last chance | Gentle reminder |

The 21 Nov subscriber preview must state clearly that the BF code is valid **from 23 Nov**,
not immediately.

## 6. Brand Messaging Rules

| Brand | Role | Tone | Content |
|-------|------|------|---------|
| RDD | Main GMV driver | Promotional, countdown | Multi-category, multi-sub-brand (RDD, ErgoDC, Ergoup, Totguard) |
| SS | Light | Professional, business | Multi-category, no hard-sell |
| SC | Gift / trust | Gentle, supportive | "Gifts for a loved one", multi-category, no countdowns |
| Stack | EGC001 only | — | **No BF emails** |

## 7. Audience & Suppression

| Send | RDD | SS | SC |
|------|-----|----|----|
| Early access (21 Nov) | All past customers | All past customers | All past customers |
| BF main (24 Nov) | All engagement lists combined | 60-day active segment | All subscribers |
| Last chance (30 Nov) | 1-year active list | Engaged 240-day + customer list | All subscribers |
| **Suppression (every send from 21 Nov)** | Exclude 7-day purchasers | Same | Same |

## 8. Stock Rules

When the daily report or SKU list shows a promoted SKU as **Low stock** (Padstow + CSG ≤ 3) or
**Out of stock**: remove it from any email not yet sent. This is checked daily from 21 Nov
(08:30 report; second check at 14:00 on 27 and 30 Nov peak days).

## 9. Integration Reuse

**Use existing integrations.** Do not create duplicate engines or new API wrappers.

- **Klaviyo:** `platform/integrations/klaviyo/` + `Standards/klaviyo-contract.md`
- **BigCommerce:** `platform/integrations/bigcommerce/`
- **Lark:** `platform/integrations/lark/`
- **ImageKit:** `Image kit hosting/` + `npm run imagekit:upload`
- **Templates/Components:** existing `Components/` and `Templates/` directories
- **Brand standards:** `03-Brands MD Files/<CODE>.md` + `config/brands/<CODE>.config.json`

## 10. Operational Rules

1. **Never send or schedule** without explicit human authorisation. Draft creation is the maximum.
2. **Never modify another owner's systems** (Regine's banners, Lorelie's ads, etc.).
3. **Preserve all existing regular campaigns and flows** — BF is additive, not destructive.
4. **Log all actions and campaign changes** in `Black-Friday-2026/Reports/`.
5. **Validate product details** (images, links, prices, stock) before any draft.
6. **Never make assumptions** when Bruce's instructions conflict — flag for clarification.
7. **Report accurately** — distinguish preparation from actual deployment.
8. **Coupon codes are proposed** until verified active in BigCommerce. Use placeholders if unverified.

## 11. File Locations

| What | Where |
|------|-------|
| Playbook | `Black-Friday-2026/Playbook/Black Friday 2026 Playbook.md` |
| SKU lists | `Black-Friday-2026/SKU-Lists/` |
| Master calendar | `Black-Friday-2026/Master-Calendar/` |
| Coupon QA | `Black-Friday-2026/Coupon-QA/` |
| Audience QA | `Black-Friday-2026/Audience-QA/` |
| Reports | `Black-Friday-2026/Reports/` |
| RDD BF campaigns | `Brands/RDD/Campaigns/Black-Friday-2026/` |
| SS BF campaigns | `Brands/SS/Campaigns/Black-Friday-2026/` |
| SC BF campaigns | `Brands/SC/Campaigns/Black-Friday-2026/` |

## 12. Phase Control

Do not proceed to the next phase without explicit user approval:
- **Phase 1:** Setup, readiness audit, planning (CURRENT)
- **Phase 2:** SKU list processing, hero selection, campaign HTML drafts
- **Phase 3:** Coupon creation, audience building, testing
- **Phase 4:** Final approval, Klaviyo draft creation
- **Phase 5:** Campaign execution (21 Nov – 1 Dec)

---

_Created 2026-10-13 from Bruce's BF 2026 Playbook v1.0._
