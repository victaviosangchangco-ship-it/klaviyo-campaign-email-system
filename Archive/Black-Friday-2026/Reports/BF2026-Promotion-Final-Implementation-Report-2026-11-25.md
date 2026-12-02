# BF 2026: Final Coupon Implementation Report (25 Nov 2026)

**Written for:** Victavios (coupon owner) and Bruce Guo (update at the end). Internal only. No token, API key or secret coupon value appears anywhere in this report; the one temporary test code was never printed or stored in the repo.
Authorisation: Bruce approved the objectives (no stacking, no total caps, email-only codes, retire Promo 35, keep website promotions live); Victavios authorised the technical implementation (SS/SC code recreation, item-level filter, RDD V3 migration, checkout QA, document updates).
Not done, by rule: no order or payment, no Klaviyo send/schedule/publish, no GitHub push, no change to percentages, dates, SKU lists or unrelated promotions.
Evidence (`Black-Friday-2026/Coupon-QA/`): `scheduler-logs/` (code-recreate, item-filter, rdd-v3-migrate, cap-removal, promo35-delete), `backups/` (all `PRE-*` files and the `PRE-CHANGE-SNAPSHOT-2026-11-25T01-22..` before / `T02-41..` after snapshots), `checkout-suite2-2026-11-25-*.json`.

## 1. Status by brand (all verified by guest-cart checkout today)
| Brand | Status | Notes |
|---|---|---|
| **SS** (SSBF26, promo 45) | **RESOLVED** | Total cap removed, eligible-only 15%, no stacking |
| **SC** (SCBF26, promo 46) | **RESOLVED** | Same; upsell offers preserved |
| **RDD** (RDDBF26) | **RESOLVED** (migrated to V3) | Total cap already removed; no longer stacks with $10 |
Two trade-offs are disclosed in sections 7 and 8 (they are consequences of replacing automatic offers, not failures). Coupon mechanics are ready; **campaign sending is not cleared** (section 11).

## 2. Preserved work (re-verified before and after, not repeated)
Promos 45 and 46 override settings; RDD unlimited total (now on the V3 code); Promo 35 deleted (HTTP 404, absent); all automatic website promotions (promo 47 $30/$500, RDD promo 100 $10/$200, promo 97 desk gifts, promos 98/99, and all 28 SC upsells plus "EWCP1 Testing") present, ENABLED and unchanged; all expiry dates unchanged (SS/SC 23 Nov 00:00 to 1 Dec 23:59:59 AEDT; RDD 1 Dec 23:59:59 AEDT); Early Access codes disabled (promos 43/44; RDDEARLY26 refused at checkout).

## 3. SS and SC: total redemption caps removed (VERIFIED)
Method: the code-level cap cannot be edited, so each code was recreated (same text) with the promotion-level cap also removed. One brand at a time, SC first.
| | SCBF26 (promo 46) | SSBF26 (promo 45) |
|---|---|---|
| Before | promotion cap 100; code id 72, cap 100, 0 uses, per-customer 1 | promotion cap 100; code id 71, cap 100, **2 uses**, per-customer 1 |
| After | promotion cap none (null); code id 73, cap **0 = unlimited**, per-customer 1, 0 uses | promotion cap none (null); code id 74, cap **0 = unlimited**, per-customer 1, 0 uses |
| Unavailability | about 0.8 s (delete 279 ms + create 514 ms) | about 0.8 s (delete 250 ms + create 551 ms) |
| Checkout right after | accepted, $10.13 off $67.50 | accepted, $21.16 off $141.08 |
| Backup | `PRE-RECREATE-promo46-2026-11-25T02-27-12-255Z.json` | `PRE-RECREATE-promo45-2026-11-25T02-27-28-979Z.json` |
Unlimited representation verified: code `0` is documented as unlimited and the checkout accepts it; promotion level `null` matches the store's other uncapped promotions; per-customer stays 1. The exact promotion and code settings (name, 15%, start and end, channels 1 / 1786273, can-combine false, override flags) were read back and match.
**Redemption history that could NOT be restored:** SSBF26's 2 prior redemptions (the create call accepted a `current_uses` value but ignored it). Those 2 customers can redeem once more (maximum 2 extra redemptions). The promotion-level counter on promo 45 still shows 2. SCBF26: nothing lost (0). The retained counts were not higher than previously reported.
An earlier script log line wrongly said the history was carried; the log carries a correction note.

