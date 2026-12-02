# 27 November 2026 Black Friday execution

Both campaigns are in Klaviyo as **Draft, Review only**. No campaign was sent or scheduled as part of this work.

## Completed

| Brand | Original review | Latest local review | Repository draft | Products | Desktop | Mobile |
|---|---|---|---|---:|---|---|
| RDD | [V2](../../../FRG-Black-Friday-2026-HTML-Review/RDD/RDD-Nov27-REVIEW-V2.html) | [V3](../../../FRG-Black-Friday-2026-HTML-Review/RDD/RDD-Nov27-REVIEW-V3.html) | [V3 source](../../Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-Nov27-REVIEW-V3.html) | 20 | [1032 px](Visual-Reviews/RDD-Nov27-V3-desktop-1032.png) | [375 px](Visual-Reviews/RDD-Nov27-V3-mobile-375.png) |
| SS | [V2](../../../FRG-Black-Friday-2026-HTML-Review/SS/SS-Nov27-REVIEW-V2.html) | [V3](../../../FRG-Black-Friday-2026-HTML-Review/SS/SS-Nov27-REVIEW-V3.html) | [V3 source](../../Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-Nov27-REVIEW-V3.html) | 22 | [1032 px](Visual-Reviews/SS-Nov27-V3-desktop-1032.png) | [375 px](Visual-Reviews/SS-Nov27-V3-mobile-375.png) |

The updated Desktop review index links to the V3 files, previews and Klaviyo drafts. A pre-update copy of the index and all earlier campaign versions are available. [Review dashboard](../../../FRG-Black-Friday-2026-HTML-Review/CAMPAIGN-REVIEW-INDEX.html)

