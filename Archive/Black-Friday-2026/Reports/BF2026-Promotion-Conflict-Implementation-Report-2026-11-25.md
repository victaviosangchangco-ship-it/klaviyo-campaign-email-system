# BF 2026: Promotion Conflict Implementation Report (25 Nov 2026)

**Written for:** Victavios (approval) and Bruce Guo (update at the end). Internal only.
**Outcome:** SS and SC are **RESOLVED** (verified at checkout). RDD is **BLOCKED at the C3 checkpoint** (needs your decision; nothing changed on RDD). No orders placed, no payments, no Klaviyo send or schedule, no GitHub push. No token or secret code value appears in this report.
Evidence (all under `Black-Friday-2026/Coupon-QA/`): `checkout-suite-2026-11-25-*.json` (guest-cart results), `backups/PRE-CHANGE-SNAPSHOT-2026-11-25T01-22-56-134Z.json` (before) and `...T01-41-21-755Z.json` (after), `backups/PRE-C1-promo45-2026-11-25T01-31-00-988Z.json`, `backups/PRE-C2-promo46-2026-11-25T01-36-23-835Z.json`, `scheduler-logs/promo-change-2026-11-25.log`.
Scripts: `bf-promo-change.js` (change + backup + diff + auto-rollback), `bf-checkout-suite.js` (scored guest-cart tests), `bf-promo-readonly-audit.js`, `bf-promo-inspect.js`.

## 1. Approved scope
Bruce (25 Nov, relayed by you): test the coupon override setting for SS and SC, and apply the same non-stacking objective to RDD. Business rule: automatic website offers stay active; a valid BF code must not stack with them; the code must not be refused just because an automatic offer applies; customers without a code keep their offers. Not authorised: caps, Promo 35, percentages, dates, eligibility lists, disabling website promotions, or migrating/disabling/recreating RDDBF26.

## 2. Pre-implementation verification (25 Nov, about 12:25 AEDT) (VERIFIED)
- Nobody had changed anything since 24 Nov: all compared fields identical (promos 45, 46, 47, 35, 100, RDD V2 coupon 92, and the summary of all 74 RDD and 43 shared-store promotions). Only usage counters moved: SSBF26 2/100, SCBF26 0/100, RDDBF26 2/100, promo 47 7 uses, promo 100 24 uses.
- Identities: shared store `498h0egvgn` (SS channel 1, SC channel 1786273), RDD store `ugqmr0qfvf`; the change script now asserts store hash, channels, name, promotion type, "can combine = false" and max_uses before writing.
- Pre-change baseline today reproduced the failures: SS and SC refused the code on every $500+ cart (including mixed carts and the SC upsell carts); RDD stacked (17.76%).

## 3. Exact before / after settings (read-back diff against backups)
| | Promo 45 SSBF26 (SS, channel 1) | Promo 46 SCBF26 (SC, channel 1786273) |
|---|---|---|
| coupon_overrides_automatic_when_offering_higher_discounts | false -> **true** | false -> **true** |
| coupon_overrides_other_promotions | false -> **true** (set automatically by BigCommerce, see note) | false -> **true** (same) |
| can_be_used_with_other_promotions | false (unchanged) | false (unchanged) |
| Everything else (rules, product lists, 15%, dates, max_uses 100, per-code limits, channels, status, notifications, customer eligibility) | identical | identical |

Unrelated promotions after the change (diff vs this morning): promo 47 ($30/$500), the 28 SC "Upsell" promos and "EWCP1 Testing", sign-frame promos 38/39, promo 35, and every RDD promotion: **unchanged**. Only promos 45 and 46 differ.

**Implementation note (transparent):** it took four attempts on promo 45. Attempts 1 to 3 were rolled back automatically by the script. In attempts 1 and 2 BigCommerce accepted the request but returned the flag as false, because the request sent the parent toggle `coupon_overrides_other_promotions` as false, which silently resets the child flag. In attempt 3 the script sent the request shape the scheduler had used before, and BigCommerce set the flag and also switched on the parent toggle by itself, which my script (expecting one field) treated as unexpected and rolled back. After confirming the two are coupled by BigCommerce, the script was updated to expect that parent field and attempt 4 was kept. After every aborted attempt the read-back diff against the backup was empty (promo restored). The parent toggle change is part of the one approved setting, but it is a second field flipping, so it is disclosed here. Promo 46 succeeded first time.

