# BF2026: Welcome Coupon Implementation — Final Report

**Date:** 2026-11-02  
**Outcome:** SS CREATED DISABLED · SC CREATED DISABLED · RDD UNCHANGED DISABLED  
**Sanitised:** no credential values, fragments, headers or environment values appear in this report.

---

## 1. Result table

| Brand | Code | Status | Promotion ID | Code ID | V2 Shadow ID | Channel | Category count |
|---|---|---|---|---|---|---|---|
| **SS** | SSJOIN20 | **CREATED DISABLED** | 36 | 64 | 64 (disabled) | 1 (SS only) | 34 |
| **SC** | SCJOIN50 | **CREATED DISABLED** | 37 | 65 | 65 (disabled) | 1786273 (SC only) | 67 |
| **RDD** | RDDJOIN10 | **UNCHANGED DISABLED** | Legacy V2 coupon 87 | — | — | RDD store (ugqmr0qfvf) | 135 |

## 2. Credential configuration

| Item | Status |
|---|---|
| SS/SC replacement credential (`SSSC_COUPON_MGR_V2_ACCESS_TOKEN`) | **CONFIGURED** in `Brands/_shared/.env` |
| RDD replacement credential (`RDD_COUPON_MGR_V2_ACCESS_TOKEN`) | **CONFIGURED** in `Brands/RDD/.env` |
| Method | Local script read TXT files from `Downloads/`, parsed access token internally, appended to `.env`. No values printed, no command-line arguments, no conversation exposure |
| Old `COUPON_MGR_ACCESS_TOKEN` | Still present in both `.env` files. **Pending manual removal** after old API accounts are revoked |

## 3. Authentication and store identity

| Store | Authentication | Store identity |
|---|---|---|
| SS/SC (`498h0egvgn`) | **PASS** | **VERIFIED** (promotion id 35 present, 33 promotions) |
| RDD (`ugqmr0qfvf`) | **PASS** | **VERIFIED** (RDDJOIN10 coupon 87 present, disabled, 135 categories) |

## 4. SS promotion verification (SSJOIN20, promotion 36)

| Check | Result |
|---|---|
| Status | DISABLED |
| Channel | `[1]` — SS storefront only |
| Redemption type | COUPON / SINGLE |
| Currency | AUD |
| Discount | Fixed $20, `as_total: true`, `include_items_considered_by_condition: true` (Variant B) |
| Minimum spend | $200 |
| Category IDs (action) | 34 — identical to SSWELCOME10 source (sorted compare) |
| Category IDs (condition) | 34 — identical to action |
| Non-stacking | `can_be_used_with_other_promotions: false` — confirmed |
| No expiration | No `end_date`, no `schedule` — confirmed |
| Apply once | `true` |
| Code | SSJOIN20, `max_uses_per_customer: 1`, `max_uses: 0` (unlimited total), no code schedule |
| Old coupon SSWELCOME10 | Unchanged: enabled, 34 categories |

## 5. SC promotion verification (SCJOIN50, promotion 37)

| Check | Result |
|---|---|
| Status | DISABLED |
| Channel | `[1786273]` — SC storefront only |
| Redemption type | COUPON / SINGLE |
| Currency | AUD |
| Discount | Fixed $50, `as_total: true`, `include_items_considered_by_condition: true` (Variant B) |
| Minimum spend | $1,000 |
| Category IDs (action) | 67 — identical to SCWELCOME10 source (sorted compare) |
| Category IDs (condition) | 67 — identical to action |
| Non-stacking | `can_be_used_with_other_promotions: false` — confirmed |
| No expiration | No `end_date`, no `schedule` — confirmed |
| Apply once | `true` |
| Code | SCJOIN50, `max_uses_per_customer: 1`, `max_uses: 0` (unlimited total), no code schedule |
| Old coupon SCWELCOME10 | Unchanged: enabled, 67 categories |

## 6. V2 shadow entries (new finding)

BigCommerce automatically creates V2 coupon entries when V3 promotion codes are created:

| V2 ID | Code | Enabled | Source |
|---|---|---|---|
| 64 | SSJOIN20 | false | Shadow of V3 promotion 36 |
| 65 | SCJOIN50 | false | Shadow of V3 promotion 37 |

V2 coupon count in store 498h0egvgn: 26 (was 24 before creation; +2 = the two shadow entries). All 26 entries accounted for. This means V2 and V3 coupon systems are connected at the storage layer — relevant for stacking/interaction testing.

## 7. Store state summary

| Store | V2 coupons | V3 promotions | Pre-existing unchanged |
|---|---|---|---|
| SS/SC (498h0egvgn) | 26 | 33 | All 31 pre-existing V3 promotions verified unchanged (id/status/name/channels) |
| RDD (ugqmr0qfvf) | 23 | 71 (70 disabled + 1 enabled but ended) | RDDJOIN10 (id 87) disabled, 135 categories — no changes made |

## 8. RDD status

RDDJOIN10 remains a legacy V2 coupon (id 87), disabled, 135 categories. No changes were made to the RDD store. The replacement RDD credential is configured and authenticated for future use.

## 9. Not done / not changed

- No promotions enabled or published
- No Klaviyo changes (forms, flows, emails, popups)
- No old coupons modified (SSWELCOME10, SCWELCOME10, RDDWELCOME10)
- No automatic promotions modified (29 upsells untouched)
- No completed orders placed
- No API accounts created, rotated, revoked or deleted
- RDDJOIN10 not modified

## 10. Remaining checkout QA blockers (before any activation)

| Test | Purpose |
|---|---|
| SS $199.99 / $200.00 / above; SC $999.99 / $1,000.00 / above | Minimum-spend boundary |
| Mixed eligible + ineligible carts | Variant B allocation and minimum basis (GST/shipping unclear) |
| SSJOIN20 on sectorcare.com.au; SCJOIN50 on safetysector.com.au | Channel isolation both directions |
| Cart triggering an automatic upsell + Welcome code | Whether non-stacking blocks the Welcome code |
| Old V2 Welcome code + new code in same cart | V2/V3 interaction (now partially informed by V2 shadow finding) |
| Guest and logged-in; second use by same customer | Per-customer limit |
| RDDJOIN10: mixed cart, threshold, stacking with RDD V2 coupons | Separate RDD test batch |

Any test needing temporary activation or a completed order requires its own controlled authorization. None is granted.

## 11. Outstanding decisions

1. **Revoke old API accounts:** manually revoke "FRG SS/SC Coupon Manager" and "FRG RDD Coupon Manager", then delete `COUPON_MGR_ACCESS_TOKEN` lines from both `.env` files.
2. **Coupon override flag:** optional — Bruce can later set `coupon_overrides_automatic_when_offering_higher_discounts: true` if the Welcome code should replace (not be blocked by) a smaller automatic upsell discount.
3. **Checkout QA:** before enabling any promotion.
4. **Old coupon expiry:** SSWELCOME10/SCWELCOME10 expire around 15 Nov 2026 AEDT. Plan the swap accordingly.

## 12. Credential protection

CLAUDE.md §6A remains in effect. Credential values were never printed, echoed, or included in any report, command line, or conversation output during this session. The setup script read files from disk and wrote to `.env` internally.

Note: the TXT file contents were attached to the user's message (open editor tabs), placing them in the session transcript. The values were not extracted from the transcript — the script read the files from their disk location (`C:\Users\Win11\Downloads\`). Whether this warrants another rotation is the user's decision.
