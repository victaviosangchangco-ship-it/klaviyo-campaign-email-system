# BF2026: SS/SC V3 Welcome Promotions, Implementation Status

**Date:** 2026-11-02 · **Outcome:** SS **BLOCKED**, SC **BLOCKED** (replacement credential not configured; nothing created) · RDD unchanged
**Sanitised:** no credential values, fragments, headers or environment values appear in this report.
**Source reports reused, not modified:** `BF2026-SS-SC-V3-Promotions-Validation-Nov02.md`, `BF2026-SS-SC-V3-Promotion-Payloads-NOT-SENT-Nov02.json`, `BF2026-Coupon-Manager-Implementation-Report-Nov02.md`.

## 1. Result table

| Brand | Coupon code | Promotion ID | Channel | Categories | Status | Verification |
|---|---|---|---|---|---|---|
| RDD | RDDJOIN10 | Legacy coupon ID 87 | RDD store (ugqmr0qfvf) | 135 | Disabled | Unchanged. Last read earlier this session; **not re-read this turn** because the replacement RDD credential is also not configured |
| SS | SSJOIN20 | **BLOCKED** (not created) | SS only, channel 1 (planned) | 34 | Blocked | Offline payload validation PASS; no API request made |
| SC | SCJOIN50 | **BLOCKED** (not created) | SC only, channel 1786273 (planned) | 67 | Blocked | Offline payload validation PASS; no API request made |

## 2. Credential configuration and authentication (statuses only)

| Item | Status |
|---|---|
| Replacement SS/SC Coupon Manager credential configured locally | **MISSING** |
| Replacement RDD Coupon Manager credential configured locally | **MISSING** |
| Authentication (SS/SC store) | **NOT RUN** (no request made; gate stopped before any call) |
| Store identity 498h0egvgn | **UNVERIFIED** this turn (needs an authenticated read) |
| Fall back to the previous Coupon Manager credential | **Refused by design.** The executor never reads the previous key |

How this was determined, by key names and file times only: the brand `.env` files contain no new key; the only Coupon Manager key is the previous account's, last written at the same minute as my earlier append; the process environment and root `.env` contain no BigCommerce key. I did not open, search for, or read the downloaded TXT files.

**Note for you:** the contents of both "v2" TXT files appear to have been attached to the message itself (probably editor tabs that were open). They are therefore in this session's transcript. I did not use, store, copy or write them anywhere. Closing those tabs avoids re-attachment. Whether that warrants another rotation is your decision; I have not requested one.

### Secure local configuration needed (you do this; never paste values into chat)

1. Open `Brands/_shared/.env` in your editor and add one line: `SSSC_COUPON_MGR_V2_ACCESS_TOKEN: <the access token from the downloaded SS/SC v2 file>` (the access token only; client ID and secret are not needed).
2. For the later RDD phase, add `RDD_COUPON_MGR_V2_ACCESS_TOKEN` to `Brands/RDD/.env` the same way.
3. Reply "configured". I will check only presence, authentication and store identity.
4. After the replacement is verified, manually revoke the previous "FRG SS/SC Coupon Manager" and "FRG RDD Coupon Manager" API accounts and delete the old `COUPON_MGR_ACCESS_TOKEN` lines. I will not revoke or delete anything. The old accounts are presumed still active (unverified, no calls made).

## 3. Permanent security rules

Added to `CLAUDE.md` as **§6A Credential Protection** (applies to RDD, SS, SC and STACK); rule 10 now points to it rather than duplicating. Saved as a permanent memory note as well. It covers: no printing or partial/masked values, no `.env` or environment dumps (key names only), no credentials on command lines or headers, sanitised output, chat-pasted credentials treated as exposed and unusable, role-specific keys with no silent fallback, the three-status report format, and the no-automatic-rotation policy.

## 4. Channel verification (no credentials used)

| Brand | Storefront | Channel ID | Evidence |
|---|---|---|---|
| SS | www.safetysector.com.au | **1** | BigCommerce-rendered storefront tracking payload declares `channel_id` 1 on the home page **and** the cart page; default catalog tree is bound to channel 1; 642 products assigned to channel 1 |
| SC | sectorcare.com.au | **1786273** | Same storefront payload declares `channel_id` 1786273 on home and cart; the "SectorCare" tree is bound to 1786273; 229 products assigned to it |

Assessment: the mapping is **storefront-declared and corroborated by two catalog signals**, but the Channels API record itself remains unreadable (HTTP 403 with the previous token; not re-attempted because the replacement is not configured). I treat it as reliable for creation. If you require the Channels API record or an administrator confirmation before creation, say so and I will keep both blocked. Actual checkout enforcement is still untested.

