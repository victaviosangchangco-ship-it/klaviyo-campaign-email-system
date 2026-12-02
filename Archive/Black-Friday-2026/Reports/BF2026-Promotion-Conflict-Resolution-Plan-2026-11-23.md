# BF 2026 — Promotion Conflict Resolution Plan

**Written for:** Bruce Guo (decisions) and the person who will run any approved changes. Internal only.
**Date:** 23 November 2026 (read at 19:16 AEDT) · **Status: PLAN ONLY. No live setting has been changed.**
**Sources:** BF2026 audit and checkout results (23 Nov), Playbook v2.1 (7 Oct), the 2 Nov V3 validation reports, and a fresh read-only inspection of the six objects below (approved coupon-manager access, GET only).
**Labels:** VERIFIED = observed today · DOCUMENTED = from BigCommerce docs as quoted in the 2 Nov reports · UNKNOWN = must be tested.

---

## 1. Bottom line

Two separate problems break the Playbook v2.1 rule that the code is "15% off in total … does not stack with or repeat any other offer":

1. **SS and SC: the BF code is refused on carts of $500 or more** (and, as documented, whenever any of the 32 stackable automatic promotions has already applied). The coupons are set non-stackable, and the "coupon overrides automatic" option is **off**.
2. **RDD: the BF code stacks** with the automatic $10-off-$200 promotion, because RDDBF26 is a legacy V2 coupon with **no stacking setting at all**.

**Recommendation:** Option B for SS/SC (one setting on each of two BF coupons), tested immediately with a one-step rollback. For RDD, test a non-stackable setting on promo 100, and fall back to pausing promo 100 if the test fails. Do not choose Option C. It ships a known failure for the highest-value SS/SC carts. Bruce's answers to Q1 and Q2 decide which path is taken.

## 2. Current configuration (read-only, 23 Nov 19:16 AEDT)

| | RDDBF26 | SSBF26 | SCBF26 | RDD promo 100 | SS/SC promo 47 | Promo 35 |
|---|---|---|---|---|---|---|
| Type | V2 coupon 92 | V3 coupon promo 45 | V3 coupon promo 46 | V3 automatic | V3 automatic | V3 coupon promo |
| Store / scope | RDD store; single storefront | Shared store; channel 1 | Shared store; channel 1786273 | RDD store; no channel limit | Shared store; **all channels** | Shared store; **all channels** |
| Status | ENABLED | ENABLED | ENABLED | ENABLED | ENABLED | ENABLED |
| Offer | 15%, 137 products | 15%, 88 products | 15%, 52 products | $10 off carts $200+ (whole cart) | $30 off carts $500+ (whole cart) | 100% off product 774 + free shipping |
| Window (AEDT) | to 1 Dec 23:59:59 | 23 Nov 00:00 to 1 Dec 23:59 | same | 23 Nov 11:00 to **2 Dec 01:00** | 23 Nov 10:00 to 1 Dec 23:59 | 21 Oct, **no end** |
| Uses | 0/100 | 0/100 | 0/100 | 10 | 1 | 0, unlimited |
| Can combine with other offers | **No setting exists** (V2 has only code, amount, products, limits) | `false` | `false` | `true` | `true` | `true` |
| "Coupon overrides automatic when higher" | n/a | **`false`** | **`false`** | n/a | n/a | `false` |
| Created via | API | API | API | Admin UI | Admin UI | Admin UI |

- **Priority:** The API exposes no priority field. The 2 Nov report notes the BigCommerce docs contradict each other on priority direction. UNKNOWN.
- **Eligibility mismatch:** Promos 47 and 100 apply to the whole cart. The BF codes apply only to the product lists above. A cart can reach $500 while only a small part of it is code-eligible.

### Does each conflict with the BF coupons?

| Object | Conflict | Evidence |
|---|---|---|
| Promo 47 ($30/$500) | **Yes, blocks the code** at $500+ on SS and SC | VERIFIED. Same product, quantity only: works at $472.50 / $423.24, refused at $540 / $564.32 |
| Promo 100 ($10/$200) | **Yes, stacks** with RDDBF26 (about 17.8% total on the test cart) | VERIFIED |
| 28 SC/SS "Upsell" promos + others (32 automatic, all stackable) | Same mechanism as promo 47 is expected. Untested | DOCUMENTED (2 Nov), UNKNOWN today |
| Promo 35 | No direct conflict. If someone applied its code first, a BF code would likely be refused | Inferred, untested |

## 3. Options