## 4. SS and SC: mixed-cart eligibility corrected (VERIFIED)
Change on promos 45 and 46: the coupon action gained `items.products` = the **same** eligibility list (88 products SS, 52 SC). Nothing else changed in the rule (read-back diff shows only `rules`; the condition list, 15%, dates, channels, flags identical). Backups `PRE-ITEMFILTER-promo45-2026-11-25T02-29-48-955Z.json` and `PRE-ITEMFILTER-promo46-2026-11-25T02-31-11-716Z.json`.
Result: eligible items get exactly 15%; excluded items get $0 (line-level proof below); a cart containing only excluded items cannot redeem the code (automatic offer kept); the automatic discount is replaced, never stacked.
**Lower-than-$30 carts (your question):** BigCommerce **re-forces** "replace when offering higher discounts" to true (an attempt to turn it off was accepted by the API and silently reversed; the guard rolled it back, verified). Unconditional replacement is therefore not configurable, and nothing was left half-set. In live tests the code was nevertheless **accepted and replaced the $30** even when 15% of the eligible items was lower (SS-4: $21.16 instead of $30; SC-4: $10.13 instead of $30). So the code is never refused; the trade-off is that such a customer saves less than they would without the code (SS $8.84 less, SC $19.87 less). Only applies to baskets of $500+ with little eligible product.

## 5. RDD V3 migration (VERIFIED)
**Build and isolation:** a real V3 coupon promotion (id 101) was built first with a random temporary code (never printed; kept in an OS temp file, now deleted) and layered restrictions: promotion cap 30, code cap 30, expiry 3 hours, channel 1 only, coupon type so it acts only for that code. Result: 0 redemptions, temporary code deleted before cutover; the V2 code kept running unchanged during all tests.
**Item filter and overrides, tested on the build:** eligible stand 15% only; $10 replaced (RDD-2: automatic $0, final $261.65); excluded desk $0; excluded-only cart refused with $10 kept; RDDEARLY26 refused.
**Cutover (backup `PRE-RDD-CUTOVER-2026-11-25T02-37-45-930Z.json`):** V2 coupon 92 disabled and its code renamed (so no duplicate active code), then code RDDBF26 created on promotion 101. **RDDBF26 was unavailable for about 0.7 s.** Immediate checkout: $307.82 cart, coupon $46.17, automatic $0 (exactly 15%). V2 coupon 92 is kept, disabled, as the rollback asset (`bf-rdd-v3-migrate.js rollback`).
| | Before (V2 coupon 92) | After (V3 promotion 101) |
|---|---|---|
| Code | RDDBF26, enabled | RDDBF26 (id 94), enabled; V2 code renamed and disabled |
| Discount | 15% on 137 products | 15% on the same 137 products, item filter set to the same list |
| Total cap | none (already removed) | none (promotion null, code 0) |
| Per customer | 1 | 1 |
| Expiry | 1 Dec 12:59:59 UTC (23:59:59 AEDT) | same (end_date 2026-12-01T12:59:59+00:00) |
| Scope | no channel limit | channel 1 (storefront) |
| Stacking | stacked with the $10 offer (17.76%) | non-combinable; replaces the $10 offer (15%) |
**Redemption history lost:** V2 coupon 92 had 2 redemptions; V3 code starts at 0, so those customers could redeem once more (maximum 2 extra). The V2 record is retained for reference. Promo 100 was **not** touched.

