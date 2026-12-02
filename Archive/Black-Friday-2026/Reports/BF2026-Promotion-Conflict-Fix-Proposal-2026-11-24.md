# BF 2026: Promotion Conflict Fix Proposal and Fresh Checkout Evidence (24 Nov 2026)

**Written for:** Victavios (approval) and Bruce Guo (decisions). Internal only.
**Status: READ-ONLY verification complete. NO live setting has been changed. Stopped at the implementation approval checkpoint.**
Labels: VERIFIED = observed today (24 Nov, about 12:30 AEDT) / DOCUMENTED = from BigCommerce docs / UNVERIFIED = must be tested live.
Evidence files (no tokens inside): `Coupon-QA/backups/PRE-CHANGE-SNAPSHOT-2026-11-24T01-31-56-203Z.json`, `Coupon-QA/checkout-test-2026-11-24-baseline-before-change.json`, `Coupon-QA/checkout-test-2026-11-24-mixed-baseline-before-change.json`.
Scripts: `Coupon-QA/bf-promo-readonly-audit.js` (GET only), `bf-checkout-matrix.js`, `bf-checkout-mixed.js` (guest carts, no orders, carts deleted), `bf-promo-change.js` (PREPARED, dry-run by default, NOT executed).

## 1. Fresh verification of today's live settings (VERIFIED)
Bruce has **not** changed any promotion setting. Every compared field is identical to the 23 Nov read; only usage counters moved.

| | RDDBF26 | SSBF26 | SCBF26 | RDD promo 100 | SS/SC promo 47 |
|---|---|---|---|---|---|
| Object | V2 coupon 92 | V3 coupon promo 45 (code 71) | V3 coupon promo 46 (code 72) | V3 automatic | V3 automatic |
| Status | enabled | ENABLED | ENABLED | ENABLED | ENABLED |
| Offer | 15%, 137 products | 15%, 88 products | 15%, 52 products | $10 off cart $200+ (once) | $30 off cart $500+ (once) |
| Can combine with other promotions | no such setting exists | **false** | **false** | **true** | **true** |
| Coupon overrides automatic when higher | n/a | **false** | **false** | n/a | n/a |
| Channels | single storefront | channel 1 | channel 1786273 | none (all) | none (all channels) |
| Window | to 1 Dec 23:59:59 | 23 Nov 00:00 to 1 Dec 23:59:59 (AEDT) | same | 23 Nov to 2 Dec 01:00 | 23 Nov 10:00 to 1 Dec 23:59 |
| Uses today | 0/100 | **1/100** (23 Nov: 0) | 0/100 | **14** (23 Nov: 10) | **4** (23 Nov: 1) |
| Stop after rule | n/a | false | false | false | false |
| Product eligibility | list of 137 | list of 88 | list of 52 | whole cart | whole cart |

- Early Access codes (RDDEARLY26, SSEARLY26, SCEARLY26) are still rejected at checkout (VERIFIED, "Invalid coupon").
- Store-level "multiple promotions" setting and promotion priority are **not exposed by the API**; they are UNVERIFIED and can only be read in the BigCommerce admin.
- RDD V2 coupon 92 exposes only: id, name, type, amount, min_purchase, expires, enabled, code, applies_to, num_uses, max_uses, max_uses_per_customer, restricted_to, shipping_methods, date_created. **No stacking, override or priority field exists** (VERIFIED).
- Not touched: Promo 35 (still enabled, unchanged), the 100-use caps, SKU lists, Klaviyo campaigns.

## 2. Bruce's "6% website promotion" (VERIFIED by arithmetic and a full scan)
No promotion on either store contains a 6% rule (scan of all 74 RDD and 43 shared-store promotions: none). **$30 off $500 is exactly 6.0%.** The only 6% object is the SS/SC automatic promo 47 at its threshold. The RDD equivalent, promo 100, is $10 off $200, which is 5.0% at its threshold. So the 6% reference almost certainly means promo 47 (SS/SC). RDD's 5% offer is plausibly covered by the same intent, but Bruce should confirm RDD is in scope.

## 3. Root cause per brand (VERIFIED by fresh checkout tests)
- **SS and SC:** the BF code is a non-combinable coupon promotion with the "override automatic" flag off, so BigCommerce refuses the code whenever automatic promo 47 has already applied (carts of $500 or more). Below $500 the code works at exactly 15%.
- **RDD:** RDDBF26 is a legacy V2 coupon with no stacking control, so it is added on top of automatic promo 100. On the $307.82 test cart the customer gets 17.76% instead of 15% (about $8.50 more discount than intended).

## 4. Fresh checkout evidence, BEFORE any change (guest carts, no orders, carts deleted)
All amounts are cart amounts after discounts, before shipping (shipping was $0 on every cart; GST is included in AU prices and does not alter the percentage). "Discount" columns exclude GST and shipping effects.