| | **A. Pause conflicting automatic promos** | **B. Adjust stacking, keep promos live** | **C. Keep as is, disclose** |
|---|---|---|---|
| What changes | Promo 47 and promo 100 set to DISABLED for BF | SS/SC: set "coupon overrides automatic when offering higher discounts" to `true` on promos 45 and 46 (can-combine stays `false`). RDD: set promo 100 non-stackable and test | Nothing; creatives and emails carry the caveats |
| SS/SC $500+ carts | Code works (15%) | Code works. The coupon **replaces** the $30 only when larger | Code keeps failing |
| RDD stacking | Removed | Removed **only if** the test shows the V2 code respects it (UNKNOWN) | Stays (about 17.8% total) |
| Playbook v2.1 | Best match: "no automatic site discount" and "15% in total" | Meets the code rule (15% in total, no stacking). The "no automatic site discount" statement stays unmet unless Bruce adopts those offers | Fails the code rule |
| Public website offers | **Lost.** `/deals/` pages (SC, SS) and the RDD page advertise them, so their copy must also change (outside this plan) | **Kept** for shoppers not using a code | Kept |
| Customer impact | No $10/$30 offers; clean code experience | Best: code works everywhere; public offers intact | $500+ SS/SC shoppers get "Invalid coupon" while the email promised a code |
| Margin (illustrative, from test carts) | SC $540 cart: pays $459.00 | Same $459.00 (15% only, no stack) | SC $540: pays $510.00 and may abandon. RDD $307.82: pays $253.15 |
| Risk | Low. Fully reversible. Needs site-copy edits | Medium. Override behaviour with order-level ($ off cart) automatic promos is UNDOCUMENTED, so test it live | Highest customer-facing risk |
| Reversibility | Re-enable | Set the flag back to `false` | n/a |

Arithmetic (all from the verified test carts): SC $540 with the code alone = $81.00 off, pays $459.00. SS $564.32 = $84.65 off, pays $479.67. RDD $307.82 with the code alone = $46.17 off, pays $261.65, versus $253.15 stacked today (about $8.50 more discount per order).

## 4. Recommendation

1. **SS/SC → Option B** on promos 45 and 46. It keeps both public offers, fixes the failure, and keeps the code from ever stacking. This follows v2.1's code rule with the least impact on public offers. **Fallback:** if the post-change test fails, revert and use Option A on promo 47 only.
2. **RDD → test first, pause if needed.** Set promo 100 to not combine with other promotions and run the test carts. If RDDBF26 then replaces the $10, keep it. If not, pause promo 100 (Option A for RDD).
3. **Whatever is chosen:** Bruce confirms the $10 and $30 offers are intended. They were created in the Admin UI, contradict v2.1's "No automatic site discount", and promo 100 runs about 61 minutes past the hard stop. If they are **not** intended, go straight to Option A.

## 5. Decisions for Bruce (impact and recommendation)

| # | Question | Impact of YES / NO | Recommendation |
|---|---|---|---|
| 1 | Pause the automatic **$10 RDD** offer during BF? | YES: the code stops stacking and the RDD "save $10" offer disappears (10 orders have used it so far). NO: the stacking stays unless the test in §4.2 removes it. | **No**, unless §4.2's test fails or Bruce wants strict v2.1 |
| 2 | Pause the automatic **$30 SS/SC** offer? | YES: $500+ SS/SC shoppers can use the code, but the public "$30 off $500" claim ends and its copy must change. NO: Option B fixes the code without losing it. | **No**, unless Option B fails |
| 3 | Keep the BF coupons strictly **non-stackable**? | YES: matches v2.1 ("15% in total"). NO: the code would stack, so an SC $540 cart pays $433.50 (19.7% off) instead of $459.00. | **Yes.** Use the override setting instead of stacking |
| 4 | Keep the **100-redemption caps**? | v2.1 sets no cap. Each code stops working for everyone after 100 redemptions, across the 24, 27 and 30 Nov sends. List sizes were not checked. | **Raise or remove** (Bruce chooses the number). If kept, check usage at 08:30 and 14:00 daily |
| 5 | Keep the codes **email-exclusive**? | YES: matches v2.1, and the creative brief already says so. NO: public use adds exposure to the 100 cap and to deal-site leakage. | **Yes** |
| 6 | Is **Promo 35** still needed for Bing Ads testing, or should an administrator retire it? | It gives 100% off product 774 plus free shipping on any cart, with no end and no limit. It has been flagged as an open hygiene item since 2 Nov, and its code value is in local reports. Retiring it risks interrupting a test purchase, if one is genuinely in progress. v2.1 says there is no Bing activity. | **Retire** if the test is done, by an administrator. **CRITICAL**, so decide before the 24 Nov sends |

## 6. Implementation and QA plan (NOT executed)

**General rules for every change:** explicit written approval from Bruce for that specific change · one change at a time · use only that store's coupon-manager token · no new credentials · no change to dates, discounts, products or channels · stop on any unexpected result and roll back.