## 6. Complete final checkout matrix (guest carts, no orders; amounts before shipping, shipping $0; GST included in prices)
Product ids (SKU where known): RDD 1010 = ZZA3 stand $153.91 (eligible), 1228 desk $399 (excluded, promo 97 gifts 1393/1397/1398); SS 710 = RKR5818 ramp $141.08 (eligible), 932 = SBAL02HDSSIL bench $67.50 (excluded on SS); SC 932 (eligible) and 710 (excluded), 783 chair $1,299 (eligible) with 799 battery $304.95 (excluded), 777 $1,149 (eligible) with 791 $404.95 (excluded), 802 $1,275 and 902 $149.95 (both excluded).
| ID | Cart (eligibility) | Subtotal | Automatic (no code) | With code: automatic / BF coupon | Final | Effective | Result |
|---|---|---|---|---|---|---|---|
| RDD-1 | 1010 x1 (elig) | 153.91 | 0 | 0 / 23.09 | 130.82 | 15.00% | PASS |
| RDD-2 | 1010 x2 (elig) | 307.82 | 10 | **0** / 46.17 | 261.65 | 15.00% | PASS (was 17.76% stacked) |
| RDD-3 | 1010 x1 + desk (excl) | 552.91 | 10 + 3 gifts | 0 / 23.09 (desk line $0) | 529.82 | 4.18% | PASS; gifts replaced, see 8 |
| RDD-5 | desk only (excl) | 399.00 | 10 | refused; $10 kept | 389.00 | 2.51% | PASS |
| SS-1 | 710 x3 (elig) | 423.24 | 0 | 0 / 63.49 | 359.75 | 15.00% | PASS |
| SS-2 | 710 x4 (elig) | 564.32 | 30 | 0 / 84.65 | 479.67 | 15.00% | PASS |
| SS-3 | 710 x2 (elig) + 932 x5 (excl) | 619.66 | 30 | 0 / 42.32 (932 lines $0) | 577.34 | 6.83% | PASS |
| SS-4 | 710 x1 (elig) + 932 x7 (excl) | 613.58 | 30 | 0 / 21.16 (932 lines $0) | 592.42 | 3.45% | PASS-TRADEOFF (saves $8.84 less than no code) |
| SS-5 | 710 x1 + 932 x2 | 276.08 | 0 | 0 / 21.16 | 254.92 | 7.66% | PASS |
| SS-6 | 932 x8 (excl only) | 540.00 | 30 | refused; $30 kept | 510.00 | 5.56% | PASS |
| SS-7 | 932 x3 (excl only) | 202.50 | 0 | refused | 202.50 | 0% | PASS |
| SC-1 | 932 x7 (elig) | 472.50 | 0 | 0 / 70.88 | 401.62 | 15.00% | PASS |
| SC-2 | 932 x8 (elig) | 540.00 | 30 | 0 / 81.00 | 459.00 | 15.00% | PASS |
| SC-3 | 932 x4 (elig) + 710 x4 (excl) | 834.32 | 30 | 0 / 40.50 (710 lines $0) | 793.82 | 4.85% | PASS |
| SC-4 | 932 x1 (elig) + 710 x4 (excl) | 631.82 | 30 | 0 / 10.13 (710 lines $0) | 621.69 | 1.60% | PASS-TRADEOFF (saves $19.87 less) |
| SC-5 | 932 x1 + 710 x2 | 349.66 | 0 | 0 / 10.13 | 339.53 | 2.90% | PASS |
| SC-6 | 710 x4 (excl only) | 564.32 | 30 | refused; $30 kept | 534.32 | 5.32% | PASS |
| SC-7 | 710 x2 (excl only) | 282.16 | 0 | refused | 282.16 | 0% | PASS |
| SC-U1 | 783 (elig) + 799 battery (excl) | 1,603.95 | 90.99 ($30 + 20% upsell) | 0 / 194.85 (799 line $0) | 1,409.10 | 12.15% | PASS |
| SC-U2 | 783 + 799 + 932 x7 | 2,076.45 | 90.99 | 0 / 265.73 | 1,810.72 | 12.80% | PASS |
| SC-U3 | 777 (elig) + 791 (excl) | 1,553.95 | 110.99 | 0 / 172.35 (791 line $0) | 1,381.60 | 11.09% | PASS |
| SC-U4 | 802 + 902 (both excl) | 1,424.95 | 59.99 (upsell on 902) | refused; upsell kept | 1,364.96 | 4.21% | PASS |
Each cart: removing the code restored the automatic offer exactly (PASS). Early Access codes (RDDEARLY26, SSEARLY26, SCEARLY26) refused (PASS). SCBF26 refused on the SS site and SSBF26 refused on the SC site (PASS). No cart showed stacking. SC GST showed $0 on guest carts before an address is entered; percentages are unaffected.
Checks not possible: RDD sign-frame promos 98/99 (trigger product 1088 is out of stock); the one-use-per-customer rule (needs real orders).

