# Product Eligibility Plan — BF 2026

## Official SKU File

**File:** `BF2026SKUlist.xlsx`
**Status:** PENDING OFFICIAL RELEASE

| Version | Expected Date | Purpose |
|---------|--------------|---------|
| v1 | 20 Oct 2026 | Locked for all set-up work |
| v2 | 13 Nov 2026 | Adjusted for latest stock |
| v3 | 19 Nov 2026 | Final before early access |

No approved copy exists in the repository as of 13 Oct 2026.

**DO NOT generate substitute SKU lists. DO NOT invent hero products.**

## Column Reference (Chinese → English)

| Chinese Header | English Translation | Used By |
|---------------|---------------------|---------|
| 自有站 95折 | Own site 5% off | Regine, Lorelie |
| Email 85折码 | Email 15% code | Victavios |
| Email 可主推 | Email hero OK | Victavios |
| WMP / Kogan 促销 | WMP / Kogan promotion | Marnyl |
| 可投 Google | Google OK | Lorelie |
| 保本 ROAS | Break-even ROAS | Lorelie, Danilo |
| 库存状态 | Stock status | Everyone |

### Stock Status Values

| Chinese | English | Action |
|---------|---------|--------|
| 正常 | Normal | Proceed |
| 低库存 | Low stock (≤ 3 units) | Apply low-stock rule same day |
| 无货 | Out of stock | Remove from all activity |

### Other Values

| Chinese | English | Meaning |
|---------|---------|---------|
| 待定 | TBD | Awaiting Bruce's decision |
| 缺数据 | Missing data | NOT in any promotion |
| 不适用 | Not applicable | N/A for this channel |

## Excluded Product Classes

These products are **never** in BF activity regardless of column values:
- Item Tier R1
- Class: Gift
- Class: Accessories (wheelchair accessories, scooter accessories, gifts)
- Class: Golf Supplies (except EGC001)
- All kits (Kit/Package)

## Email-Specific Rules

- **Email 85折码 = Y** → product is eligible for the 15% email promo code
- **Email 可主推 = Y** → product can be featured as hero in emails (normal stock)
- **Products under $10 inc GST** → excluded from BF emails (one pre-BF acrylic email only)

## Proposed Validation Workflow (When SKU List v1 Arrives)

1. **Import** `BF2026SKUlist.xlsx` into `Black-Friday-2026/SKU-Lists/`
2. **Parse columns** using the Chinese headers mapped above
3. **Filter for Victavios columns:** `Email 85折码 = Y` and `Email 可主推 = Y`
4. **Cross-reference** against BigCommerce product catalog:
   - Verify each SKU exists and is active
   - Verify product is visible (not hidden/unpublished)
   - Check `inventory_level` per product (not just category presence)
   - Verify product images are live (HTTP 200)
   - Verify product page URLs return HTTP 200
5. **Group by brand/site** to ensure brand isolation
6. **Flag products** with stock status = 低库存 or 无货
7. **Flag products** under $10 inc GST
8. **Generate hero candidates** from `Email 可主推 = Y` products
9. **Output** a validated product list per brand for email campaign use

## BigCommerce Verification Points

| Brand | Store Hash | Site |
|-------|-----------|------|
| RDD | `ugqmr0qfvf` | retaildisplaydirect.com.au |
| SS | `498h0egvgn` | safetysector.com.au |
| SC | `498h0egvgn` | sectorcare.com.au |

SS and SC share one BigCommerce store — filter by `featuredCategoryIds` and `storeDomain`.