| # | Promotion (store) | Setting change | Authorisation | Backup | Rollback |
|---|---|---|---|---|---|
| C1 | **Promo 45** SS BF coupon (shared store, channel 1) | `coupon_overrides_automatic_when_offering_higher_discounts` `false` → `true` | Bruce approves Q3 and Option B | Save full GET of promo 45 and code 71 to `Coupon-QA/backups/PRE-C1-<timestamp>.json` | Set the flag back to `false`, then diff against the backup |
| C2 | **Promo 46** SC BF coupon (shared store, channel 1786273) | Same flag, same change | Same | Same for promo 46 / code 72 | Same |
| C3 | **Promo 100** RDD automatic (RDD store) | `can_be_used_with_other_promotions` `true` → `false`; if the test fails, fall back to C3b | Bruce approves Q1 and Option B | Save full GET of promo 100 | Set back to `true` |
| C3b (fallback) | Promo 100 | `status` ENABLED → DISABLED | Bruce says yes to Q1 | Same | Set status back to ENABLED |
| C4 (fallback) | **Promo 47** (shared store) | `status` ENABLED → DISABLED | Bruce says yes to Q2, or Option B failed | Save full GET of promo 47 | Set status back to ENABLED |
| C5 (if approved) | Promos 45, 46 (promo-level and code-level `max_uses`) and V2 coupon 92 | Raise or remove the 100 cap to Bruce's number | Bruce approves Q4 with a number | Save GET of 45/71, 46/72, 92 | Restore 100 |
| C6 | **Promo 35** | Retire (disable or end-date). **Done by an authorised store administrator**, not by automation | Bruce approves Q6 | Admin screenshot or GET before the change | Re-enable |

**Test carts (guest storefront, no order, as in the 23 Nov test; carts deleted after).** Run after **each** change:

| Test | Expected after C1/C2 (SS/SC) |
|---|---|
| SC cart $540 (qty 8) + SCBF26 | **Code applies**, 15% = $81.00, the $30 is not also applied, pays $459.00 |
| SS cart $564.32 (qty 4) + SSBF26 | Code applies, $84.65 off, pays $479.67 |
| SC $472.50 / SS $423.24 + code | Unchanged: 15% off ($70.88 / $63.49) |
| SC/SS $500+ cart **without** a code | **$30 still applied** (public offer intact) |
| Early Access code; the other brand's code | Still rejected |
| Mixed cart $500+ with only about $150 code-eligible | Record the result. The coupon's 15% may be below $30, so the automatic offer may stay and the code may still be refused (expected edge case) |
| Cart with an upsell trigger (wheelchair + battery) + code | Record: UNKNOWN today |
| **RDD after C3**: $307.82 cart, no code | $10 still applied (public offer intact) |
| **RDD after C3** + RDDBF26 | **Success:** 15% only, pays $261.65, with the $10 gone. **Fail:** $253.15 (still stacks) or the code refused. On fail, roll back to C3b |
| **RDD after C3b** (paused) | No $10 on any cart; the code gives 15% only |

**Verification after each change:** read back the promotion; diff the full configuration against the backup (only the intended field may differ); run the matrix; log results in `Coupon-QA/`; check the BF code usage counts after the first sends.

**Reinstatement after BF:** the BF coupons expire on their own (1 Dec 23:59:59). Promo 47 ends 1 Dec 23:59 and promo 100 ends 2 Dec 01:00, so paused promotions need no reinstatement unless Bruce wants them restored. Optionally set the override flag back to `false` after 1 Dec. A manual "all six codes expired" check is due 2 Dec 09:00. Any page copy changed because of a pause is the web owner's task.

## 7. Limits and unknowns

- **Override behaviour:** Order-level automatic promos like promo 47 ($ off the cart) versus product-level coupons are undocumented, so the SS/SC fix is **likely but unproven** until C1/C2 are tested live. It cannot be tested without changing a live setting.
- **RDD:** Whether the V2 coupon respects a non-stackable promo is UNKNOWN. The V2 coupon cannot be edited for stacking. Rebuilding RDDBF26 as a V3 coupon would mean replacing a live code, so it is **not recommended**.
- **Other live codes:** The 2 Nov report listed other enabled legacy RDD V2 codes (RDDWD10, LMF10RDD, RETC15RDD, RDDWS20). Their interaction with the BF code was not re-checked today.
- **Not readable:** The store-level "multiple promotions" setting and a priority field are not exposed by the API.
- **Promo 35:** Its creator remains unknown. Correction: my 23 Nov audit said no local file mentions it. In fact three 2 Nov reports flagged it as an open item (D9) and quote its code. The audit file has been corrected.