## 4. Fresh checkout results (guest carts, no orders, carts deleted; cart amounts before shipping (shipping was $0); GST is included in AU prices and does not alter the percentage)
Verdict rule: with a valid code the customer gets the higher of the automatic discount and the BF 15%, never both; without a code the automatic offer is unchanged; removing the code restores it. LIMITATION = code refused but customer keeps a higher automatic discount.

### Safety Sector (after C1): all PASS
| Test | SKU x qty (eligibility) | Subtotal | Automatic | BF coupon | Final | Effective | Result |
|---|---|---|---|---|---|---|---|
| SS-1 below $500 + SSBF26 | RKR5818 x3 (eligible) | 423.24 | 0 | 63.49 | 359.75 | 15.00% | PASS |
| no code, above $500 | RKR5818 x4 | 564.32 | 30.00 | n/a | 534.32 | 5.32% | PASS ($30 offer intact) |
| SS-2 above $500 + SSBF26 | RKR5818 x4 | 564.32 | **0 (replaced)** | 84.65 | 479.67 | 15.00% | **PASS** (before: rejected) |
| remove code | same cart | 564.32 | 30.00 restored | 0 | 534.32 | 5.32% | PASS |
| SS-3 mixed, eligible $282 | 710x2 + 932x5 | 619.66 | 0 | 92.95 | 526.71 | 15.00% | PASS (see eligibility gap) |
| SS-4 mixed, eligible $141 | 710x1 + 932x7 | 613.58 | 0 | 92.04 | 521.54 | 15.00% | PASS (see eligibility gap) |
| SS-5 below $500 mixed | 710x1 + 932x2 | 276.08 | 0 | 41.41 | 234.67 | 15.00% | PASS (see eligibility gap) |
| SS-6 above $500, no eligible product | 932x8 (not eligible) | 540.00 | 30.00 | refused | 510.00 | 5.56% | PASS (code correctly refused) |
| SSEARLY26; SCBF26 on SS storefront | | | | refused | | | PASS; PASS |

### SectorCare (after C2): all PASS
| Test | SKU x qty (eligibility) | Subtotal | Automatic | BF coupon | Final | Effective | Result |
|---|---|---|---|---|---|---|---|
| SC-1 below $500 + SCBF26 | SBAL02HDSSIL x7 (eligible) | 472.50 | 0 | 70.88 | 401.62 | 15.00% | PASS |
| no code, above $500 | x8 | 540.00 | 30.00 | n/a | 510.00 | 5.56% | PASS ($30 offer intact) |
| SC-2 above $500 + SCBF26 | x8 | 540.00 | **0 (replaced)** | 81.00 | 459.00 | 15.00% | **PASS** (before: rejected) |
| remove code | same cart | 540.00 | 30.00 restored | 0 | 510.00 | 5.56% | PASS |
| SC-3 mixed, eligible $270 | 932x4 + 710x4 | 834.32 | 0 | 125.15 | 709.17 | 15.00% | PASS (see eligibility gap) |
| SC-4 mixed, eligible $67.50 | 932x1 + 710x4 | 631.82 | 0 | 94.78 | 537.04 | 15.00% | PASS (see eligibility gap) |
| SC-5 below $500 mixed | 932x1 + 710x2 | 349.66 | 0 | 52.45 | 297.21 | 15.00% | PASS (see eligibility gap) |
| SC-U1 upsell (promo 28: 20% off item 799, plus $30) | 783 + 799 | 1603.95 | 90.99 -> **0** | 240.59 | 1363.36 | 15.00% | PASS: BF replaced upsell + $30, no stacking |
| SC-U2 upsell + $500+ | 783 + 799 + 932x7 | 2076.45 | 90.99 -> **0** | 311.47 | 1764.98 | 15.00% | PASS |
| SC-6 above $500, no eligible product | 710x4 (not eligible) | 564.32 | 30.00 | refused | 534.32 | 5.32% | PASS (code correctly refused) |
| SCEARLY26; SSBF26 on SC storefront | | | | refused | | | PASS; PASS |

