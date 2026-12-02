# BF 2026: Promotion Follow-up Report (25 Nov 2026, after Bruce's final approvals)

**Written for:** Victavios (approval) and Bruce Guo (update at the end). Internal only. No token or secret coupon value appears here.
Follows `BF2026-Promotion-Conflict-Implementation-Report-2026-11-25.md` (C1/C2 override changes, preserved, not repeated).
Not done, by instruction: no RDD migration, no eligibility or upsell change, no order, no Klaviyo send or schedule, no GitHub push.
Evidence (`Black-Friday-2026/Coupon-QA/`): `scheduler-logs/cap-removal-2026-11-25.log`, `promo35-delete-2026-11-25.log`, `promo-change-2026-11-25.log`; `backups/PRE-CAP-*`, `PRE-DELETE-promo35-*`, `PRE-CHANGE-SNAPSHOT-2026-11-25T01-22..` (before) and `...T02-11..` (after); `checkout-suite-2026-11-25-final-25nov.json` and the `elig-check-*`, `after-*` runs.

## 1. Bruce's confirmed instructions (25 Nov, relayed)
Keep all website promotions live; no stacking of automatic discounts with BF codes (RDD included); remove the total redemption caps from the three main BF codes; keep codes email-only and non-stackable; delete Promo 35 ("no need for this promotion").

## 2. SS and SC override settings: preserved and re-verified (VERIFIED, 25 Nov about 12:10 AEDT)
Promos 45 and 46: `coupon_overrides_automatic_when_offering_higher_discounts` = true, parent toggle true, can-combine false, channels 1 / 1786273, ENABLED, window 23 Nov 00:00 to 1 Dec 23:59:59 AEDT, one use per customer. Promo 47 and every other website promotion unchanged and active. Not re-applied.

## 3. Total redemption caps
| Coupon | Result |
|---|---|
| **RDDBF26** (V2 coupon 92) | **REMOVED and verified.** `max_uses` 100 -> 0. One use per customer, 2 prior redemptions, 15%, product list (137), expiry 1 Dec 23:59:59 AEDT, enabled: all unchanged (read-back diff shows only `max_uses`). Backup `PRE-CAP-V2coupon92-2026-11-25T02-05-46-027Z.json`. A guest cart still accepts the code afterwards. |
| **SSBF26** (V3 promo 45, code 71) | **NOT removed. Blocked, state restored (promotion cap 100, code cap 100, 2 uses, per-customer 1).** See below. |
| **SCBF26** (V3 promo 46, code 72) | **NOT removed. Same block.** 0 uses so far. |

