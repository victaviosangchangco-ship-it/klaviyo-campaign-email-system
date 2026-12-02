# FRG BigCommerce Coupon Visibility, Standards & Credential Cleanup Report

**Date:** 2026-11-02
**Scope:** RDD, SS, SC — read-only investigation, documentation, credential cleanup
**Status:** COMPLETE

---

## A. Current Coupons — Verified via API

### New Welcome Coupons (fixed-dollar)

| Brand | Code | API | Record IDs | Discount | Min spend | Categories | Stackable | Expiry | Status | Admin location |
|-------|------|-----|------------|----------|-----------|------------|-----------|--------|--------|----------------|
| RDD | RDDJOIN10 | V2 Coupons | Coupon 87 | $10 AUD fixed | $150 AUD | 135 | N/A (V2) | None | DISABLED | Marketing > Coupon codes |
| SS | SSJOIN20 | V3 Promotions | Promo 36, Code 64 | $20 AUD fixed | $200 AUD | 34 | No | None | DISABLED | Marketing > Promotions |
| SC | SCJOIN50 | V3 Promotions | Promo 37, Code 65 | $50 AUD fixed | $1,000 AUD | 67 | No | None | DISABLED | Marketing > Promotions |

**Channel targeting (API-verified):**
- SSJOIN20: Channel 1 (Safety Sector storefront)
- SCJOIN50: Channel 1786273 (SectorCare storefront)
- RDDJOIN10: Store-wide (single-brand store, no channel scoping needed)

**Usage restrictions (API-verified):**
- RDDJOIN10: max 1 use per customer, unlimited total
- SSJOIN20: max 1 use per customer, unlimited total, apply_once=true
- SCJOIN50: max 1 use per customer, unlimited total, apply_once=true

All three coupons: 0 current uses.

### Existing 10% Welcome Coupons (untouched)

| Brand | Code | API | Coupon ID | Discount | Status |
|-------|------|-----|-----------|----------|--------|
| RDD | RDDWELCOME10 | V2 | 86 | 10% | ENABLED |
| SS | SSWELCOME10 | V2 | 62 | 10% | ENABLED |
| SC | SCWELCOME10 | V2 | 63 | 10% | ENABLED |

These were NOT modified. They remain exactly as found.

---

## B. Root Cause — Why SS/SC Coupons Are Missing from Coupon Codes Page

### Confirmed root cause

SSJOIN20 and SCJOIN50 were created via the **V3 Promotions API** because they require
**channel isolation** on the shared SS/SC BigCommerce store (hash `498h0egvgn`).

The BigCommerce Admin has **two separate coupon management interfaces:**

1. **Marketing > Coupon codes** — shows only records created via the V2 Coupons API.
2. **Marketing > Promotions** — shows V3 Promotion records, with separate tabs for
   Automatic Promotions and Coupon Promotions.

These are **distinct systems in the Admin UI with no bridge between them.** V3 coupon
promotions never appear on the legacy Coupon codes page, and no officially supported
configuration can change this behavior.

### V2 shadow records exist but are stubs

BigCommerce automatically creates V2 shadow entries when V3 coupon codes are made:
- V2 ID 64 = SSJOIN20, type `promotion`, amount $0
- V2 ID 65 = SCJOIN50, type `promotion`, amount $0

These shadow records are reference stubs only — they carry no real discount configuration.
They may or may not render on the legacy Coupon codes page, but even if visible, they show
$0 with type "promotion" and cannot be edited meaningfully there.

### Why V2 was not safe for SS/SC

The **V2 Coupons API has no `channel_id` or `channel_ids` field.** Any V2 coupon created on
the shared store applies to ALL storefronts — both Safety Sector and SectorCare.

Creating SSJOIN20 as a V2 coupon would mean SectorCare customers could redeem a Safety Sector
discount, and vice versa. This violates the channel isolation requirement that Bruce confirmed.

RDDJOIN10 was safely created as V2 because the RDD store (`ugqmr0qfvf`) has only one storefront.

---

## C. Best Supported Management Solution

### Recommended: Option A — Existing BigCommerce Admin

The existing SS/SC V3 coupon promotions CAN be viewed and managed through the current
BigCommerce Admin interface at:

**Marketing > Promotions > Coupon Promotions tab**

Exact navigation:
1. Log into BigCommerce Admin for the shared SS/SC store.
2. Navigate to **Marketing > Promotions**.
3. Select the **Coupon** promotions tab (or filter by redemption type = Coupon).
4. Use the status filter to show **Disabled** promotions if they're not visible by default.
5. SSJOIN20 = "SS - New Subscriber $20 Off $200" (Promotion ID 36).
6. SCJOIN50 = "SC - New Subscriber $50 Off $1000" (Promotion ID 37).

From each promotion's detail page, you can:
- View the attached coupon code
- See the discount amount, minimum spend, and category restrictions
- See channel targeting
- See stacking rules
- Enable/disable the promotion
- View usage statistics

### Not recommended: Migration to V2

Migrating SSJOIN20/SCJOIN50 to V2 would break channel isolation. **DO NOT migrate.**

### Future consideration