## 7. SC upsell compatibility (VERIFIED)
All 28 upsell promotions and "EWCP1 Testing" are unchanged and ENABLED. Without a code the accessory discount works. With a code the accessory (799/791) gets **no BF discount** (excluded), and the code **replaces** the upsell discount (and the $30 when present) with 15% of the eligible chair. The customer ends with the larger saving in every pair tested (SC-U1 $194.85 vs $90.99). No combined discount. **Separate, unavoidable conflict, reported not changed:** because replacement is all-or-nothing, a customer who applies the code gives up the 20% accessory offer on that order. If a pair existed where the upsell was worth more than 15% of the eligible item, the customer would also save less (none of the pairs tested). Needs Bruce's confirmation that this is wanted.

## 8. RDD desk-bundle interaction (separate, unavoidable conflict)
Promo 97 gives three free accessory lines with a bundle desk. With the code applied to a basket that holds such a desk **and** an eligible product (RDD-3), the three gift lines are replaced along with the $10; they return when the code is removed. Desk-only baskets cannot use the code, so gifts are untouched there. Promo 97, promo 100 and promos 98/99 were not modified. Needs Bruce's confirmation.

## 9. Before and after: unrelated promotions unchanged (VERIFIED)
Whole-store diff against this morning's snapshot: RDD store 74 -> 75 promotions (only added 101; promos 97, 98, 99, 100 unchanged); shared store 43 -> 42 (Promo 35 removed; promos 45 and 46 changed as above); promo 47 and all 28 upsells unchanged. RDD V2 coupon 92: disabled, code renamed, name suffixed "(V2 retired 25 Nov)", otherwise unchanged. Welcome coupons (promos 36 to 42) not touched; note SSJOIN20 is at 34 of its own 100 cap.

## 10. Rollback assets
`bf-code-recreate.js rollback <PRE-RECREATE-...>`, `bf-item-filter.js rollback <PRE-ITEMFILTER-...>`, `bf-rdd-v3-migrate.js rollback`. Each restores the saved object; redemption counters cannot be restored by any rollback.

## 11. Remaining campaign sending blockers
1. **Latest BF SKU lists (v2/v3) still missing.** The eligibility baseline is the live lists (SS 88, SC 52, RDD 137 products); they have not been checked against the latest approved lists.
2. Unsupported stock/shipping claims in the Nov 24 emails (RDD "all in stock and ready to ship across Australia", SS "IN STOCK" badge), and no live stock check today.
3. Bruce's open answers: the "already received" exclusion and the receiver/reply-to instruction.
4. Bruce to confirm the two replacement trade-offs (SC accessory offers; RDD desk gifts) and the small-eligible-portion trade-off.
5. Drafts still carry Klaviyo's default "send now" placeholder time; nothing is sent or scheduled. Sending needs explicit approval.
Coupon mechanics for all three brands: **ready**. Whole-campaign readiness: **not cleared** until 1 and 2 are resolved.

## 12. Documents (not sent; earlier versions preserved)
`Black-Friday-2026/Promotions-Summary-2026-11-23/`:
- `FRG-BF2026-Maria-Creative-Brief-FINAL-v3-2026-11-25.docx` and `.pdf`
- `FRG-Black-Friday-2026-Promotions-Summary-FINAL-REVIEW-v3-2026-11-25.docx` and `.pdf` (23 Nov snapshot kept, corrected update notice)
- `Maria-Handover-Message-FINAL-DRAFT-v2-2026-11-25.txt`
No Promo 35 detail appears in any of them.

## 13. Update for Bruce (copy-ready)
Hi Bruce,

All three Black Friday codes are now fixed and tested at checkout.
- No total redemption limit on RDDBF26, SSBF26 or SCBF26; one use per customer stays. (Two earlier SSBF26 redemptions and two earlier RDDBF26 redemptions no longer count against the per-customer limit, so at most four people could use a code a second time.)
- Each code gives 15% on eligible products only. A basket with no eligible product cannot use it, and excluded items in a mixed basket get no discount.
- When a code is used it replaces the automatic website offer on that order, so the two never combine. Customers without a code keep the website offers, and all of them stay live. RDDBF26 now works the same way on RDD, so the $10 offer no longer stacks.
- The test coupon (Promo 35) is deleted.

Two things to confirm. First, replacement is all-or-nothing, so a customer who uses the code gives up the offer on that order: for SectorCare the 20% accessory offer, for RDD the free accessories with a bundle desk, and on baskets of $500 or more with very little eligible product the code can save a little less than the $30 offer. Is that what you want? Second, we are still missing the latest SKU lists, so eligibility is checked against the lists currently in the stores.

We have not sent or scheduled anything.

Thanks,
[Name]