The payloads each contain exactly one channel object, never an empty list, never both brands (enforced by the executor's validation).

## 5. Offline validation of the payloads (no network)

30 of 30 checks passed for SS and SC: source category lists are 34 and 67 IDs whose sorted contents equal the payload (condition and action) and match the verified hashes; one correct channel; `DISABLED`; `COUPON/SINGLE`; fixed amount 20 / 50, no percentage; Variant B (`cart_items`, `as_total: true`, `include_items_considered_by_condition: true`, no per-item quantity cap); minimum spend 200 / 1000; `apply_once: true`; `can_be_used_with_other_promotions: false`; no `end_date` or schedule; AUD; code with 1 use per customer, unlimited total, no code schedule.

This validates the **request shape**. It does not prove BigCommerce will accept it. The executor's authenticated preflight (collision, identity, reference re-read) runs first and the SS pilot gates SC.

## 6. Non-stacking analysis (Bruce: "non-stackable and no expiration")

| Question | Finding |
|---|---|
| What can be configured and verified via the API | `can_be_used_with_other_promotions: false` on the promotion. Documented effect: the promotion applies only if no discount has been applied yet, and stops further evaluation once it applies. Read-back after creation verifies the stored flag only |
| Not configurable or verifiable via the API | Interaction with **legacy V2 coupons** (old 10% codes, BF V2 codes), entering two codes, and the store-level multiple-promotions setting (not readable). Docs do not describe V2 and V3 combining |
| Can the 29 automatic upsells block the Welcome code | **Yes, as documented.** With the flag `false` and `coupon_overrides_automatic_when_offering_higher_discounts` unset, a coupon is not applied if an automatic promotion has already applied. All 47 upsell products are sold on SC, so high-value SC carts containing an upsell trigger may reject `SCJOIN50` |
| Priority over the Welcome coupon | Not readable or reliably documented (docs contradict each other on priority direction). Priorities were not changed. Treat as a checkout-test item |
| Setting kept | `false`, override unset (literal "non-stackable"). Setting the override to `true` would instead let the coupon replace an automatic discount when larger. That is a product decision for Bruce and is editable later; it does not block creation |

**RDD:** the store has 71 V3 promotions: 70 disabled, plus one enabled automatic promotion (id 97, "Sit-Stand Desk Accessory Bundle", channel 1) whose `end_date` was 31 Oct 2026 23:59 AEDT, so it has already ended. RDDJOIN10 is a legacy V2 coupon, so non-stacking cannot be configured or read through the API at all; it needs a manual admin comparison and checkout tests against the enabled V2 coupons (RDDWD10, LMF10RDD, RETC15RDD, RDDWS20 and the old RDDWELCOME10 are enabled and unexpired). **No change to RDD without separate authorization.**

## 7. Checkout QA still required (before any activation; none has been run)

Use tests T0–T15 from `BF2026-SS-SC-V3-Promotions-Validation-Nov02.md`, with these additions requested now:

| Test | Covers |
|---|---|
| SS $199.99 / $200.00 / above; SC $999.99 / $1,000.00 / above | Below, at and above minimum; amount applied once |
| Mixed eligible and ineligible carts, and a minimum measured on eligible items vs whole cart | Variant B allocation and minimum basis |
| Products on both storefronts, and SSJOIN20 on sectorcare.com.au, SCJOIN50 on safetysector.com.au | Channel isolation, both directions |
| Cart that triggers an automatic upsell (e.g. a scooter or wheelchair with its accessory) | Whether the Welcome code is blocked |
| Old V2 Welcome codes together with the new code; any enabled BF code | Non-stacking against legacy codes |
| GST-inclusive vs exclusive boundary, shipping tipping a cart over the minimum | GST and shipping |
| Guest and logged-in; second use by the same customer | Per-customer limit (the reuse test needs a completed order: separate approval) |
| **RDDJOIN10**: mixed cart, threshold boundary, stacking with RDD V2 coupons | Open mixed-cart question carried from the earlier report |

Any test needing temporary activation or a completed order requires its own controlled authorization. None is granted.

## 8. Outstanding blockers requiring your decision

1. **Configure the replacement credential locally** (section 2), then reply "configured". Creation resumes with the authenticated preflight, then the SS pilot, then SC if SS passes.
2. Confirm you accept the storefront-declared channel evidence (section 4), or ask for the Channels API record / admin confirmation first.
3. Optional, not blocking: Bruce's choice on the coupon-override flag (section 6).

**Not done this turn:** no BigCommerce request, no promotion or code created, no Klaviyo change, nothing enabled, no API account created, rotated, revoked or deleted. Existing coupons and promotions were not touched.