| Brand | Test | SKU x qty | Subtotal | Automatic discount | BF coupon | Final | Effective % | Result vs expected |
|---|---|---|---|---|---|---|---|---|
| RDD | below $200, no code | ZZA3 x1 | 153.91 | 0 | n/a | 153.91 | 0% | OK |
| RDD | above $200, no code | ZZA3 x2 | 307.82 | 10.00 | n/a | 297.82 | 3.25% | OK ($10 offer works) |
| RDD | below $200 + RDDBF26 | ZZA3 x1 | 153.91 | 0 | 23.09 | 130.82 | 15.00% | OK |
| RDD | above $200 + RDDBF26 | ZZA3 x2 | 307.82 | **10.00** | 44.67 | 253.15 | **17.76%** | **FAIL: stacks** |
| RDD | remove code | x2 | 307.82 | 10.00 | 0 | 297.82 | 3.25% | OK (offer restored) |
| SS | below $500, no code | RKR5818 x3 | 423.24 | 0 | n/a | 423.24 | 0% | OK |
| SS | above $500, no code | RKR5818 x4 | 564.32 | 30.00 | n/a | 534.32 | 5.32% | OK ($30 offer works) |
| SS | below $500 + SSBF26 | x3 | 423.24 | 0 | 63.49 | 359.75 | 15.00% | OK |
| SS | above $500 + SSBF26 | x4 | 564.32 | 30.00 | **rejected** | 534.32 | 5.32% | **FAIL: "Invalid coupon"** |
| SC | below $500, no code | SBAL02HDSSIL x7 | 472.50 | 0 | n/a | 472.50 | 0% | OK |
| SC | above $500, no code | x8 | 540.00 | 30.00 | n/a | 510.00 | 5.56% | OK |
| SC | below $500 + SCBF26 | x7 | 472.50 | 0 | 70.88 | 401.62 | 15.00% | OK |
| SC | above $500 + SCBF26 | x8 | 540.00 | 30.00 | **rejected** | 510.00 | 5.56% | **FAIL: "Invalid coupon"** |

Also VERIFIED: removing the code restores the automatic offer (RDD, and below-threshold SS/SC); Early Access codes rejected on all three; SCBF26 rejected on the SS storefront and SSBF26 rejected on the SC storefront (channel isolation intact).
Mixed carts (VERIFIED): SS cart with only $141.08 code-eligible of $613.58, and SC cart with only $67.50 eligible of $631.82: automatic $30 stays, **code rejected**. This is the expected edge case under any "replace only when the code gives more" approach, because 15% of the eligible part is below $30.
Not tested today (so UNVERIFIED): upsell-promotion interaction (28 SC "Upsell" promos), the 100-use cap, one-per-customer rule.

**Success criteria today: NOT MET** (three failures above).

## 5. Technical analysis
**SS and SC (documented vs assumed)**
- The API exposes `coupon_overrides_automatic_when_offering_higher_discounts` on the coupon promotions (currently false on 45 and 46). The 2 Nov validation reports record the docs as: it is valid only when `can_be_used_with_other_promotions` is false (it is). A BigCommerce help-centre summary found in search also says a non-combinable coupon can be set to reject the coupon or to remove and replace the other promotions; I could NOT retrieve the primary article (page returned only a loading shell), so treat that as secondary.
- DOCUMENTED (partly): non-combinable coupon + flag true = the coupon replaces automatic promotions only when its discount is larger. UNVERIFIED: whether this works against an **order-level** automatic promo like promo 47 ($ off cart) rather than product-level promos; docs are silent. It cannot be proven without trying it live.
- Expected effect if it works: carts with more than $200 of code-eligible goods (15% above $30) accept the code and the $30 is removed; carts with $500+ and little eligible product keep the $30 and still reject the code; carts without a code keep the $30 offer.
- Alternative that matches Bruce's wording literally: the admin-side option "remove existing promotions and replace them with the coupon" (unconditional). It is not shown as an API field, so it would be a manual admin change by a store administrator and could give a customer a smaller discount ($15) than the $30 they would otherwise get. Not recommended first.
- Rejected alternative: set promo 47 itself to non-combinable. That would also stop it combining with the 28 upsell promotions and affects unrelated carts.

**RDD**
- RDDBF26 cannot be made non-stackable (no such field). The only lever is the automatic side: set promo 100 `can_be_used_with_other_promotions` false. Whether a legacy V2 coupon respects that is UNVERIFIED (docs do not say V2 and V3 interact). Side effect to flag: promo 100 would then stop combining with the other automatic RDD promos (97 desk accessory bundle, 98/99 20% off A4 sign frame), so a cart qualifying for both would get only one. That affects unrelated customers while the setting is on.
- Controlled V3 migration (create a V3 coupon with can-combine false plus the override flag, retire V2 92) would replicate the SS/SC structure but means replacing a live code that Nov 21 emails already referenced; code-name reuse across V2/V3 is UNVERIFIED. **Not recommended and not to be done without explicit approval.**
- Last resort (needs separate approval, and you said not to globally disable website promotions): pause promo 100.

