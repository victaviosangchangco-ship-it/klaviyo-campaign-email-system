# FRG Nov 10 2026 Campaign Readiness Report

**Generated:** 2026-11-07  
**Status:** DRAFT — NOT APPROVED TO SEND  
**Total Products:** 67 across 3 brands

---

## Templates Delivered

| Brand | Template | Products | Sections | HTML Size | Klaviyo Template ID |
|-------|----------|----------|----------|-----------|---------------------|
| **RDD** | `RDD-2026-W46-draft-v1.html` | 22 | BF Preview (10) + Weekly Picks (10) + New Arrivals ErgoDC (2) | 93,842 B | `RCZxcL` |
| **SS** | `SS-2026-W46-draft-v1.html` | 20 | BF Preview (10) + Weekly Picks (10) | 65,724 B | `SNqn6C` (needs re-upload — see note) |
| **SC** | `SC-Nov10-New-Arrivals-draft-v1.html` | 25 | New Product Launch (25) | 101,588 B | `YbG2C5` |

## Hero Banners (ImageKit CDN)

| Brand | Hero URL | HTTP Status |
|-------|----------|-------------|
| RDD | `https://ik.imagekit.io/5jjsemhse/rdd/hero-banners/RDD-BF2026-W46-Queue-Management-Hero.png` | 200 |
| SS | `https://ik.imagekit.io/5jjsemhse/ss/hero-banners/SS-BF2026-W46-Kerb-Ramp-Hero.png` | 200 |
| SC | `https://ik.imagekit.io/5jjsemhse/sc/hero-banners/SC-Nov10-New-Arrivals-Comfort-Support.png` | 200 |

## BF Timing Compliance (Nov 10 = Pre-BF, NOT active sale)

- Forbidden terms scanned: `15% off`, `discount code`, `promo code`, `coupon code`, `use code`, `BFRD`, `BFSS`, `BFSC`
- **RDD:** 0 matches (CLEAN)
- **SS:** 0 matches (CLEAN)
- **SC:** N/A (not a BF campaign)

## Safety Checks

| Check | RDD | SS | SC |
|-------|-----|----|----|
| No localhost/127.0.0.1 | PASS | PASS | PASS |
| No empty href | PASS | PASS | PASS |
| No placeholder # links | PASS | PASS | PASS |
| Preview text present + unique | PASS | PASS | PASS |
| Klaviyo unsubscribe tag | PASS | PASS | PASS |
| Privacy policy link | PASS | PASS | PASS |

## Product URL Verification (Spot Checks)

| Product | Brand | URL | Status | In Stock |
|---------|-------|-----|--------|----------|
| Door Entrance Ramp 100mm High | SS | `door-entrance-ramp-100mm-high/` | 200 | Yes |
| Expandable Barrier 7.5m Black | SS | `expandable-barrier-7-5-metre-black/` | 200 | Yes |
| Rubber Threshold Ramp 500x800 | SS | `rubber-threshold-ramp-500x800x200mm/` | 200 | Yes |
| Fold Down Parking Bollard | SS | `fold-down-parking-bollard/` | 200 | Yes |
| Portable Key Safe XL | SS | `portable-key-safe-extra-large/` | 200 | Yes |

RDD and SC product URLs were verified in prior sessions.

## Klaviyo Template Status

All 3 templates are **UNASSIGNED CODE templates** in their respective Klaviyo accounts:
- Klaviyo Template Names follow the `Automation: <campaign_id>` convention
- No campaigns created, no audience assigned, no send scheduled
- Status: `NOT_APPROVED_TO_SEND`

## SS Template Correction (2026-11-07)

The SS Klaviyo template `SNqn6C` was uploaded with **red price buttons** (bgcolor #e11b22,
white text). SS brand design requires **plain red text prices** (no background, no padding).
The local Draft file has been corrected: 20 price buttons → plain `color:#e11b22` text.
The `pricebtn` CSS class has also been removed.

**Re-upload blocked:** SS API key is missing `templates:write` scope. Once the scope is
added, re-run the upload or create a new template from the corrected Draft file.

## Remaining Steps Before Send

1. Human review of all 3 HTML drafts in browser
2. Responsive rendering check (Gmail Web/Android/iOS, Apple Mail, Outlook)
3. Create Klaviyo draft campaigns with audience assignment
4. Assign templates to draft campaigns
5. Full product URL + image verification
6. Final approval and send authorization

## File Locations

```
Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-W46-draft-v1.html
Brands/SS/Campaigns/Weekly/Draft/SS-2026-W46-draft-v1.html
Brands/SC/Campaigns/Product Launch/Draft/SC-Nov10-New-Arrivals-draft-v1.html
```
