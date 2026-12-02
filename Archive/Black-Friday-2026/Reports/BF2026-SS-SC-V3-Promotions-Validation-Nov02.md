# BF2026: SS/SC V3 Promotions Safety Validation (read-only)

**Date:** 2026-11-02 · **Phase:** validation and preparation only · **Mutations this phase:** none (verified by before/after counts and a re-read of every reference coupon)
**Companion files:** `BF2026-SS-SC-V3-Promotion-Payloads-NOT-SENT-Nov02.json` (sanitised payloads, no credentials) · earlier report `BF2026-Coupon-Manager-Implementation-Report-Nov02.md`

## 0. Bottom line

**CONDITIONAL GO for disabled creation of SSJOIN20 and SCJOIN50 as V3 coupon promotions (pilot SS first). NO-GO for enabling anything** until the checkout QA in section 7 passes. Three things cannot be proven read-only and therefore gate enabling, not creation: channel enforcement at checkout, the discount base and minimum-spend basis, and stacking with existing automatic promotions. Rotate the exposed credentials (section 6) **before** the creation phase, because the Coupon Manager tokens hold write scope.

## 1. V3 feasibility assessment

| Requirement | Finding | Confidence |
|---|---|---|
| Restrict to one storefront | V3 promotions have `channels` ("Channels that the promotion targets. Empty array [] means targeting all the channels."). V2 coupons have no such field. The field is the only available mechanism. | Field: **documented**. Enforcement at checkout: **unproven** (docs do not describe it). |
| Exact category list | `condition.cart.items.categories` and `action...items.categories` accept an array of category IDs (documented; one RDD promotion, id 90, already uses a `categories` matcher). 34 SS and 67 SC IDs are copied verbatim; sha256 of the sorted ID lists is identical to the source coupons. Docs do not say whether a category matcher includes sub-categories or is tree-specific; because every child ID is already listed explicitly in the source lists, behaviour mirrors the legacy coupons either way. | Representation: **confirmed**. Sub-category and cross-tree matching: **to be tested**. |
| Fixed amount, once per order | `cart_value` + `fixed_amount` is documented as applying to "the promotion value of the entire cart" (line-item subtotal, excluding shipping/handling), spread across **all** lines. `cart_items` + `as_total: true` + `fixed_amount` splits one fixed amount across **eligible items only**. | Documented, but see 1.1 |
| Minimum purchase | `condition.cart.minimum_spend` (string). Docs do not say whether tax or shipping count, or whether the spend is measured on the whole cart or only matching items. | **Unverified**, test required |
| One use per customer | `max_uses_per_customer` on the code (default 0 = unlimited). BigCommerce help says guests are tracked by email for coupons generally; the V3 code page does not say how guests are counted. | Logged-in: documented. Guest on V3: **unverified** |
| Created disabled | `status: DISABLED` is a documented value on create. 71 existing promotions across both stores are DISABLED. Whether a **code** can be added to a DISABLED promotion is **not documented** (no existing disabled coupon-type promotion exists to copy). | Promotion: yes. Code: **confirm on the SS pilot** |
| Write permission | The Coupon Manager token wrote a V2 coupon successfully (Marketing scope). V3 promotions share the same scope per docs, but no V3 write has been attempted. | Likely, unproven |
| Code collision | SSJOIN20 and SCJOIN50 do not exist as V2 coupons (full list re-read) or V3 codes (only COUPON promotion in the store is BINGTEST-SC2). | Confirmed |

### 1.1 Why variant B is recommended over the `cart_value` the brief suggested

The legacy coupons discount only the eligible categories. A `cart_value` discount with a category **condition** only gates the discount; the discount itself is spread over the **whole** cart. In a mixed cart that would let an ineligible product absorb part of the discount, which silently broadens eligibility. Variant B (`cart_items`, `as_total: true`, `include_items_considered_by_condition: true`, same category list) keeps the dollar amount fixed and once-per-order while limiting the discount to eligible lines. `include_items_considered_by_condition: true` is essential: by default the items that satisfy the condition are **excluded** from the discount, which would zero it out. Variant A (`cart_value`) is kept in the payload file as the alternative that matches the brief's literal wording. **Decision D1.** Note that the same mixed-cart ambiguity exists for the already-created legacy `RDDJOIN10` (V2 `per_total_discount` with categories); its QA must include a mixed-cart test.

