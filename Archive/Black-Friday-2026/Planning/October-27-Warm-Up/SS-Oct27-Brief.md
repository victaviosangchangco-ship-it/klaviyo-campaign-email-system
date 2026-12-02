# SS October 27 Warm-Up Campaign Brief

**Prepared:** 2026-10-19
**Source:** BF 2026 Playbook v2.1, BF Email Calendar, Step 20 Implementation Report
**Status:** PREPARATION — awaiting Bruce's final product selections

---

## Campaign Identity

| Field | Value |
|-------|-------|
| Campaign ID | `SS-2026-39` |
| Brand | Safety Sector (SS) |
| Send date | **27 October 2026** |
| Cadence | Weekly |
| Theme | Workplace Safety Refresh |
| Campaign name | Halloween Workplace Safety Refresh |
| BF warm-up role | Weekly carrier with footer-only BF teaser |

**Calendar note:** SS has NO calendar JSON entry for W44. The campaign ID `SS-2026-39` comes from the Step 20 warmup implementation. A formal calendar row should be created or confirmed.

## Playbook v2.1 Requirements (Oct 27)

- Normal weekly cadence + **footer teaser only**
- No BF promotional hero, early-access code, or discounted price claims
- Professional B2B tone, no hard-sell sale language
- Never a single category from BF week onwards — but Oct 27 warm-up is pre-BF week, so storewide/multi-category is appropriate, not mandatory

## Audience

| Field | Value |
|-------|-------|
| Audience type | Segment |
| Segment | 60D Active Customers (per Lark/Step 20) |
| Suppression | None required for warm-up period |

**Note:** SS Klaviyo audit not complete — verify segment exists and is correctly defined.

## Subject Line & Preview Text

| Field | Value | Source |
|-------|-------|--------|
| Subject line | This October, Refresh Your Workplace Safety Setup | Generated (no calendar entry exists) |
| Preview text | Halloween workplace safety essentials — 16 products across safety, traffic and facilities | Step 20 draft |

**Alternative subjects (for Bruce):**
- Workplace Safety Refresh: Bollards, Mirrors, Speed Humps and More
- Keep Your Site Safe This Spring — Shop Safety Essentials

## Headline & Copy

### Hero Headline
**Workplace Safety Refresh**

### Introduction Copy
This October, give your workplace safety setup a refresh. From bollards and speed humps to cable protectors and convex mirrors, we have the essentials to keep your site compliant and protected.

### CTA
**Shop All Safety Products** → `https://safetysector.com.au/`

### Tone
Professional, dependable, no-nonsense. Factual and credibility-led. Lead with the customer's context (workplace safety needs) before the commercial ask.

## BF Teaser Section

**Location:** Inside black footer, above Unsubscribe link
**Copy:** "Black Friday is coming this November. Subscribers receive advance updates."
**Style:** 14px, #6f6f6f, centred (understated)
**Reference:** See `Black-Friday-2026/Reference Design/Three-Brand October Campaign Newsletters BF Teaser.png` (centre column)

**Visual reference copy (alternative):** "BLACK FRIDAY UPDATES ARE COMING THIS NOVEMBER. Keep an eye on your inbox for new products, special offers and more."

## Products (16 Verified — BigCommerce 2026-10-15)

Storewide selection across 13 categories:

| # | Product | Price | Stock | Category |
|---|---------|-------|-------|----------|
| 1 | Surface Mounted Safety Bollard 900mm | $61.69 | 156 | Bollards |
| 2 | Safety Convex Mirror 450mm | $52.49 | 48 | Convex Mirrors |
| 3 | Expandable Barrier 3 Metre | $124.02 | 95 | Expandable Barriers |
| 4 | Retractable Belt Barrier Post Black/Red | $32.90 | 119 | Retractable Posts |
| 5 | A Frame Sign Sandwich Board 900x600 | $91.20 | 46 | Safety Signs |
| 6 | Cable Protector 2 Channel | $42.34 | 39 | Cable Protectors |
| 7 | Rubber Wheel Stop 1650mm | $45.00 | 96 | Wheel Stops |
| 8 | Lockable Notice Board 4xA4 | $174.42 | 28 | Notice Boards |
| 9 | Rubber Speed Hump 250mm Module | $11.75 | 380 | Speed Humps |
| 10 | Anti Slip Stair Nosing 10mm | $28.35 | 56 | Anti-Slip |
| 11 | Key Safe Lock Box Wall Mounted | $12.21 | 67 | Key Storage |
| 12 | Bike Rack Galvanized Circular | $132.00 | **1** | Bike Racks |
| 13 | Indoor Convex Mirror 450mm | $58.81 | 27 | Convex Mirrors |
| 14 | Wall Cigarette Bins | $95.92 | 8 | Waste Management |
| 15 | Cable Protector Drop-Over | $15.82 | 150 | Cable Protectors |
| 16 | Skateboard Deterrent | $5.09 | 238 | Deterrents |

### Stock Flags

| Product | Stock | Risk | Recommendation |
|---------|-------|------|---------------|
| Bike Rack Galvanized Circular | 1 | **HIGH** | Swap for better-stocked alternative (e.g. rubber ramp, kerb ramp) |
| Wall Cigarette Bins | 8 | Medium | Monitor — borderline per v2.1 stock rules |
| Skateboard Deterrent | 238 | OK but $5.09 is under $10 | v2.1: "Products under $10 inc GST are not in BF emails" — but this is a weekly send, not a BF email. Keep unless Bruce says otherwise. |

### BF SKU List Cross-Reference

From the BF2026 SKU list (Oct 19 stock), SS has **104 products with Email Feature OK = Y**. The Oct 27 weekly products are selected by theme (Workplace Safety Refresh), not by BF eligibility. However, any product featured in this warm-up that is also in the BF SKU list should be noted for continuity planning.

**Note:** Bruce's final product selections for the Oct 27 SS send are pending. The 16 products above are candidates from Step 20. Bruce may substitute or reorder based on commercial priorities.

## Existing Draft Status

| File | Status |
|------|--------|
| `Brands/SS/Campaigns/Weekly/Draft/SS-2026-W44-warmup-draft-v1.html` | Placeholder — title says "Protect Your Site: Shop Safety Bollards" (recycled from SS-2026-32) |
| Step 20 draft (`SS-2026-39-draft-v1.html`) | Referenced in report but may be under a different path |

**Action:** Verify which SS draft file is the correct warmup implementation with 16 products and BF footer teaser.

## Blockers

| # | Blocker | Severity | Resolution |
|---|---------|----------|------------|
| 1 | **No calendar JSON entry** for SS W44 | Medium | Create calendar row or confirm SS-2026-39 is the official ID |
| 2 | **Bruce's final product selections** pending | Medium | 16 candidates provided; Bruce to confirm/swap |
| 3 | **Bike Rack stock = 1** | High | Swap for alternative before send |
| 4 | **SS .env key** needs replacement (new key ending `...cd8f`) | Medium | Manual action by Victavios |
| 5 | **SS product image URLs** need re-verification | Medium | Re-verify all 16 from BigCommerce API |
| 6 | **Stock re-verification needed** — prices/stock from 2026-10-15 | Medium | Re-verify day before send per v2.1 |
| 7 | **SS Klaviyo audit** not complete — segment existence unverified | Medium | Connect MCP to SS account or verify manually |

## Approvals Needed from Bruce

1. Confirm or swap the 16 product selections (especially Bike Rack)
2. Confirm campaign ID (SS-2026-39) and send date (Oct 27)
3. Confirm audience: 60D Active Customers?
4. Approve subject line
5. Review BF footer teaser copy

---

_Brief prepared from verified data only. No products, prices, or URLs invented._
