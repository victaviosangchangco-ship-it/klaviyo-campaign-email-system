# BF 2026 — Internal Audit: Promo 35, Checkout Validation, Stacking Conflicts

**Date:** 23 November 2026 (evening AEDT) · **Audience:** Bruce / internal only. **Not for Maria, not for external sharing.**
**Method:** read-only BigCommerce API (GET only, coupon-manager tokens, loaded inside scripts, never printed) plus guest storefront carts (no order, no payment, no credentials). Nothing was modified.
**Labels:** VERIFIED = observed directly today · UNVERIFIED = could not be confirmed · PENDING APPROVAL = needs a decision by Bruce.

---

## 1. Promo 35 — CRITICAL (flagged for Bruce's attention; no action taken)

Store `498h0egvgn` (shared SS/SC). Looked up by ID via the read-only API on 23 Nov 2026.

| Field | Value | Status |
|---|---|---|
| Exists | Yes, promotion ID 35 (HTTP 200; also present in the full promotion list of 43) | VERIFIED |
| Name / display name | "Bing Ads test purchase – SectorCare" / "Test order" | VERIFIED |
| Status | **ENABLED** | VERIFIED |
| Trigger | **COUPON** (single code; customer must enter it). Not automatic | VERIFIED |
| Start / end | Starts 21 Oct 2026 00:00 AEDT (2026-10-20T13:00Z). **No end date** | VERIFIED |
| Discount | **100% off** (`percentage_amount: 100`), strategy LEAST_EXPENSIVE, `apply_once: true`, minimum quantity 1 | VERIFIED |
| Items covered | **Only product ID 774** (condition and discount both target product 774). | VERIFIED |
| Product 774 | "SectorCare Aero Portable Wheelchair", SKU WCSP3, visible and available (from the project's local product-ID map, `Coupon-QA/bf2026-sku-product-ids.json`; live catalog read is blocked by token scope) | VERIFIED (local record) |
| Second rule | **Free shipping, all zones** (`free_shipping: true`, `zone_ids: "*"`) when product 774 is in the cart | VERIFIED |
| Channels | `[]` (empty list = not restricted to one channel, per BigCommerce convention) | VERIFIED value; interpretation per API convention |
| Customer eligibility | All customers (no group, segment or order-count restriction) | VERIFIED |
| Usage limits | Promotion `max_uses: null`; the single code has `max_uses: 0` and `max_uses_per_customer: 0` (BigCommerce treats 0/null as unlimited). Current uses: **0** | VERIFIED |
| Stacking | `can_be_used_with_other_promotions: true` | VERIFIED |
| Code | 1 code, ID 61, 12 characters, created 21 Oct 2026 08:15 UTC. **The code value is deliberately not recorded in this report** | VERIFIED |
| Created via | `created_from: react_ui` (the Admin control panel UI) | VERIFIED |
| Creation / last-modified timestamps | **Not exposed by the API.** The only timestamp is the code's `created` above | UNVERIFIED |

### Does the 100% apply broadly?
**No.** It is narrowly scoped: one product (774) and, as configured, applied once per cart, plus free shipping on that cart. It is not a sitewide or category discount. I did **not** test redeeming it (that would mean using a live 100% code), so the exact quantity discounted per cart is UNVERIFIED.

### Can it affect live customer checkouts?
**Potentially yes, if anyone has the code.** It is enabled, started on 21 Oct, has no end date and no usage or per-customer limit, applies to all customers, and (channels empty) is not restricted to the SS or SC storefront. Product 774 is a real, purchasable SectorCare product that is also on the SC BF coupon's eligible list. Mitigating facts: it needs the code, it covers one product, and it has **0 uses**. Whether the code has been disclosed, and whether product 774 is purchasable on the SS channel, are UNVERIFIED.

### Origin evidence (what is and is not known)
- **Not created by this project's API automation (consistent with, not proof of):** every coupon promotion this project created via the API shows `created_from: api` (IDs 36, 37, 43 and 45 checked). Promo 35 shows `react_ui`, meaning it was made in the Admin interface.
- **Local records (CORRECTED 23 Nov 2026):** promotion 35 **is** recorded in earlier project reports dated 2 Nov 2026: `BF2026-SS-SC-V3-Promotions-Validation-Nov02.md`, `BF2026-Coupon-Manager-Implementation-Report-Nov02.md` and `BF2026-Welcome-Coupon-Final-Report-Nov02.md` (plus an older third-party-tool export in `.codex-tmp/frg-promotional-audit/promotions.json`). Those reports describe it as an enabled, channel-unrestricted coupon promotion, **quote its code value**, and list "hygiene of the enabled test promotion" as an open decision (D9) for Bruce. So it has been known and unresolved for about three weeks, and its code value sits in local files (deliberately not repeated here). My first version of this report said no local file mentioned it. That was wrong: my search pattern missed the "id 35" wording.
- **Naming context:** "Bing Ads test purchase" suggests an advertising test. Playbook v2.1 says the BF plan has "no Google Ads, Meta ads or Bing". Neither fact shows who created it, when it was last edited, or whether the test is finished.
- **Creator: UNKNOWN.** BigCommerce's public API provides no audit log, so no author can be named.

### What an authorized store admin must inspect (not done by me)
1. Admin > Marketing > Promotions > Coupon promotions: open "Bing Ads test purchase – SectorCare". Confirm the owner, intent, the code value, and whether the test is complete.
2. Check the Admin activity / store log for who created or last changed it (availability depends on plan: UNVERIFIED).
3. Ask whoever runs Bing Ads / conversion tracking whether the test purchase finished and whether the code was shared anywhere.
4. Check the order history for any use of the promotion (the API shows 0 uses at this moment).

### Recommendation (after the CRITICAL flag; for Bruce to decide, not actioned)
If the test is finished, the owner should end-date or disable the promotion in the Admin. I have **not** disabled, edited or deleted it, and will not without explicit instruction.

---

## 2. Main BF coupons — VERIFIED (API read-back 17:36 AEDT, then guest checkout tests)

| Brand | Code | Store / channel | ID | Status | Rule | Window (AEDT) | Uses |
|---|---|---|---|---|---|---|---|
| RDD | RDDBF26 | `ugqmr0qfvf` | V2 coupon 92 | ENABLED | 15%, 1 per customer | 23 Nov 00:00 → 1 Dec 23:59:59 | 0/100 |
| SS | SSBF26 | `498h0egvgn`, channel 1 | V3 promo 45, code 71 | ENABLED | 15%, non-stackable, 1 per customer | 23 Nov 00:00 → 1 Dec 23:59:59 | 0/100 |
| SC | SCBF26 | `498h0egvgn`, channel 1786273 | V3 promo 46, code 72 | ENABLED | 15%, non-stackable, 1 per customer | 23 Nov 00:00 → 1 Dec 23:59:59 | 0/100 |

Early Access codes: **RDDEARLY26 / SSEARLY26 / SCEARLY26 are all DISABLED** (VERIFIED by read-back, and every attempt to apply them at checkout was rejected). A before/after diff shows only the status field changed on the three main codes.

### Checkout validation (non-transactional guest carts) — VERIFIED for all three brands

| Test | RDD | SS | SC |
|---|---|---|---|
| BF code on an eligible product | applied, -$23.09 on $153.91 = 15.00% | applied, -$21.16 on $141.08 = 15.00% | applied, -$10.13 on $67.50 = 15.01% |
| Early Access code | rejected ("Invalid coupon"), also rejected after the BF code | rejected, same | rejected, same |
| Other brand's code on this storefront | n/a (separate store) | SCBF26 rejected | SSBF26 rejected |
| BF code on a cart above the automatic-promo threshold | **applied and STACKED** (see 3a) | **REJECTED** (see 3b) | **REJECTED** (see 3b) |

Not tested: the 100-redemption cap, the one-per-customer rule, the email-only audience (any shopper holding the code can use it), and any upsell-promotion interaction. Cleanup: all test carts that could be deleted were deleted (HTTP 204).

---

## 3. Stacking and eligibility risks (VERIFIED behavior, PENDING APPROVAL on what to do)

**3a. RDD: BF code stacks with an automatic $10-off-$200.** RDD promo 100 "Black Friday Website promotions" (automatic, stackable) applied $10 off a $307.82 cart; RDDBF26 then took a further $44.67 (15% of the reduced amount), a total of $253.15, about 17.8% off in total. Playbook v2.1 describes the code as "15% off in total (does not stack with or repeat any other offer)". The V2 coupon has no stacking control.

**3b. SS/SC: BF code is rejected on carts of $500 or more.** Shared-store promo 47 "Black Friday Promotions" (automatic, all channels, $30 off $500+) applies at $500 and the non-stackable BF coupons are then refused. Isolated with identical product, quantity only: SC qty 7 ($472.50) code works (-$70.88); SC qty 8 ($540) rejected; SS qty 3 ($423.24) works; SS qty 4 ($564.32) rejected. **The highest-value carts cannot use the BF code.** (The cause is inferred from the controlled test; the Admin was not inspected.)

**3c. These automatic promotions contradict Playbook v2.1**, which says "No automatic site discount". Both are enabled and applying:
- Promo 47 (SS/SC): $30 off $500+; 23 Nov 10:00 → 1 Dec 23:59 AEDT; stackable; 1 use; Admin-UI created; advertised on the public SC page `/deals/` ("Black Friday bonus: Spend $500, save $30, applied automatically at checkout").
- Promo 100 (RDD): $10 off $200+; 23 Nov 11:00 → **2 Dec 01:00 AEDT** (about an hour past the playbook hard stop); stackable; 10 uses.

**3d. Other automatic promotions live on the stores:** ~30 SC "Upsell –" rules (20% off one accessory when a given wheelchair/scooter is in the cart, since 12 Oct, a handful of uses); "EWCP1 Testing" (promo 3, similar 20% rule, still enabled); 20% off A4 Sign Frame with Barrier Posts (promos 38/39 shared store; 98/99 RDD); RDD desk bundle promo 97 (free gift items with 18 listed desks, 16 Oct → 1 Dec 23:59 AEDT, 15 uses). Whether the 20% upsells also cause BF-code rejection is UNTESTED (likely the same mechanism).

**3e. No automatic 5% site discount exists** (no enabled promotion on either store uses 5%). It appeared only in playbook v1.0 and was dropped in v2.1; the repository's `Black-Friday-2026/CLAUDE.md` and repo playbook file are stale on this point.

---

## 4. Source and missing-reference findings

- **Playbook v2.1: FOUND** at `C:\Users\Win11\Downloads\Black Friday 2026 Playbook.pdf` (7 pages, "Oct 7, 2026 · @Bruce"). The first review wrongly reported it missing. The repo copy `Black-Friday-2026/Playbook/Black Friday 2026 Playbook.md` is v1.0 and superseded.
- **SKU lists: only `Black-Friday-2026/SKU-Lists/BF2026SKUlist (2).xlsx` found** (file properties: created 19 Oct 2026; sheets "Notes" and "SKU List"; ~330 SKUs). The **v2 (13 Nov) and v3 (19 Nov) lists were NOT found.** `.scratch/bf2026-skulist-v2-full.json` is dated 19 Oct and is not confirmed to be v2. **Affected claim (UNVERIFIED):** that the live coupon product lists (RDD 137 product IDs, SS 88, SC 52) match the latest approved SKU list.
- **Scheduler:** `activate-bf` was never wired to any scheduler (manual command-line tool; no OS task found). `deactivate-bf` is also manual. The codes end by their own end date (1 Dec 23:59:59 AEDT); Regine's checklist has a manual "12/2 09:00 confirm all six codes have expired".

## 5. Housekeeping notes
- About 12 empty anonymous guest carts (no customer, no email, no items paid for) were left on the live storefronts by early iterations of the checkout test before cookie handling was fixed; they cannot be deleted from outside the creating session and will expire on their own. They contain one eligible product each and trigger no flows.
- The first Promo 35 attempt was blocked by the credential guard because my inline command text referenced an env file. I did not retry that method; the investigation used the same file-based, load-inside-the-script pattern used for every other read-only script in this session.
- No coupon, promotion, Klaviyo object, or live setting was modified in this audit.