## 2. Confirmed channel mapping

| Brand | Storefront | Channel ID | Evidence |
|---|---|---|---|
| SS | www.safetysector.com.au | **1** | Catalog tree 1 "Default catalog tree" has `channels:[1]`; 642 products assigned to channel 1; store primary domain is www.safetysector.com.au; storefront HTML references channel 1 (weak, regex hit) |
| SC | sectorcare.com.au (www redirects here) | **1786273** | Catalog tree 2 "SectorCare" has `channels:[1786273]`; 229 products assigned to channel 1786273; the live SectorCare storefront HTML contains `1786273`, and the SS storefront HTML does not |

Limits: `/v3/channels` and `/v3/sites` return 403 for the Coupon Manager and Products tokens, so channel names, status and the site-to-channel mapping are inferred from three independent signals that agree. Ask whoever has admin to confirm in Channel Manager. Store timezone is Australia/Melbourne with DST. Currency AUD.

## 3. Exact category-preservation comparison

| | SS (SSWELCOME10 → SSJOIN20) | SC (SCWELCOME10 → SCJOIN50) |
|---|---|---|
| Source coupon / ID | V2 id 62 | V2 id 63 |
| Category IDs | 34 | 67 (42 in SC tree 2 + 25 in default tree 1) |
| ID list sha256 prefix (source = payload) | `813209d3507e1847` = identical | `8b2568c198ae71a0` = identical |
| Substituted All Categories? | No | No |
| SS ∩ SC IDs | none | none |

**Per-storefront eligibility once channel-restricted (computed from live product + channel assignments):**

| | SS storefront (channel 1) | SC storefront (channel 1786273) |
|---|---|---|
| Products on the storefront | 642 | 229 |
| Eligible for the new code | **310** | **229 (all)** |
| Ineligible (mixed-cart test products) | 332 | 0 |
| Dual-channel products that are eligible | 26 | 221 |
| SC products that are eligible only via a default-tree category | n/a | 10 |
| SC-channel products currently not visible | n/a | 15 |

**What the channel restriction closes (leak if a V2-style category-only coupon were used):** SSJOIN20-eligible products sold on the SC storefront: **26**; SCJOIN50-eligible products sold on the SS storefront: **238**. Category lists alone never provide isolation; the `channels` array is the only control, and it must be proven at checkout (tests T8 and T9).

Notes: SC's scope is effectively "everything sold on the SC storefront", so on SC the category list restricts nothing; its value is preserving parity with the reviewed legacy coupon. Because SC's list includes 25 default-tree categories, SC eligibility for 10 products depends on those categories; confirm that is intended (Decision D4).

## 4. Sanitised proposed payloads

Full JSON, with every category ID, is in `BF2026-SS-SC-V3-Promotion-Payloads-NOT-SENT-Nov02.json`. Shape (category arrays abbreviated):

```
POST /stores/498h0egvgn/v3/promotions                              (SS shown; SC differs in name, amount, minimum, channel)
{
  "name": "SS - New Subscriber $20 Off $200",
  "display_name": "SS - New Subscriber $20 Off $200",
  "redemption_type": "COUPON", "coupon_type": "SINGLE",
  "status": "DISABLED",
  "channels": [ { "id": 1 } ],                    // SC: [ { "id": 1786273 } ]
  "currency_code": "AUD",
  "can_be_used_with_other_promotions": false,     // Decision D2
  "customer": { "minimum_order_count": 0 },
  "rules": [ {
    "action": { "cart_items": { "discount": { "fixed_amount": "20" },   // SC: "50"
        "strategy": "LEAST_EXPENSIVE", "add_free_item": false,
        "as_total": true, "include_items_considered_by_condition": true,
        "exclude_items_on_sale": false,
        "items": { "categories": [ ...34 ids identical to SSWELCOME10... ] } } },
    "apply_once": true, "stop": false,
    "condition": { "cart": { "items": { "categories": [ ...same 34 ids... ] },
        "minimum_quantity": 1, "minimum_spend": "200" } }                // SC: "1000"
  } ]
}
POST /stores/498h0egvgn/v3/promotions/{promotion_id}/codes
{ "code": "SSJOIN20", "max_uses": 0, "max_uses_per_customer": 1 }       // SC: SCJOIN50
```

