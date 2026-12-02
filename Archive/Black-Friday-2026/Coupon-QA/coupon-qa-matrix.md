# Coupon QA Matrix — BF 2026

All codes are PROPOSED. None are created yet. This matrix defines the tests required
once codes exist in BigCommerce.

## Codes to Create (Marketing > Promotions > Coupon promotion)

| Code | Brand | Discount | Valid (AEDT) | SKU Scope |
|------|-------|----------|--------------|-----------|
| RDDEARLY26 | RDD | 15% | 21 Nov 00:00 – 22 Nov 23:59 | Email 85折码 = Y, site = RDD |
| SSEARLY26 | SS | 15% | 21 Nov 00:00 – 22 Nov 23:59 | Email 85折码 = Y, site = SS |
| SCEARLY26 | SC | 15% | 21 Nov 00:00 – 22 Nov 23:59 | Email 85折码 = Y, site = SC |
| RDDBF26 | RDD | 15% | 23 Nov 00:00 – 1 Dec 23:59 | Email 85折码 = Y, site = RDD |
| SSBF26 | SS | 15% | 23 Nov 00:00 – 1 Dec 23:59 | Email 85折码 = Y, site = SS |
| SCBF26 | SC | 15% | 23 Nov 00:00 – 1 Dec 23:59 | Email 85折码 = Y, site = SC |

**Deadline: All 6 codes created by 13 Nov.**
**Testing deadline: 18 Nov.**

## Test Matrix (per code)

### T1: Basic Discount

| Test | Expected | Status |
|------|----------|--------|
| Apply code to eligible SKU | 15% off list price | PENDING |
| Final price calculation | 85% of list (e.g. $100 → $85) | PENDING |
| Apply to ineligible SKU | Code rejected / no discount | PENDING |

### T2: Channel Isolation (SS + SC shared store)

| Test | Expected | Status |
|------|----------|--------|
| SSBF26 on safetysector.com.au | Works | PENDING |
| SSBF26 on sectorcare.com.au | **Fails** | PENDING |
| SCBF26 on sectorcare.com.au | Works | PENDING |
| SCBF26 on safetysector.com.au | **Fails** | PENDING |
| SSEARLY26 on sectorcare.com.au | **Fails** | PENDING |
| SCEARLY26 on safetysector.com.au | **Fails** | PENDING |

### T3: No Stacking with Auto 5%

| Test | Expected | Status |
|------|----------|--------|
| BF code + auto 5% site discount active | Total = 15% off (not 19.25% / 80.75%) | PENDING |
| EARLY code during early access (no auto discount active) | 15% off only | PENDING |

### T4: First-Subscription 10% Coupon Stacking

**CORRECTED 20 Oct 2026 per Playbook v2.1 (p.5).** This section originally assumed (from
v1.0) that the 10% first-sub coupon and the BF code could both apply. v2.1 states the
10% coupon "cannot be combined with any other offer, including the EARLY and BF codes" —
the opposite. Treat it as non-stacking with everything. See the same correction already
made in `Black-Friday-2026/CLAUDE.md` §3.

| Test | Expected | Status |
|------|----------|--------|
| 10% first-sub coupon + BF code (15%) | **Rejected / only one applies** — v2.1 non-stacking | PENDING |
| 10% first-sub coupon + EARLY code (15%) | **Rejected / only one applies** — same rule | PENDING |
| 10% first-sub coupon used twice | **Second use rejected** (one per person) | PENDING |
| BigCommerce enforces "cannot combine" for this code | Need to verify (RDD, SS, SC) | PENDING |
| Shopify enforces "cannot combine" for this code (Stack site) | Need to verify | PENDING |

### T5: Date Validity

| Test | Expected | Status |
|------|----------|--------|
| EARLY codes before 21 Nov 00:00 AEDT | Rejected | PENDING |
| EARLY codes after 22 Nov 23:59 AEDT | Rejected | PENDING |
| BF codes before 23 Nov 00:00 AEDT | Rejected | PENDING |
| BF codes after 1 Dec 23:59 AEDT | Rejected | PENDING |

### T6: Edge Cases

| Test | Expected | Status |
|------|----------|--------|
| Code on product under $10 inc GST | Depends on SKU list (likely N) | PENDING |
| Code on excluded class (Gift, Accessories) | Code rejected | PENDING |
| Code leaks to deal site — works on eligible products only | Confirmed by design | PENDING |

## Technical Concerns

1. **SS/SC shared BigCommerce store:** Channel-specific coupon restrictions are essential.
   BigCommerce's channel-aware promotion system must be verified.
2. **Two-code checkout:** BigCommerce may only accept one coupon per order. If so, the
   first-sub 10% coupon cannot stack with BF codes — must report to Bruce.
3. **Auto discount vs coupon conflict:** The automatic 5% site discount is set up separately
   (by Regine). Ensure BigCommerce's promotion priority system prevents double-dipping.
4. **AEDT timezone in BigCommerce:** Verify BigCommerce promotion scheduler respects AEDT
   start/end times, not UTC or another default.

---

## Update 25 Nov 2026

- SSBF26 (promo 45) and SCBF26 (promo 46): override-when-higher enabled; $500+ carts accept the code and the $30 offer is replaced, not stacked (checkout-verified). Total cap still 100 each (code-level cap needs code recreate).
- RDDBF26 (V2 coupon 92): total cap removed (max_uses 0); still stacks with promo 100 ($10 off $200); V3 migration proposed.
- Promo 35: deleted. Early Access codes remain disabled.
- Known gap: SS/SC coupons discount the whole basket once one eligible item is present (not eligible-only).
- Evidence: `checkout-suite-2026-11-25-*.json`, `backups/`, `scheduler-logs/`.

---

## Update 25 Nov 2026 (final implementation)

| Code | Object | State now |
|---|---|---|
| SSBF26 | V3 promo 45, code id 74 | ENABLED; 15% eligible-only (item filter = 88-product list); total cap none; per-customer 1; replaces automatic offers; 2 prior redemptions reset |
| SCBF26 | V3 promo 46, code id 73 | ENABLED; 15% eligible-only (52-product list); total cap none; per-customer 1; replaces automatic offers |
| RDDBF26 | V3 promo 101, code id 94 (migrated from V2 coupon 92) | ENABLED; 15% eligible-only (137-product list); total cap none; per-customer 1; replaces the $10 offer; V2 coupon 92 disabled and renamed (rollback asset); 2 prior redemptions reset |
| Promo 35 | deleted | n/a |
Earlier statements above about caps of 100, whole-basket discounting and RDD stacking are superseded. Evidence: `checkout-suite2-2026-11-25-final-*.json`. Report: `Reports/BF2026-Promotion-Final-Implementation-Report-2026-11-25.md`.