For future coupons that don't require channel isolation (e.g. hypothetical store-wide codes),
V2 Coupons API is preferred to keep them in Marketing > Coupon codes. The permanent standard
FRG-COUPON-UI-001 documents this decision process.

---

## D. Permanent Standards Update

### Files updated

| File | Change |
|------|--------|
| `Standards/coupon-contract.md` | Added FRG-COUPON-UI-001: BigCommerce Coupon Creation Standard — API selection decision, brand routing table, preflight checklist, post-creation read-back, credential requirements, reporting template, current coupon reference table |
| `CLAUDE.md` §6 item 13 | Added global safety rule requiring FRG-COUPON-UI-001 preflight before any BigCommerce coupon write; V2 on shared SS/SC store prohibited |
| `CLAUDE.md` §16 Standards Directory | Updated coupon-contract.md entry to reference FRG-COUPON-UI-001 |

### Where the authoritative standard lives

**`Standards/coupon-contract.md`** is the single authoritative document for both:
- Email coupon rendering rules (existing)
- BigCommerce coupon creation standard FRG-COUPON-UI-001 (new)

CLAUDE.md provides a concise directive (§6 item 13) pointing to the standard. The full
decision process, preflight checklist, and brand routing live in the coupon contract.

### How future automation follows this standard

1. Any coupon creation task loads `Standards/coupon-contract.md` per CLAUDE.md §4 / §16.
2. The FRG-COUPON-UI-001 preflight is executed before any write.
3. The API route decision follows the brand routing table (RDD → V2, SS/SC → V3).
4. Post-creation read-back verifies configuration and reports Admin location.
5. CLAUDE.md §6 item 13 prevents any agent from creating a V2 coupon on the shared store.

### Unresolved limitation

V3 coupon promotions cannot appear in Marketing > Coupon codes. This is a BigCommerce platform
limitation, not a configuration gap. The workaround is documented: use Marketing > Promotions.
The standard requires every report to state the exact management path when it differs from the
preferred Coupon codes page.

---

## E. Credential Verification & Cleanup

### Replacement credential verification

| Store | Env file | Variable | Config | Auth | Store identity |
|-------|----------|----------|--------|------|----------------|
| RDD (`ugqmr0qfvf`) | `Brands/RDD/.env` | `RDD_COUPON_MGR_V2_ACCESS_TOKEN` | PRESENT | PASS | VERIFIED |
| SS/SC (`498h0egvgn`) | `Brands/_shared/.env` | `SSSC_COUPON_MGR_V2_ACCESS_TOKEN` | PRESENT | PASS | VERIFIED |

### Obsolete credential cleanup

| Env file | Obsolete variable | Action | Result |
|----------|-------------------|--------|--------|
| `Brands/RDD/.env` | `COUPON_MGR_ACCESS_TOKEN` | Removed | COMPLETE |
| `Brands/_shared/.env` | `COUPON_MGR_ACCESS_TOKEN` | Removed | COMPLETE |

Post-cleanup verification: both replacement credentials authenticated successfully after
removal of obsolete entries. RDDJOIN10 (V2 Coupon 87) independently confirmed still present.

No values were printed, logged, or exposed during cleanup.

---

## F. Production Safety Confirmation

- [x] RDDJOIN10 remains **DISABLED** (V2 Coupon 87, RDD store)
- [x] SSJOIN20 remains **DISABLED** (V3 Promotion 36, shared store, channel 1)
- [x] SCJOIN50 remains **DISABLED** (V3 Promotion 37, shared store, channel 1786273)
- [x] RDDWELCOME10, SSWELCOME10, SCWELCOME10 — **untouched** (all ENABLED, all 10%)
- [x] Automatic promotions — **unchanged** (33 V3 promotions on shared store, 50+ on RDD)
- [x] No Klaviyo changes made
- [x] No completed orders placed
- [x] No coupons created, deleted, recreated, or migrated
- [x] No API accounts created, rotated, or revoked
- [x] No credentials exposed in output, logs, or commits
- [x] All operations were read-only (except authorized credential cleanup)

---

## G. Next Action — GO / NO-GO

### GO: Existing coupons are accessible in BigCommerce Admin

The SS/SC coupons (SSJOIN20, SCJOIN50) are fully viewable and manageable at:

**Marketing > Promotions > Coupon Promotions tab**

No migration, recreation, or code change is required for management access.

### Remaining actions (human approval required)

1. **Verify Admin UI navigation** — Log into the shared SS/SC BigCommerce Admin and confirm
   that Promotions 36 and 37 appear as described above. This is a visual confirmation step
   that cannot be performed via API.

2. **Checkout QA before activation** — When you're ready to enable any of the three new
   Welcome coupons, perform a checkout test on each brand's storefront to verify:
   - Correct discount applied
   - Correct minimum spend enforced
   - Channel isolation working (SS code rejected on SC storefront and vice versa)
   - Non-stacking enforced (SS/SC codes don't combine with other promotions)

3. **Old 10% coupon deactivation** — The old RDDWELCOME10, SSWELCOME10, SCWELCOME10 remain
   ENABLED. When the new coupons are activated, confirm whether the old ones should be disabled
   to prevent stacking or customer confusion.

### No unapproved coupon migration will be performed.

---

_Report generated 2026-11-02. All API results are point-in-time verification._
