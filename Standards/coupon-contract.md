# Coupon / Promo Runtime Contract (Conditional)

Load ONLY when a campaign includes a promotion, coupon, or discount offer.
Normal Weekly / Category / Educational campaigns do NOT use coupons by default.
Component: `Components/coupon.html`.

---

## When to load this contract

- Content Calendar explicitly defines a promotion/coupon
- Campaign Brief explicitly requires one
- Management explicitly approves/requests it (e.g. Black Friday, EOFY)

## Rules

1. **Never invent a coupon code.** If the real code has not been provided, use a clearly-marked
   placeholder for the code while writing appropriate promo copy.
2. **Coupon codes must be verified** created and active in the relevant commerce platform (BigCommerce)
   before send.
3. **Promo title/heading is campaign-specific.** Never reuse a previous campaign's promo title.
   Generate a unique title aligned with the current campaign theme.
4. **SC-specific:** Standard SC coupon = "$20 off orders over $200" (fixed-dollar). No percentage
   discounts for SC unless a special arrangement explicitly requires it.
5. **Promo section is part of the campaign story**, not a generic discount block. Title, heading,
   CTA, and supporting copy match the campaign theme.

## Absent coupon

When no promotion exists for a campaign:
- Do NOT render `Components/coupon.html`
- Do NOT leave empty promo containers or unresolved `[[COUPON_*]]` tokens
- Remove the complete coupon HTML block cleanly

---

## FRG-COUPON-UI-001 — BigCommerce Coupon Creation Standard

Permanent standard for all FRG BigCommerce coupon creation (RDD, SS, SC). Established 2026-11-02.

### Preferred Admin destination

**BigCommerce Admin > Marketing > Coupon codes** is the default preferred location for managing
new coupons. This page shows only V2 Coupons API records.

### API selection decision

1. Prefer the **V2 Coupons API** when all business requirements can be represented safely AND
   the resulting coupon will be visible in Marketing > Coupon codes.
2. Use the **V3 Promotions API** when the business requirement demands channel isolation,
   non-stacking enforcement, or capabilities V2 cannot represent.
3. **Never create a V2 coupon merely for UI visibility** when doing so would sacrifice storefront
   isolation, discount accuracy, or customer safety.

### Brand-specific routing

| Brand | Store | Channel isolation needed? | Default API |
|-------|-------|--------------------------|-------------|
| **RDD** | `ugqmr0qfvf` (single-brand) | No — sole storefront | V2 Coupons (visible in Coupon codes) |
| **SS** | `498h0egvgn` (shared with SC) | **Yes** — channel 1 | V3 Promotions (channel-scoped) |
| **SC** | `498h0egvgn` (shared with SS) | **Yes** — channel 1786273 | V3 Promotions (channel-scoped) |

**V2 Coupons API has no `channel_id` field.** V2 coupons on the shared SS/SC store apply to
ALL storefronts. Creating an SS V2 coupon would be redeemable on SectorCare and vice versa.
This is a safety violation — never do it.

### Where to manage V3 coupon promotions

V3 coupon promotions appear in **Marketing > Promotions** (Coupon Promotions tab), NOT in the
legacy Marketing > Coupon codes page. BigCommerce creates V2 shadow records (type `promotion`,
$0 amount) as stubs — these are references only and do not carry the real discount configuration.

When a coupon is created via V3, the report MUST state the exact Admin navigation path:
`Marketing > Promotions > [Coupon Promotions tab] > [Promotion Name]`.

### Exception procedure

When the preferred V2 Coupons API cannot safely represent a requirement:
1. Document why V3 is required (e.g. channel isolation for shared store).
2. Identify the V3 Admin navigation path where the coupon will be managed.
3. Note the UI limitation in the creation report.
4. Request approval if any material trade-off is unresolved.

### Mandatory preflight (every new coupon)

Before any write operation, verify:
- Correct BigCommerce store hash
- Correct brand
- Correct storefront/channel
- Approved coupon code
- Approved discount type and amount
- Approved minimum spend
- Exact category IDs
- Customer usage restrictions (max uses per customer)
- Stacking restrictions
- Expiration settings
- Correct enabled/disabled state (disabled-first preferred)
- Appropriate API route (V2 vs V3)
- Expected Admin UI location
- Existing code collisions (search V2 coupons AND V3 promotion codes)

### Mandatory post-creation read-back

After creation:
1. GET the created coupon/promotion independently.
2. Verify saved configuration matches approved requirements.
3. Verify correct enabled/disabled status.
4. Confirm expected Admin UI location (supported evidence, not assumption).
5. Report coupon ID, promotion ID (if V3), and exact Admin navigation.
6. Never report visibility in Marketing > Coupon codes unless genuinely confirmed.

### Credential requirements

- Credentials in git-ignored `.env` only — never in source, logs, or output.
- RDD store: `RDD_COUPON_MGR_V2_ACCESS_TOKEN` in `Brands/RDD/.env`.
- SS/SC shared store: `SSSC_COUPON_MGR_V2_ACCESS_TOKEN` in `Brands/_shared/.env`.
- Use only the credential for the task's target store. No silent fallback.
- Report only: `PRESENT / MISSING / INVALID`, `PASS / FAIL`, `VERIFIED / UNVERIFIED`.

### Reporting template

Every coupon creation report must include:

| Brand | Code | API | Coupon/Promo ID | Admin location | Status | Channel |
|-------|------|-----|-----------------|----------------|--------|---------|

If Admin location is not Marketing > Coupon codes, explain why and whether the exception was
approved.

### Current FRG Welcome Coupons (reference, 2026-11-02)

| Brand | Code | API | IDs | Discount | Min spend | Status | Admin location |
|-------|------|-----|-----|----------|-----------|--------|----------------|
| RDD | RDDJOIN10 | V2 Coupons | Coupon 87 | $10 fixed | $150 | DISABLED | Marketing > Coupon codes |
| SS | SSJOIN20 | V3 Promotions | Promo 36, Code 64 | $20 fixed | $200 | DISABLED | Marketing > Promotions |
| SC | SCJOIN50 | V3 Promotions | Promo 37, Code 65 | $50 fixed | $1,000 | DISABLED | Marketing > Promotions |
| RDD | RDDWELCOME10 | V2 Coupons | Coupon 86 | 10% | None | ENABLED | Marketing > Coupon codes |
| SS | SSWELCOME10 | V2 Coupons | Coupon 62 | 10% | None | ENABLED | Marketing > Coupon codes |
| SC | SCWELCOME10 | V2 Coupons | Coupon 63 | 10% | None | ENABLED | Marketing > Coupon codes |
