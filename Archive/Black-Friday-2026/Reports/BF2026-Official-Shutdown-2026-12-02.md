# BF2026 Official Coupon/Promotion Shutdown — 2026-12-02

Authorised production shutdown of all 6 Black Friday 2026 coupon codes (RDD, SS, SC), executed
after the promotional period's official end (1 Dec 2026, 23:59:59 AEDT).

- Execution timestamp: **2026-12-02 09:45 AEDT** / **2026-12-02 06:45 PHT** (UTC 2026-12-01 22:45:42–22:45:47)
- Scripts: `Black-Friday-2026/Coupon-QA/bf-shutdown-dec1.js` (disable + readback),
  `Black-Friday-2026/Coupon-QA/bf-shutdown-storefront-verify.js` (non-transactional redemption check)
- Pre-change snapshot: `Black-Friday-2026/Coupon-QA/backups/PRE-CHANGE-SNAPSHOT-2026-12-01T22-44-15-058Z.json`
- Logs: `Black-Friday-2026/Coupon-QA/scheduler-logs/shutdown-dec1-2026-12-01.log`

## Result table

| Brand | Coupon code | Promotion ID | Previous status | Final status | Action taken | Redemption verification |
|-------|------------|---------------|------------------|----------------|----------------|--------------------------|
| RDD | RDDBF26 | V3 Promo 101 (code id 94) | ENABLED | **DISABLED** | API PUT status→DISABLED, readback-confirmed | Guest storefront: coupon rejected, "not valid" (HTTP 400) |
| RDD | RDDEARLY26 | V2 Coupon 91 | DISABLED (already, since 23 Nov) | DISABLED | No change (idempotent) | Guest storefront: rejected, "has been disabled" (HTTP 400) |
| SS | SSBF26 | V3 Promo 45 (code id 74) | ENABLED | **DISABLED** | API PUT status→DISABLED, readback-confirmed | Guest storefront: coupon rejected, "not valid" (HTTP 400) |
| SS | SSEARLY26 | V3 Promo 43 (code id 69) | DISABLED (already, since 23 Nov) | DISABLED | No change (idempotent) | Guest storefront: rejected, "not valid" (HTTP 400) |
| SC | SCBF26 | V3 Promo 46 (code id 73) | ENABLED | **DISABLED** | API PUT status→DISABLED, readback-confirmed | Guest storefront: coupon rejected, "not valid" (HTTP 400) |
| SC | SCEARLY26 | V3 Promo 44 (code id 70) | DISABLED (already, since 23 Nov) | DISABLED | No change (idempotent) | Guest storefront: rejected, "not valid" (HTTP 400) |

Final redemption counts at shutdown (no new redemptions occurred during this operation):
RDDBF26 5 uses, SSBF26 0 uses, SCBF26 1 use; all three EARLY codes 0 uses.

## Scope guards

- **No coupon or promotion record deleted.** All 6 remain in BigCommerce for historical reporting.
- **Unrelated promotions confirmed untouched** (re-read after the shutdown writes):
  - RDD Promo 100 "Black Friday Website promotions" (automatic $10/$200, website-wide) — status ENABLED, unchanged.
  - SS/SC Promo 47 "Black Friday Promotions" (automatic $30/$500, shared store) — status ENABLED, unchanged.
  - RDD Promos 97/98/99 (desk-bundle gift / A4 sign frame automatics) — not written to.
- No Monthly Deals, product prices, or Klaviyo campaigns/flows were touched.

## Verification method

Non-transactional: public Storefront API guest cart created per brand (no login, no payment),
coupon application attempted for each code, response captured, cart deleted immediately after.
No orders were placed on any storefront.

## Errors / outstanding issues

None. All 6 writes (3 disable, 3 no-op) and all 6 storefront checks completed successfully on
the first authenticated attempt (after one script path fix during the verification step, corrected
before results were recorded above).