Deliberately omitted: `end_date` (no approved expiry; none copied from the old coupons), `start_date` (confirm on the pilot whether the API requires it), `notifications`. No customer-group restriction. A "first order only" rule cannot be enforced in V3 (`minimum_order_count` is a minimum, not a maximum); only the one-use-per-customer limit applies, so any "first order" wording in the popup or email must not over-promise.

## 5. Interaction risks with existing automatic promotions

Live inventory of the shared store (31 promotions): **29 enabled automatic**, all `cart_items` rules giving **20% off one accessory when a specific product is bought** ("Upsell" family, 47 products referenced: 39 on SS and 47 on SC, 39 on both). None is site-wide; none uses a category matcher; none has a channel restriction; all have `can_be_used_with_other_promotions: true`. There is also one enabled, channel-unrestricted **coupon** promotion with a free product and free shipping, "Bing Ads test purchase – SectorCare" (id 35, code BINGTEST-SC2), unrelated to this work but worth a hygiene review.

| Scenario | Effect | Risk |
|---|---|---|
| Welcome `can_be_used_with_other_promotions: false` (payload default; matches Playbook v2.1 non-stacking) | Docs: it "applies only if no discount has been applied yet". So the welcome code is **refused whenever an upsell has applied**, and automatic promotions apply first. All 47 upsell products are sold on SC, so a high-value SC cart with an accessory upsell may reject the $50 code. | **High for SC conversion**; looks like "code broken" |
| Same flag `false` + `coupon_overrides_automatic_when_offering_higher_discounts: true` | Coupon replaces the automatic discount only when it is larger (documented as valid only with the flag `false`). Behaviour with product-level vs order-level ordering is undocumented. | Medium; test |
| Flag `true` (default) | Welcome stacks with the 20% upsell and any future automatic promotion (including the planned BF 5% site discount, if created as a V3 automatic promotion). Contradicts Playbook v2.1 "cannot be combined with any other offer". | Commercial; needs Bruce |
| Legacy V2 code entered together with the new V3 code (old SSWELCOME10 is live until about 15 Nov) | **Unknown.** Docs do not say whether V2 coupons and V3 promotions combine, and the store-level "multiple promotions" setting was not readable. | Must test (T11) |
| Ordering | Docs: product-level discounts apply before order-level; a priority contradiction exists in the docs. Variant B is product-level, variant A order-level. | Test |
| BF 15% codes (existing V2 coupons, currently disabled) | V3 flags do not govern V2 coupons; behaviour with a V3 coupon is undocumented. | Must test before BF |

Recommendation: decide the stacking policy explicitly (D2/D3) and QA the matrix; do not accept the default silently. The BF 5% automatic discount does not exist yet; re-run the stacking tests once it does.

### Differences from the original legacy coupons

| Aspect | Legacy V2 coupon | Proposed V3 promotion |
|---|---|---|
| Storefront isolation | none | `channels` (unproven at checkout) |
| Discount | percentage on eligible categories | fixed total, eligible lines only (B) or whole cart (A) |
| Minimum | none | `minimum_spend` (basis undocumented) |
| Per-customer limit | `max_uses_per_customer` (documented incl. guests via email) | on the V3 code; guest handling undocumented |
| Object / admin location | Marketing > Coupons | Marketing > Promotions; code on a separate endpoint |
| Stacking | not controllable | `can_be_used_with_other_promotions` and related flags |
| Expiry | date-granular V2 field | exact `end_date` timestamp (omitted) |
| Customer-group, country, shipping restrictions | not returned by the V2 API (unverifiable) | customer group available; country/shipping not set; legacy values still require a manual UI comparison |

## 6. Old-coupon expiry verification and credentials

### 6.1 Saved expiry values (fresh GET, unchanged)