## 6. Exact proposed changes (NOT executed; need your explicit approval for each)
| ID | Store / object | Field | Current | Proposed | Required permission | Backup | Rollback |
|---|---|---|---|---|---|---|---|
| **C1** | Shared store, promo 45 (SSBF26) | coupon_overrides_automatic_when_offering_higher_discounts | false | **true** | coupon-manager token (V3 promotion write; same write path used for the 23 Nov enable, so VERIFIED) | script saves full object to `Coupon-QA/backups/PRE-C1-promo45-<ts>.json` | `node Black-Friday-2026/Coupon-QA/bf-promo-change.js rollback <backup>` or set flag false |
| **C2** | Shared store, promo 46 (SCBF26) | same | false | **true** | same | `PRE-C2-promo46-<ts>.json` | same |
| **C3** (RDD test) | RDD store, promo 100 | can_be_used_with_other_promotions | true | **false** | RDD coupon-manager token (write on RDD V3 promotions not yet exercised: UNVERIFIED) | `PRE-C3-promo100-<ts>.json` | rollback command; revert immediately if RDDBF26 still stacks or is rejected |

How the script protects you: dry-run by default; refuses unless the current value and promotion type match the expected "before" state; sends the full object back with only the one field changed; reads back and diffs against the backup; **automatically rolls back** if any other field differs; requires `--apply --approval "<text>"`. Dry-runs for C1, C2 and C3 were run today (GET only): preconditions pass, each plans exactly one field.

After each change run `node Black-Friday-2026/Coupon-QA/bf-checkout-matrix.js after-<id>` and `bf-checkout-mixed.js after-<id>`.
Impact flags: C1/C2 also apply to carts that contain a 20% upsell trigger (29 automatic stackable promos on the shared store: 28 "Upsell" rules plus "EWCP1 Testing", plus the 20% A4 sign-frame promos 38/39): with the flag on, a larger BF coupon could replace an upsell discount in those carts (UNVERIFIED). C3 impact is described above. Bruce's statement authorizes the business outcome, not unrelated promotion changes, so none are proposed.

**Expected behaviour after the changes (hypothesis until tested):**
| Cart | Today | After C1/C2 (SS/SC) | After C3 (RDD) |
|---|---|---|---|
| No code, over threshold | $30 / $10 off | unchanged | unchanged (unless it also qualifies for another automatic promo) |
| Code, mostly eligible, over threshold | SS/SC rejected; RDD 17.76% | 15% only, $30 removed (SS $564.32 pays $479.67; SC $540 pays $459.00) | 15% only (RDD $307.82 pays $261.65) IF V2 respects the setting |
| Code, little eligible, over $500 | rejected | still rejected (code worth under $30) | n/a |
| Remove code | automatic restored | automatic restored | automatic restored |

Fallbacks if a test fails: SS/SC: roll back C1/C2, then (with separate approval) the unconditional admin "replace" option, or pausing promo 47. RDD: roll back C3, then V3 migration or pausing promo 100, each needing explicit approval.

## 7. Remaining blockers (separate from this fix; none changed)
1. Promotion fix not yet approved or tested (this document).
2. 100-redemption cap per BF code (SSBF26 already 1/100).
3. Latest BF SKU lists (v2/v3) still missing; only the 19 Oct list exists.
4. Promo 35 (live 100% test coupon) still enabled.
5. Unsupported stock/shipping claims in the Nov 24 emails (RDD "in stock and ready to ship", SS "IN STOCK" badge).
6. Bruce's "already received" exclusion and receiver/reply-to instruction unresolved.
7. Klaviyo sending approval: nothing is sent or scheduled; do not launch the Nov 24 campaigns until the three failed tests pass.

## 8. Update for Bruce (copy-ready)
Hi Bruce,

Thanks for the clarification. I read your "6% website promotion" as the automatic "$30 off $500" offer on Safety Sector and SectorCare, which is exactly 6%. (RDD's equivalent is "$10 off $200", 5%. Please confirm RDD should follow the same rule.) Nothing has been changed on the live stores yet.

Today's checkout tests show the problem clearly:
- Safety Sector and SectorCare: on carts of $500 or more, the Black Friday code is refused because the $30 offer applies first.
- RDD: on carts over $200, RDDBF26 stacks with the $10 offer, so customers get about 17.8% instead of 15%.

Proposed fix, one setting at a time, each backed up and reversible in under a minute:
1. Safety Sector and SectorCare: turn on "coupon replaces the automatic offer when it is worth more" for SSBF26 and SCBF26. The $30 offer stays for customers without a code. Customers with a code get 15% only, never both.
2. RDD: RDDBF26 cannot be set to non-stacking, so I would test switching the $10 offer to "cannot combine with other promotions". It would also stop combining with RDD's other automatic offers while the test is on. If it does not work, I will revert straight away and come back to you.

Please reply with a yes or no for each of 1 and 2. I will test each change at checkout straight after (guest carts, no orders) and report the results. A cart over $500 with only a small eligible part will still keep the $30 instead of the code, because 15% of the eligible part is under $30.

Still open and separate: the 100-use limit per code, the missing latest SKU lists, and the test coupon "Promo 35". We will not send the November 24 emails until these checkout tests pass.

Thanks,
[Name]