Effects of the setting that you should know:
- When the code is used it **replaces** all automatic discounts on the cart, including SC upsell rewards (20% off an accessory). The customer always ends up with the larger discount, and with 15% on the cart; both discounts are never given together. Customers without a code keep every offer.
- Because the BF coupon here is worth 15% of the whole cart (see next section), it is always larger than the $30 or any upsell reward I could build, so I could not create a real SS/SC cart where "BF is lower than the automatic discount". That case cannot occur with the live data (the $30 starts at $500, where 15% is already $75; every upsell pair tested has a reward under 3x its trigger).
- Not tested: the BF code together with Promo 35's code (not touched), and the 100-use cap.

### Pre-existing eligibility gap (NOT caused by this change)
In SS and SC, the product list in promos 45 and 46 works only as a trigger: once the cart holds one eligible item, 15% applies to **every** item in the cart. This was observed before and after: SC-5 on SC with the flag still off (below $500, no automatic offer) also discounted the whole cart ($52.45 = 15% of $349.66, not 15% of the $67.50 eligible part). The cause is the coupon action having no item filter, not the override flag. A cart with no eligible item is correctly refused (SS-6, SC-6). RDD's V2 coupon discounts eligible items only. Fixing this means editing the promotion rules (outside the approved scope); I made no change. Bruce should decide whether the whole-cart behaviour is acceptable (a cart with one eligible item gets 15% off everything).

## 5. RDD: status BLOCKED at the C3 checkpoint (no change made)
Current behaviour (VERIFIED today, unchanged): below $200 + RDDBF26 = 15.00% PASS; above $200 + RDDBF26 on $307.82 = automatic $10 + coupon $44.67, pays $253.15, effective **17.76%** (FAIL); desk + eligible stand ($552.91) also stacks (automatic $10 + coupon $22.67); code removal restores the $10; RDDEARLY26 refused. New: a cart with no eligible product (desk only, $399) shows RDDBF26 "applied" at $0 discount (cosmetic, no money effect). The sign-frame test (RDD-4) could not run because trigger product 1088 is out of stock.

**Why I stopped:** C3 (promo 100: can combine true -> false) is a live global change. BigCommerce documents that a non-combinable promotion applies only when no discounts are already applied and stops evaluation of others. So:
- Every desk-bundle cart (promo 97: free gift items on 18 listed desks, desks cost $399+) also gets promo 100's $10, so each of the 17 promo-97 redemptions since 15 Oct (about 0.4 per day) would lose either the gifts or the $10 while C3 is on.
- Promos 98/99 (20% off a sign frame) are currently inert (trigger product out of stock, 0 uses).
- Whether a legacy V2 coupon respects the setting is UNVERIFIED, so C3 might not even fix the stacking.