| Brand | Used banner | Dimensions | Local / ImageKit bytes | Hero destination |
|---|---|---:|---:|---|
| RDD | [Selected dark whiteboard banner](https://ik.imagekit.io/5jjsemhse/rdd/black-friday-2026/2026-11-27/rdd-bf2026-2026-11-27-official-bf-dark-whiteboard-email-1200-v2.jpg) | 1200 × 675 | 182,017 / 147,714 | [WBMOB1590 whiteboard](https://www.retaildisplaydirect.com.au/freestanding-whiteboard-1500x900mm-magnetic/) |
| SS | [Existing Site Access Solutions banner](https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/2026-11-27/ss-bf2026-2026-11-27-bf-reminder-email-1200.jpg) | 1200 × 675 | 180,534 / 152,953 | [CABL01L Cable Ramp Protector](https://www.safetysector.com.au/cable-ramp-protector/) |

RDD retained the 20 products and corrected LEC02A from $134.24 to $149.15. SS retained the 20 existing products, including CABL03, and added CABL01L first and RKR5818 ninth next to the other ramps. SS corrected BFGYEL140 from $161.50 to $169.58 and WHEST165010 from $45.00 to $47.25. Both versions include the eligible-products restriction, one use per customer, non-stacking terms and the expiration of 1 December 2026 at 11:59 PM AEDT.

## Verified

- **Commercial QA.** All 42 campaign products passed exact SKU, storefront GST-inclusive price, public product page, official catalog image identity, live inventory and current coupon eligibility checks. BigCommerce stock ranged from 14 to 398 for RDD and 10 to 229 for SS. The 19 October SKU workbook marked all 42 products Y for both the email coupon and featuring.
- **Live coupon configuration.** RDDBF26, promotion 101, covers 137 products. SSBF26, promotion 45, covers 88 products. Both were enabled and configured for 15% off the eligible products, one use per customer, no total cap, and no combination with other promotions. Both expire at 23:59:59 AEDT on 1 December. The 25 November tests verified automatic discounts were replaced at checkout for the scenarios tested. This run used read-only checks. [25 November implementation and checkout evidence](BF2026-Promotion-Final-Implementation-Report-2026-11-25.md)
- **Technical and visual QA.** All 48 RDD and 53 SS unique HTTPS links and image requests returned HTTP 200 without redirects. Images returned image MIME types. The saved HTML has balanced table tags, separate anchors, both brand footers and the Klaviyo unsubscribe merge tag. Desktop Edge and 375 px mobile emulation rendered the banners, product cards, prices and footers. The previews cover browser rendering. Gmail, Outlook and Apple Mail tests are pending.
- **Audience and consent.** The actual November 24 sends were retrieved from Klaviyo. Both purchaser exclusions use Placed Order for the preceding seven days. Klaviyo readback confirmed the same dynamic audiences, the same OR logic for RDD, Smart Sending on and normal unsubscribe handling in both November 27 drafts. Safety Sector’s live November 24 send contained only UuyeSE and its two exclusions. The planned Email List was absent from that send.

### Safety Sector product grid

Prices are AUD including GST. Stock shown is the live BigCommerce quantity checked on 26 November. Campaign authorization reflects the recovered 19 October workbook.

| # | SKU | Official product name | Price | URL | Stock | SSBF26 | Master SKU authorization |
|---:|---|---|---:|---|---|---|---|
| 1 | CABL01L | Cable Ramp Protector | $21.38 | [Product page](https://www.safetysector.com.au/cable-ramp-protector/) | In stock (200) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 2 | CABL03 | Cable Protector 5 channel | $42.55 | [Product page](https://www.safetysector.com.au/cable-protector-5-channel/) | In stock (78) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 3 | EXPBAR03BY | Expanding Barrier 5 Metre | $330.75 | [Product page](https://www.safetysector.com.au/Expanding-safety-barriers/) | In stock (36) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 4 | EXPBAR01RW | Expandable Safety Barrier 3 Metre | $137.80 | [Product page](https://www.safetysector.com.au/expandable-safety-barrier/) | In stock (18) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 5 | BFGYEL140 | Inground Parking Bollard 1200mm | $169.58 | [Product page](https://www.safetysector.com.au/inground-security-bollard-1400mm/) | In stock (20) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 6 | BSMYEL63 | Surface Mounted Safety Bollard 63mm x 900mm | $37.28 | [Product page](https://www.safetysector.com.au/surface-mounted-safety-bollard-63mm-x-900mm/) | In stock (91) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 7 | RTRRUB100 | Door Entrance Ramp 100mm High | $125.20 | [Product page](https://www.safetysector.com.au/door-entrance-ramp-100mm-high/) | In stock (167) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 8 | RKRBLA12M | Rubber Driveway Kerb Ramp 1.2m Mid Section | $104.18 | [Product page](https://www.safetysector.com.au/rubber-driveway-kerb-ramp-1-2m-mid-section/) | In stock (57) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 9 | RKR5818 | Robust Rubber Access Ramp 500x800x180mm | $141.08 | [Product page](https://www.safetysector.com.au/robust-rubber-access-ramp-500x800x180mm/) | In stock (11) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 10 | TROPL150S | Platform Trolley 150kg High Handle & Ultra Silent Wheels | $121.89 | [Product page](https://www.safetysector.com.au/platform-trolley-150kg-high-handle-ultra-silent-wheels/) | In stock (14) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 11 | SPETC90EN | Traffic Calming Rubber Speed Hump- End Section Pair | $89.10 | [Product page](https://www.safetysector.com.au/traffic-calming-rubber-speed-hump-end-section-pair/) | In stock (29) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 12 | RUBSPEHP2535 | Rubber Speed Hump- 250mm Module | $13.06 | [Product page](https://www.safetysector.com.au/rubber-speed-hump/) | In stock (229) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 13 | RDB1001515 | Rubber Dock Bumper D Type 1000mm | $65.12 | [Product page](https://www.safetysector.com.au/rubber-dock-bumper-d-type-1000mm/) | In stock (21) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 14 | RDB100165 | Wall Bumper Rubber 1000mm | $33.42 | [Product page](https://www.safetysector.com.au/wall-bumper-rubber-1000mm/) | In stock (10) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 15 | BSMYEL90ECO | Safety Sector Surface Mount Fixed Bollard 89mm | $47.02 | [Product page](https://www.safetysector.com.au/safety-sector-surface-mount-fixed-bollard-89mm/) | In stock (85) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 16 | WHEST165010 | Rubber Wheel Stop 1650mm | $47.25 | [Product page](https://www.safetysector.com.au/rubber-wheel-stop-1650mm/) | In stock (35) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 17 | CABL04 | Cable Protector 4 channel | $38.91 | [Product page](https://www.safetysector.com.au/cable-protector-4-channel/) | In stock (52) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 18 | RWC180 | Industrial Rubber Wheel Chock 250x250x180mm | $22.16 | [Product page](https://www.safetysector.com.au/industrial-rubber-wheel-chock-250x250x180mm/) | In stock (23) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 19 | PLB72BLA | Key Locker Box Extra Large Portable | $14.54 | [Product page](https://www.safetysector.com.au/key-locker-box-extra-large-portable/) | In stock (53) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 20 | PLP60 | Brass High-Security Passcode Padlock – 105x60x14mm | $12.75 | [Product page](https://www.safetysector.com.au/brass-high-security-passcode-padlock-105x60x14mm/) | In stock (56) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 21 | MIRWH70 | Convex Mirror Wall Attachment Large | $12.55 | [Product page](https://www.safetysector.com.au/convex-mirror-wall-attachment-large/) | In stock (26) | Eligible | Approved in 19 Oct list, v2/v3 unverified |
| 22 | MIRWH50 | Convex Mirror Wall Attachment Small | $10.97 | [Product page](https://www.safetysector.com.au/convex-mirror-wall-attachment-small/) | In stock (51) | Eligible | Approved in 19 Oct list, v2/v3 unverified |

### Klaviyo drafts

Shared subject **Black Friday Is Here! Save 15% on Eligible Products**. The campaign message labels include “REVIEW ONLY”.

| Brand | Account | Campaign name | Campaign ID and draft | HTML | Estimated recipients | Smart Sending | Status |
|---|---|---|---|---|---:|---|---|
| RDD | XAUdQX | RDD \| Black Friday Main Event \| 27 Nov 2026 | [01M8B6QYX1Q20X9VJNX4D133KV](https://www.klaviyo.com/campaign/01M8B6QYX1Q20X9VJNX4D133KV/wizard) | [RDD-Nov27-REVIEW-V3.html](../../Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-Nov27-REVIEW-V3.html) | 50,072 | On | Draft |
| SS | T7SuPP | SS \| Black Friday Main Event \| 27 Nov 2026 | [01M8B6R14TQ5ARR8F3KNK04544](https://www.klaviyo.com/campaign/01M8B6R14TQ5ARR8F3KNK04544/wizard) | [SS-Nov27-REVIEW-V3.html](../../Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-Nov27-REVIEW-V3.html) | 13,008 | On | Draft |

**RDD**

- Preheader “Shop our featured display and workspace products with code RDDBF26.”
- Included G \| 2/5 (RNVkpn), G \| 4/5 (S9FRKS), Email List (SgePwp), G \| 3/5 (VBLCht), G \| 1/5 (Wvpc2B), G \| 5/5 (YwikHq).
- Excluded RDD \| BF 7-Day Purchaser Suppression (XYFRUs).
- Sender Retail Display Direct <sales@retaildisplaydirect.com.au>. Reply-to sales@retaildisplaydirect.com.au.
- Klaviyo accepted template assignment. The attachment readback returned HTTP 403, so saved-content verification remains open.

**SS**

- Preheader “Explore workplace safety and site access deals with code SSBF26.”
- Included 60D Active Customers (UuyeSE).
- Excluded SS \| BF 7-Day Purchaser Suppression (RJ9SqN), unsuscribed list (SNbT7E).
- Sender Safety Sector <sales@safetysector.com.au>. Reply-to sales@safetysector.com.au.
- Readback verified the 22-product saved HTML, first SKU, CABL01L hero and first-card destinations, image URL count and link set.

Both new drafts use the configured brand sales@ sender and matching Reply-To. On November 24 the live sends used hello@ and had no explicit Reply-To in the API response. Final sender intent remains open for review.

### Lark calendar reconciliation

Live campaign status and counts came from Klaviyo campaign and reporting endpoints. The dates below use AEDT. The Lark calendar field `campaign_id` retains its existing native row ID. Klaviyo IDs, exclusions, actual send times, preheaders, counts and report links were recorded in the existing notes fields where dedicated fields were absent.

| Brand | Planned date | Actual campaign | Klaviyo campaign ID | Status | Actual send time | Recipients | Lark result |
|---|---|---|---|---|---|---:|---|
| RDD | 17 Nov | RDD-2026-1115-BFWEEKLY \| Black Friday Weekly Preview - Sit-Stand Desk Bundle | 01M7KFN8RCE61TSC3BRPRSHSVS | Sent | 17 Nov 13:30 AEDT | 12,414 | Different planned campaign on this date |
| RDD | 21 Nov | RDD-BF2026-Nov21-EarlyAccess-PastCustomers: Your Black Friday Early Access Is Live | 01M7XVWTEEMD71H9QA8WNQX2WR | Sent | 21 Nov 13:30 AEDT | 38,463 | No corresponding row found |
| RDD | 21 Nov | RDD-BF2026-Nov21-Preview-OtherSubscribers-AUDIENCE-PENDING | 01M7XVZEZ3GNZC7CYVDM4KQ8G1 | Sent | 21 Nov 14:00 AEDT | 3,862 | No corresponding row found |
| RDD | 24 Nov | RDD-BF2026-Nov24-MainBF | 01M85E08MBRKCVZ0353Y6QB083 | Sent | 24 Nov 13:30 AEDT | 50,786 | Updated and read back |
| RDD | 27 Nov | RDD \| Black Friday Main Event \| 27 Nov 2026 | [01M8B6QYX1Q20X9VJNX4D133KV](https://www.klaviyo.com/campaign/01M8B6QYX1Q20X9VJNX4D133KV/wizard) | Draft, review only | Pending | 50,072 estimated | No corresponding row found |
| SS | 17 Nov | SS-2026-1115-BFWEEKLY \| Black Friday Weekly - Loading Ramps and Site Safety | 01M7KFPJ0MWJB3AE46BK5CETB4 | Sent | 17 Nov 13:30 AEDT | 12,787 | Different planned campaign on this date |
| SS | 21 Nov | SS-BF2026-Nov21-EarlyAccess-Customers: Black Friday Early Access Is Open | 01M7XRVX95PF7QY8H1MZCT3T3C | Sent | 21 Nov 13:30 AEDT | 8,598 | No corresponding row found |
| SS | 21 Nov | SS-BF2026-Nov21-Preview-Subscribers: Black Friday Is Almost Here | 01M7XRWDEJ7SFF9CW18XJB6W4H | Sent | 21 Nov 13:30 AEDT | 8,772 | No corresponding row found |
| SS | 24 Nov | SS-BF2026-Nov24-MainBF | 01M85E0NYKT1S9AXESFPJ15WNP | Sent | 24 Nov 13:30 AEDT | 13,063 | Updated and read back |
| SS | 27 Nov | SS \| Black Friday Main Event \| 27 Nov 2026 | [01M8B6R14TQ5ARR8F3KNK04544](https://www.klaviyo.com/campaign/01M8B6R14TQ5ARR8F3KNK04544/wizard) | Draft, review only | Pending | 13,008 estimated | No corresponding row found |

- **RDD**. Updated RDD-2026-50 and verified all changed fields on readback. The November 17 row RDD-2026-49 is “November Newsletter | Black Friday Preview”, a different planned campaign. [RDD Campaign Calendar](https://www.larksuite.com/base/VJ16bGmDkaqLSQsnp5plyye4gFo?table=tblDsQnkLJz4vX0t&view=vewO9kHUNA)
- **SS**. Updated SS-2026-44 and verified all changed fields on readback. The November 17 row SS-2026-49 is “Get Site-Ready Before the Rush”, a different planned campaign. [Safety Sector Campaign Calendar](https://www.larksuite.com/base/L9D5bxduGaCsQWs1j1jlLhtUgMh?table=tblbfhWEc0KSFiNj&view=vewnRfaYtC)

The historical campaigns above and the two V3 draft entries contain the reconciliation data for the remaining Lark records. The November 21 customer and subscriber sends are listed separately. No new calendar rows were created.

#### History details

- **RDD RDD-2026-1115-BFWEEKLY \| Black Friday Weekly Preview - Sit-Stand Desk Bundle**. Subject “Black Friday: Create Your Best Workday”. Preheader “Discover sit-stand desk deals, bonus accessories and more Black Friday offers.”. Included Active Users in last 30 weeks (Tq4SSq). Excluded none. Smart Sending on. [Klaviyo report](https://www.klaviyo.com/campaign/01M7KFN8RCE61TSC3BRPRSHSVS/reports/overview)
- **RDD RDD-BF2026-Nov21-EarlyAccess-PastCustomers: Your Black Friday Early Access Is Live**. Subject “Your Black Friday Early Access Is Live”. Preheader “Use RDDEARLY26 for 15% off eligible products, today and tomorrow only.”. Included RDD \| All Purchasers \| All time (SrNMNT). Excluded RDD \| BF 7-Day Purchaser Suppression (XYFRUs). Smart Sending on. [Klaviyo report](https://www.klaviyo.com/campaign/01M7XVWTEEMD71H9QA8WNQX2WR/reports/overview)
- **RDD RDD-BF2026-Nov21-Preview-OtherSubscribers-AUDIENCE-PENDING**. Subject “Your Black Friday Preview”. Preheader “A first look at Black Friday. Your code RDDBF26 starts on 23 November.”. Included Email List (SgePwp), Active Users in last 30 weeks (Tq4SSq). Excluded RDD \| All Purchasers \| All time (SrNMNT), RDD \| BF 7-Day Purchaser Suppression (XYFRUs). Smart Sending on. [Klaviyo report](https://www.klaviyo.com/campaign/01M7XVZEZ3GNZC7CYVDM4KQ8G1/reports/overview)
- **RDD RDD-BF2026-Nov24-MainBF**. Subject “Black Friday Is On! Enjoy 15% Off Eligible Products”. Preheader “Use code RDDBF26 on eligible products across our ranges until 1 December.”. Included G \| 2/5 (RNVkpn), G \| 4/5 (S9FRKS), Email List (SgePwp), G \| 3/5 (VBLCht), G \| 1/5 (Wvpc2B), G \| 5/5 (YwikHq). Excluded RDD \| BF 7-Day Purchaser Suppression (XYFRUs). Smart Sending on. [Klaviyo report](https://www.klaviyo.com/campaign/01M85E08MBRKCVZ0353Y6QB083/reports/overview)
- **SS SS-2026-1115-BFWEEKLY \| Black Friday Weekly - Loading Ramps and Site Safety**. Subject “Black Friday Deals for Safer Workplaces”. Preheader “Explore loading ramps, barriers and workplace safety essentials in our Black Friday range.”. Included 60D Active Customers (UuyeSE). Excluded none. Smart Sending on. [Klaviyo report](https://www.klaviyo.com/campaign/01M7KFPJ0MWJB3AE46BK5CETB4/reports/overview)
- **SS SS-BF2026-Nov21-EarlyAccess-Customers: Black Friday Early Access Is Open**. Subject “Black Friday Early Access Is Open”. Preheader “Use SSEARLY26 for 15% off eligible products on 21 and 22 November.”. Included SS \| Purchasers (All Time) – Channel 1 (RUu7bA). Excluded SS \| BF 7-Day Purchaser Suppression (RJ9SqN), unsuscribed list (SNbT7E). Smart Sending on. [Klaviyo report](https://www.klaviyo.com/campaign/01M7XRVX95PF7QY8H1MZCT3T3C/reports/overview)
- **SS SS-BF2026-Nov21-Preview-Subscribers: Black Friday Is Almost Here**. Subject “Black Friday Is Almost Here”. Preheader “Preview eligible products. Your SSBF26 code starts on 23 November.”. Included 60D Active Customers (UuyeSE). Excluded SS \| BF 7-Day Purchaser Suppression (RJ9SqN), SS \| Purchasers (All Time) – Channel 1 (RUu7bA), unsuscribed list (SNbT7E). Smart Sending on. [Klaviyo report](https://www.klaviyo.com/campaign/01M7XRWDEJ7SFF9CW18XJB6W4H/reports/overview)
- **SS SS-BF2026-Nov24-MainBF**. Subject “Black Friday Is Live! Get 15% Off Eligible Products”. Preheader “Use code SSBF26 on eligible products. Ends 1 December 2026 at 11:59 PM AEDT.”. Included 60D Active Customers (UuyeSE). Excluded SS \| BF 7-Day Purchaser Suppression (RJ9SqN), unsuscribed list (SNbT7E). Smart Sending on. [Klaviyo report](https://www.klaviyo.com/campaign/01M85E0NYKT1S9AXESFPJ15WNP/reports/overview)

## Review only and blocked

- The exact Safety Sector “THE MAIN EVENT IS HERE” replacement banner could not be identified in the available assets. The versioned review used the existing verified banner that features the same yellow cable ramp. The chosen SS replacement asset is required to close creative QA.
- The 13 November v2 and 19 November v3 master SKU lists remain unavailable. Eligibility was checked against the live product filters and the 19 October workbook.
- RDD saved HTML verification is blocked by a Klaviyo permission error. The campaign and message settings read back as expected. The Edge tabs opened on the requested Klaviyo preview routes and require authentication to view the content. Lark browser access also required sign-in. Both Lark edits were verified through the API.
- The configured Lark tables have matching November 24 rows only. November 17 requires a confirmed mapping to the existing plans. November 21 and 27 require the record locations to reconcile those dates without creating duplicates.
- Actual email-client tests and final sender confirmation remain open.