**How unlimited is represented (verified, not assumed):** V2 coupon: `0`. Evidence: 20 existing RDD V2 coupons use 0, 9 of them enabled, 8 with redemptions, one with 521 uses; and RDDBF26 still redeems after the change. V3 code: `0` documented ("0 represents unlimited uses"). V3 promotion level: `null` (the store's uncapped promotions 47 and 100 are null and in use). Per-customer limit stays 1.

**Why SS/SC are blocked:** a V3 coupon carries a cap on the promotion **and** on its code. Promotion-level `max_uses` can be changed (I did, then restored it), but the **code-level cap (100) cannot be changed**: BigCommerce has no update endpoint for codes, and the documented `codes` object on the promotion update is accepted but ignored (tested twice). Other coupons on the store (promos 36 to 42, promotion cap null) still carry only the code-level 100, so that code-level value is the effective limiter. Changing only the promotion would leave the cap at 100 and be misleading, so nothing was left changed. Three failed attempts were rolled back; the final state was re-read and matches the original.

**Only supported way to remove it: delete and recreate the code** (same code text, `max_uses` 0, per-customer 1). Consequences, for your decision:
- SCBF26: no history lost (0 uses). Code is absent for about 1 to 2 seconds during the swap.
- SSBF26: the 2 existing redemption counts reset; those 2 customers could use the code once more (at most 2 extra redemptions). Same 1 to 2 second gap.
- If the recreate step failed, the script would immediately recreate the code with its original cap so the code is never left missing. Recommended at a quiet hour with a guest-cart check straight after. This conflicts with "preserve existing redemption history" for SS only, so it needs your explicit yes.
Alternative: leave SS/SC at 100 (the cap would stop SSBF26 after 98 more redemptions).

## 4. Promo 35: DELETED and verified
Identity verified (store 498h0egvgn, promotion 35, "Bing Ads test purchase – SectorCare", COUPON). Usage 0 (promotion and its single code). Dependencies: only SC BF coupons 44 and 46 list product 774 in their eligible lists, which deletion does not touch. Backup (configuration only; the secret code was never read or stored) `PRE-DELETE-promo35-2026-11-25T02-06-33-078Z.json` is the original ENABLED state; `...T02-06-47-229Z.json` is the disabled state. Sequence: DISABLED and verified, its code deleted (BigCommerce refuses to delete a promotion with codes attached), promotion deleted. Read-back: HTTP 404, absent from the list, 43 -> 42 promotions, **every other promotion unchanged**. Note: the API update rewrote its `created_from` label from the admin to "api"; harmless. Its creator remains unverified (not Jack, not anyone). Rebuilding it would require an administrator to re-enter a code.

## 5. Final SS and SC checkout verification (VERIFIED)
Fresh guest carts (no orders), 25 Nov after all changes: **SS 6 of 6 PASS, SC 8 of 8 PASS** (code accepted on $500+ carts at exactly 15%, the $30 and upsell discounts replaced and never stacked, offers intact without a code, removal restores them, early and wrong-brand codes refused, no-eligible-product carts refused). Final diff against this morning's snapshot: only promos 45 and 46 (override fields), Promo 35 removed, RDD V2 92 cap; **no other change**. Early Access codes DISABLED (promos 43 and 44 disabled; V2 91 disabled per the 23 Nov log; all three refused at checkout today). Channel isolation intact.
Resolved: the **automatic discount conflict**. **Unresolved: the mixed-cart eligibility issue** (section 7), so SS and SC are **not fully ready to send**.

## 6. RDD V3 migration plan (PROPOSAL ONLY; nothing executed)
**Current V2 coupon 92 (backed up):** "RDD BF2026 Main 15%", code RDDBF26, percentage 15%, applies to 137 products (list in backup), min purchase 0, expires Tue 1 Dec 2026 12:59:59 +0000 (= 23:59:59 AEDT), enabled, one use per customer, **total cap now 0 (unlimited)**, 2 redemptions, no channel or shipping restriction, created 17 Nov.

**Equivalent V3 coupon promotion:** COUPON, single code RDDBF26 (`max_uses` 0 at creation, per-customer 1), promotion `max_uses` null, can-combine false, "override automatic when offering higher discounts" true (parent toggle follows), start 23 Nov 00:00 AEDT (22 Nov 13:00 UTC), end 1 Dec 23:59:59 AEDT, channels `[]` (mirrors V2 and promo 100: not channel-limited), rule: condition = cart contains at least 1 of the same 137 products; action = 15% on cart items **with an `items` filter set to the same 137 products** so that, like V2, only eligible items are discounted (this item filter is UNVERIFIED for coupons, see section 7; it is the main thing to prove before cutover).

**Eligibility preserved:** yes, same product ids. **Prior redemption restrictions preserved:** **no**. The new code starts with 0 uses, so the 2 customers who already used RDDBF26 could use it once more (maximum 2 extra redemptions). No import of redemption history is possible.

**Duplicate codes:** BigCommerce is expected to refuse a second active code with the same text; whether V2 and V3 codes collide is UNVERIFIED. Safe sequence below avoids any period with two active copies.

**Recommended low-risk sequence (each step needs your approval):**
1. Create the V3 promotion **DISABLED** with a temporary unadvertised code (for example an internal test string), and run the guest-cart suite against it. Customers cannot find or use it. This proves: eligible-only discount (item filter), no stacking with promo 100, replacement of promo 100 and promo 97 gifts, upsell-style interactions, and whether the override works against these automatic promotions. Nothing live changes.
2. If it passes: cutover in one short step at a quiet hour: rename the V2 code (disables RDDBF26 for about 1 to 2 seconds), create the V3 code RDDBF26, enable V3, then disable V2 coupon 92. Expected interruption: **1 to 2 seconds**.
3. Immediately run the full RDD checkout matrix, then delete the temporary code.
**Backup:** V2 coupon 92 already saved (`PRE-CAP-V2coupon92-...T02-05-46-027Z.json`) plus the pre-change snapshot. **Rollback:** disable the V3 promotion, restore the V2 code text and enable V2 coupon 92; verify by guest cart. Any failure after step 2 triggers the rollback before continuing.

**Compatibility with website promotions:** the V3 coupon replaces automatic discounts when it is higher, exactly as on SS and SC. Promo 97 (desk gifts) and promo 100 ($10) stay active for customers without a code. Impact to flag: a basket containing a desk plus a BF-eligible item that uses the code could lose the free desk gifts (the 3 gift items are themselves in the eligible list at $0) and the $10; to be measured in step 1. Promos 98 and 99 are currently inert (trigger product 1088 out of stock).
**Checkout test matrix (after step 1 and after cutover):** below $200 and above $200, each with and without the code; removal restores the $10; desk + eligible product (promo 97 interaction); eligible product plus excluded product (discount only on eligible); no-eligible-product cart refused; RDDEARLY26 refused; amounts and effective percentages recorded.
**Approval checkpoint: STOPPED here.** Nothing for RDD has been changed (RDDBF26 still stacks, 17.76% on carts over $200).

## 7. Mixed-cart eligibility investigation (VERIFIED by read-only inspection and guest carts)
- **Eligibility level:** cart level. Promos 45 and 46 have condition "cart contains at least 1 product from the list" (`minimum_quantity` 1). It works as a **trigger**.
- **Discount target:** the action is `cart_items` 15% with strategy LEAST_EXPENSIVE, no `items` filter and no `quantity` limit. Per-line evidence (SC cart, 1 eligible bench + 2 excluded ramps): coupon amounts $10.13 on the eligible line and **$42.32 on the excluded ramps** (15% on both). So the **whole order** is discounted once one eligible item is present.
- **Why excluded products get it:** the action has no item matcher. The upsell promotions show the intended pattern (action `items` = the reward product, and only that product is discounted: SC-U1 20% on item 799 only).
- **Pre-existing and not caused by the override:** same result on SC with the flag still off (below $500, no automatic offer): $52.45 = 15% of the whole $349.66 cart.
- **RDD:** not affected. The V2 coupon is scoped to its product list (desk $0, eligible stand discounted; a cart with no eligible product shows the code "applied" at $0). A V3 migration must add the item filter to keep that.
- **Playbook v2.1:** "Applies only to SKUs with Email 15% Code = Y" and "Codes will leak... they only work on products on the list". The current SS/SC configuration **does not match** this for mixed baskets.
- **Can it be fixed without changing intended eligibility?** Yes in principle: add `items.products` (the same list) to the action. The product lists stay exactly as they are; only who receives the discount changes. Docs do not say what an action without `items` does, and do not confirm `items` combined with the "include items considered by condition" setting on a coupon, so the fix is **UNVERIFIED** until tested live on one coupon with immediate rollback (needs your approval). Expected side effect: a basket with a small eligible part would get a BF discount below the automatic $30 (for example eligible $141 gives $21.16), so the "when higher" rule would keep the $30 and the code would be refused for that basket; this is correct per the playbook.
- **Not changed:** no eligibility rule or list was edited. The latest SKU lists (v2/v3) are still missing, so no product was guessed.

## 8. SectorCare upsell interaction (VERIFIED)
With the code on a wheelchair-plus-battery basket (promo 28: 20% off the battery, plus the $30 offer), the code **replaces** both automatic discounts and the customer gets 15% of the basket, never both. Example SC-U1 (list $1,603.95): without a code pays $1,512.96 (automatic $90.99); with the code pays $1,363.36. Customers without a code keep the upsell. If the eligibility fix in section 7 is applied the code would be 15% of the eligible chair only: pays $1,409.10, still below the no-code price. It replaces the offers only when the code is worth more; with the current rules it always is for the upsell pairs tested.
**Does it match the intended business rules?** It matches the playbook rule "15% in total, does not stack with or repeat any other offer" and Bruce's instruction. Playbook v2.1 also says there is no automatic site discount, so the upsell discounts themselves are outside the playbook. Bruce should confirm that a customer using the BF code on an upsell basket should lose the 20% accessory discount. No upsell setting was changed.

## 9. Maria's documents (not sent)
Folder `Black-Friday-2026/Promotions-Summary-2026-11-23/`. Originals preserved; new versions:
- `FRG-BF2026-Maria-Creative-Brief-FINAL-v2-2026-11-25.docx` and `.pdf` (7 pages): RDD total limit removed; SS and SC still 100 pending; website promotions confirmed active; SS/SC conflict resolved; RDD stacking still open; mixed-basket eligibility under review; open-items table updated.
- `FRG-Black-Friday-2026-Promotions-Summary-FINAL-REVIEW-v2-2026-11-25.docx` and `.pdf` (15 pages): 23 Nov snapshot kept unchanged with a dated "UPDATE 25 NOVEMBER" notice, updated cover date, status and footer.
Neither contains any Promo 35 detail. `Maria-Handover-Message-FINAL-DRAFT.txt` was not changed or sent (it still describes 23 Nov wording; update before use).

## 10. Remaining sending blockers
1. RDD stacking (17.76% over $200): migration awaiting approval.
2. SS/SC mixed-basket whole-cart discount versus playbook: awaiting Bruce's decision (and approval to test the item filter).
3. SSBF26 and SCBF26 total caps still 100 (code recreate needs your yes).
4. Latest SKU lists v2/v3 still missing.
5. Unsupported stock claims in the Nov 24 emails (RDD "in stock and ready to ship", SS "IN STOCK" badge), Bruce's "already received" exclusion, receiver/reply-to answers.
6. Nothing sent or scheduled. SS and SC coupon side: stacking resolved, **not fully ready** while items 2 to 5 stand. RDD: not ready.

## 11. Update for Bruce (copy-ready)
Hi Bruce,

Thanks for the approvals. Status:
- Safety Sector and SectorCare: the code now works on carts of $500 or more and replaces the $30 offer instead of combining with it. Tested again today; website offers stay live for customers without a code.
- RDDBF26: the total redemption limit is removed (one use per customer stays). SSBF26 and SCBF26 are still limited to 100 each: BigCommerce does not allow editing that limit on an existing code, so the only way is to delete and recreate each code (a 1 to 2 second gap; for SSBF26 the 2 existing redemption counts reset). May we do that, at a quiet hour?
- The test promotion (Promo 35) is deleted; nothing else changed.
- RDD still stacks with the $10 offer. We propose rebuilding RDDBF26 in the newer format (same code name), tested first with a hidden temporary code so no customer is affected. May we proceed?
- Please decide one thing that was already true before our changes: on Safety Sector and SectorCare, once a cart holds one eligible product, the 15% applies to every item in the cart, while the playbook says eligible products only. We can restrict it to the eligible products only; a cart with just a small eligible part would then keep the $30 offer instead. Do you want that? Also, when a customer uses the code on a wheelchair-plus-battery basket, the code replaces the 20% battery discount (the customer still gets the larger saving). Is that what you want?

We still need the latest SKU lists and will not send the emails until these are settled.

Thanks,
[Name]

---

## Addendum (25 Nov, later): superseded by the final implementation report

The blocked items in this report were completed after the coupon owner's authorisation: SS/SC caps removed by code recreation, item-level filter applied to SS/SC, RDDBF26 migrated to V3. See `BF2026-Promotion-Final-Implementation-Report-2026-11-25.md`.