| Coupon | Raw `expires` | In Australia/Melbourne |
|---|---|---|
| RDDWELCOME10 (id 86) | `Sat, 14 Nov 2026 13:00:00 +0000` | **Sun 15 Nov 2026 00:00:00 AEDT (UTC+11)** |
| SSWELCOME10 (id 62) | `Sat, 14 Nov 2026 13:00:00 +0000` | Sun 15 Nov 2026 00:00:00 AEDT |
| SCWELCOME10 (id 63) | `Sat, 14 Nov 2026 13:00:00 +0000` | Sun 15 Nov 2026 00:00:00 AEDT |

All three enabled; all three untouched. RDDJOIN10 (id 87) still disabled with no expiry.

**Effective cutoff: not provable read-only; two readings.**
1. *Most likely (BigCommerce help wording):* "The expiry time is 11:59:59 PM of the selected Expiration date, based on the timezone set in your store's date and timezone settings." Every saved expiry in both stores, across AEST and AEDT, sits at exactly local midnight, which shows the field is date-granular. On that reading the selected date is **15 Nov 2026**, so the codes remain usable **all of Sunday 15 Nov** and stop at **23:59:59 AEDT on 15 Nov (00:00 Monday 16 Nov)**.
2. *Literal timestamp reading:* the V2 API docs define only RFC 2822 format, not time of day. If the stored instant is enforced literally, the codes stop at **00:00 AEDT on 15 Nov**, i.e. the last usable second is **14 Nov 23:59:59**, 24 hours earlier.

Action: do not tell customers "valid until 15 Nov". Use "ends 14 Nov" in any customer-facing text unless an approved admin check settles it. To settle it, confirm the date shown in the Expiration field of each coupon in BigCommerce admin and, if the business needs certainty, test with a throw-away coupon created by an admin. The earlier report's wording "expires 15 Nov 00:00 AEDT" describes the stored value, not necessarily the cutoff.

### 6.2 Credentials to rotate (names only; no values in this report)

| Credential | Where it lives | Why |
|---|---|---|
| BigCommerce API account **"FRG SS/SC Coupon Manager"** (store 498h0egvgn): access token, client ID, client secret | token copy in `Brands/_shared/.env` as `COUPON_MGR_ACCESS_TOKEN`; client ID/secret not stored | Pasted into the conversation; write scope |
| BigCommerce API account **"FRG RDD Coupon Manager"** (store ugqmr0qfvf): access token, client ID, client secret | token copy in `Brands/RDD/.env` as `COUPON_MGR_ACCESS_TOKEN`; client ID/secret not stored | Same |
| Read-only Products-scope BigCommerce tokens | `Brands/RDD/.env` and `Brands/_shared/.env` (keys named `ACCESS TOKEN`) | Printed by an earlier command in this session |
| Klaviyo keys: `KLAVIYO_API_KEY`, `RDD_FORMS_API_KEY`, `SS_KLAVIYO_API_KEY`, `SS_FORMS_API_KEY`, `SC_KLAVIYO_API_KEY`, `SC_FORMS_API_KEY` | `Brands/{RDD,SS,SC}/.env` | Printed by the same earlier listing; rotate precautionarily if the transcript shows them |

Procedure: BigCommerce tokens cannot be changed in place. In each store create a new store-level API account with the same scopes (Coupon Manager: Marketing modify; if category reads are needed, Products read-only), put the new token **directly into the git-ignored `.env` yourself** (never paste it into chat), tell me only that it is done, then delete the old API accounts. Rotate Klaviyo keys in each account's settings the same way.

Exposure check (file names only): the only working-tree files containing any known secret value are the git-ignored `.env` files (confirmed not tracked); `.claude/settings.local.json`, the reports, the payload file and all other project files contain none. The session transcript under `~/.claude/projects/` still holds the pasted values; it is outside the repo, so rotation is the only remedy.

## 7. Checkout testing procedure (execute only after separate approval; internal tester; stop before payment)

**Preconditions:** credentials rotated; reviewer is not the author; promotion created disabled and verified by GET; Bruce approves a short QA window. Safeguard options (pick one): restrict the promotion to a QA customer group during testing, or keep the window short and the code unpublished (it is not in any popup or email). Disable again after testing. Note that reuse tests need a completed order, which this brief forbids; reuse (T10) needs a separate explicit approval for a controlled internal order.

Thresholds T: SS $200 (discount $20), SC $1,000 (discount $50). Use one eligible product, one ineligible product, one dual-channel eligible product per storefront (e.g. foldable aluminium ramps WCR… are SS-eligible and sold on SC).