Options (each needs your approval):
1. **C3 time-boxed test**: flip promo 100, run the RDD suite (about 3 minutes), roll back automatically if the code still stacks or any unrelated offer changes. Estimated exposure: roughly 0.001 desk-bundle orders in the window (0.4/day x 3 minutes), plus any cart open at that moment. Do it at a quiet hour. Permanent C3 is not recommended (it would break the desk-bundle gifts + $10 for everyone).
2. **Controlled V3 migration of RDDBF26** (same structure that now works for SS/SC): create a V3 coupon with the same code and the override setting, then retire V2 coupon 92 in the same step. Needs approval because it replaces a live code that the Nov 21 emails already reference; whether the code string can be reused across V2/V3 is UNVERIFIED. Safest sequence: build as a disabled V3 draft first and check the code assignment, then swap.
3. **Pause promo 100** (removes the $10 offer; you said not to disable it, listed only for completeness).
4. **Accept RDD as is** with stacking of up to about 17.8% (Bruce's rule is not met).
My recommendation: option 2 (or option 1 first, if you prefer a quicker reversible test), plus Bruce's decision on the eligibility gap.

## 6. Rollback (tested in practice)
- `node Black-Friday-2026/Coupon-QA/bf-promo-change.js rollback Black-Friday-2026/Coupon-QA/backups/PRE-C1-promo45-2026-11-25T01-31-00-988Z.json --apply --approval "<text>"` (SS) and the same with `PRE-C2-promo46-2026-11-25T01-36-23-835Z.json` (SC). Each restores the full saved object and verifies by diff. The rollback path was exercised three times today during the aborted attempts and returned an empty diff each time.
- No rollback was needed for SS/SC after the final change: no case of stacking, valid code refused, lost website offer, affected unrelated promotion, or broken channel isolation.

## 7. Success criteria
| Criterion | SS | SC | RDD |
|---|---|---|---|
| Website offers remain active | yes | yes | yes |
| Website discount works without a code | PASS | PASS | PASS |
| Valid code gives 15% | PASS | PASS | PASS (below $200 and above, but stacks) |
| Automatic discount not stacked | PASS | PASS | **FAIL** |
| Eligible higher-value carts accept the code | PASS | PASS | PASS |
| Unrelated promotions and channel isolation intact | PASS | PASS | n/a (unchanged) |
| **Status** | **RESOLVED** (with the whole-cart eligibility gap noted) | **RESOLVED** (same note) | **BLOCKED** (needs your decision) |

## 8. Remaining blockers and limitations
1. RDD stacking (section 5).
2. Pre-existing whole-cart eligibility behaviour of SS/SC coupons (Bruce's call; not changed).
3. 100-redemption cap per code (not changed). With the fix working, SSBF26 is at 2/100.
4. Latest BF SKU lists v2/v3 missing; Promo 35 (live 100% test coupon) still enabled.
5. Unsupported stock claims in the Nov 24 emails; Bruce's "already received" exclusion and receiver/reply-to answers still open.
6. SC checkout showed GST 0 on guest carts (tax display before an address is entered); percentages are unaffected.

## 9. Coupon readiness for the Klaviyo sends
- **SS (SSBF26) and SC (SCBF26): coupon side READY** (15%, no stacking, $500+ carts accepted, website offers intact, early/wrong-brand codes refused).
- **RDD (RDDBF26): NOT READY** until you decide on section 5 (it stacks to about 17.8% on carts over $200).
- Nothing was sent or scheduled. The SS and SC sends still need the open items above (stock claims, caps, Bruce's two answers) and your explicit send approval.

## 10. Update for Bruce (copy-ready)
Hi Bruce,

Thanks for approving. Here is where we are.

Safety Sector and SectorCare are fixed and tested at checkout. We turned on the "coupon replaces the automatic offer when it is worth more" setting for SSBF26 and SCBF26. Test carts (no orders) show:
- Carts of $500 or more now accept the code and get exactly 15%. The $30 offer is removed for that cart, so the two never combine.
- Without a code, customers still get the $30 offer, and removing the code puts it back.
- On SectorCare, the code also replaces the 20% accessory upsells when it is worth more (the customer always gets the larger discount, never both).
- The Early Access and wrong-brand codes are still refused.

One thing to know, which was already true before our change: once a cart contains one eligible product, the 15% applies to the whole cart, including non-eligible items. Please tell us if that is acceptable or whether we should tighten the eligibility.

RDD is not changed yet. RDDBF26 is an older coupon type that cannot be set to non-stacking, so it still stacks with the $10 offer (about 17.8% on carts over $200). The only quick lever would switch off the "$10 off" combining, which would also affect the desk-bundle gift offer. The safer fix is to rebuild RDDBF26 in the newer format used for SS and SC. May we do that (the code name stays the same), and at which time?

Still open and separate: the 100-use limit per code, the latest SKU lists, and the test coupon "Promo 35". We will not send the emails until you confirm.

Thanks,
[Name]

---

## Addendum (25 Nov, later): superseded and updated points

The "100-redemption cap (not changed)" and "Promo 35 still enabled" statements above were current when written. Since then, on Bruce's approval: RDDBF26 total cap removed (SS/SC caps still 100, blocked at code level), Promo 35 deleted. The RDD blocker now has a V3 migration proposal. Details, evidence and the mixed-cart eligibility findings are in `BF2026-Promotion-Followup-Report-2026-11-25.md`.