| # | Test | Expected | Records |
|---|---|---|---|
| T0 | While **disabled**, enter the code on both storefronts | Invalid on both (inert) | screenshots |
| T1 | Eligible-only cart at T−0.01 | Rejected / no discount | message text |
| T2 | Eligible-only cart exactly T | Exactly $20 / $50 off, once | cart + checkout totals |
| T3 | Eligible cart at 2×T with several lines and quantities >1 | Same fixed amount once (per order, not per item) | totals |
| T4 | Boundary: GST-inclusive vs exclusive display, and shipping tipping a cart over T | Documents the minimum basis | decision input for Bruce |
| T5 | **Mixed cart**: eligible + ineligible lines, total ≥ T | Variant B: discount only on eligible lines; A: spread across all. Compare to legacy SSWELCOME10 behaviour | per-line discounts |
| T6 | Mixed cart where eligible items alone < T but whole cart ≥ T | Records whether the minimum counts the whole cart or eligible items | pass/fail vs policy |
| T7 | Ineligible-only cart ≥ T | Rejected | message |
| T8 | **Cross-channel:** SS code on sectorcare.com.au with a dual-channel SS-eligible product and with an SC-only product | **Rejected** | screenshots |
| T9 | **Cross-channel:** SC code on safetysector.com.au with an SC-eligible product (238 candidates) | **Rejected** | screenshots |
| T10 | One use per customer: second order, logged-in and guest with same email | Second use refused | needs approved internal order |
| T11 | Stacking: (a) cart that triggers an automatic upsell, (b) old code SSWELCOME10 / SCWELCOME10 together with the new code, (c) any enabled BF code, (d) the BF 5% automatic discount once built | Matches the decided policy (D2/D3) | totals per combination |
| T12 | Code entry variants: lower case, trailing space | Accepted/rejected consistently | |
| T13 | Same tests on desktop and mobile, guest and logged-in | Same result | |
| T14 | Regression: old codes still behave as before until their cutoff; RDDJOIN10 mixed-cart and threshold tests (if its QA is approved) | Unchanged | |
| T15 | After QA, set the promotion back to DISABLED and re-GET | Disabled | |

**Pass criteria:** every T8/T9 rejected, T2/T3 exact fixed amount, T5 matches the chosen variant, T6 and T4 documented and accepted, T11 matches policy. Any failure keeps the promotion disabled.

## 8. GO / NO-GO

| Gate | Recommendation |
|---|---|
| Create SS promotion + code, **disabled** (pilot) | **GO**, conditional on: credentials rotated, D1 and D2 decided, code-on-disabled-promotion behaviour accepted as a pilot unknown |
| Create SC promotion + code, disabled | **GO** after the SS pilot succeeds and is verified by GET against the payload |
| Enable either promotion (even for QA) | **NO-GO** until Bruce approves a QA window |
| Publish popups / change emails (Klaviyo) | **NO-GO** until QA passes and the old-code policy is set |
| Enable RDDJOIN10 | **NO-GO** (not authorised; same mixed-cart QA needed) |

Residual risk of creation: it is additive and disabled, but creation of a promotion cannot be undone under the "no delete" rule of this project; if the pilot proves unsuitable it can only be left disabled/archived unless deletion of your own new object is separately approved.

**Decisions needed:** D1 variant A vs B (recommend B). D2/D3 stacking policy with the 29 upsells, the old V2 codes and BF (decide before creation, editable later by PUT but affects QA). D4 whether SC keeps its 25 default-tree categories. D5 expiry (none set) given Playbook BF dates. D6 minimum-spend basis (GST, shipping, eligible items). D7 customer wording ("first order" is not enforceable). D8 approve the credential rotation and its timing. D9 hygiene of enabled test promotion BINGTEST-SC2 (separate decision; not touched).

**Evidence of no mutation:** shared store V2 coupons 24 and V3 promotions 31; RDD store V2 coupons 23 and V3 promotions 71 (all as before); SSJOIN20 / SCJOIN50 do not exist; reference coupons unchanged and enabled; RDDJOIN10 disabled; no Klaviyo calls made.
