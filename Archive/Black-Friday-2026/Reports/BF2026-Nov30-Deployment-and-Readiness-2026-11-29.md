# November 30 Black Friday campaign deployment

Verified 29 November 2026. RDD, Safety Sector and SectorCare each have one Klaviyo email campaign in **Draft**, with no send time or scheduled-at timestamp. All three are **REVIEW ONLY**. Warehouse clearance and actual email-client QA remain open. No campaign was sent or scheduled.

## Campaigns

| Brand | Review HTML | Klaviyo campaign ID / wizard | Message | Attached template | Products | Estimated recipients | Status |
| --- | --- | --- | --- | --- | ---: | ---: | --- |
| RDD | `RDD-Nov30-CyberMonday-FINAL-REVIEW.html` | [01M8JZ6NYZ1MPJ1ES6RXW6W20J](https://www.klaviyo.com/campaign/01M8JZ6NYZ1MPJ1ES6RXW6W20J/wizard) | `01M8JZ6NZBNSECS98GPTDPE37W` | `SNL8qu` | 20 | 7,763 | Draft / Review Only |
| SS | `SS-Nov30-LastChance-FINAL-REVIEW.html` | [01M8JZ5670BBDXSCFSCG5E3VMW](https://www.klaviyo.com/campaign/01M8JZ5670BBDXSCFSCG5E3VMW/wizard) | `01M8JZ567C58MFZN457QYTYX6F` | `VAK65F` | 20 | 17,073 | Draft / Review Only |
| SC | `SC-Nov30-GentleReminder-FINAL-REVIEW.html` | [01M8K0DX0K5RSZRKGJRS95Z0H2](https://www.klaviyo.com/campaign/01M8K0DX0K5RSZRKGJRS95Z0H2/wizard) | `01M8K0DX0Y8RHT4SJ7BVJWEE31` | `WE7att` | 20 | 49 | Draft / Review Only |

The editor links use the verified REST campaign IDs and the repository’s Klaviyo wizard URL convention. An authenticated browser view could not independently confirm the editor routing. Klaviyo supplied static strategy defaults at draft creation. Every draft had null send time and scheduled-at fields on readback.

## Fresh categories and products

Comparison windows cover both November 21 variants where sent, November 24 and November 27 where applicable. November 17 provides supporting context. The retrieved SectorCare history showed a November 21 subscriber preview and a November 24 gift guide, with no November 27 Black Friday send.

[Actual sent campaign and before/after comparison matrix](BF2026-Nov30-Campaign-Comparison-2026-11-29.md)

| Brand | New SKUs vs. sent window | New category vs. sent window | Card replacements vs. starting November 30 HTML | Repeated SKUs |
| --- | ---: | --- | --- | ---: |
| RDD | 10 | Mobile Pedestal | IDNB15BLA → IDNB6BLA, TVS5580 → PSW100WF43, SNAPWB → SSDDA06, CROWBR → CABIN01BLA | 10 |
| SS | 5 | Machinery Loading Ramps | EXPBAR04BLA → TRARAM25045, RDB100165 → RKRBYEL12M, PLB44H → PLB40GRE | 15 |
| SC | 6 | Manual Portable Wheelchair | RLT04BLA → RLT02HDBLA, WCSPCR2 → WCSP3 | 14 |

RDD added the black ErgoDC mobile pedestal and kept the Display and Workspace mix. CROWBR was removed at zero catalog stock. Safety Sector introduced Machinery Loading Ramps and added a different kerb-ramp SKU. SectorCare added a portable wheelchair and a heavy-duty rollator within its mobility theme. Repeats preserve category breadth and the 20-card layouts within the intersection of verified stock, the available approved workbook and active coupon eligibility. Several unused alternatives were concentrated in the same category.

## Hero stock and offer verification

| Brand | Hero product | SKU / catalog variant | BigCommerce catalog quantity | Padstow | CSG | Combined warehouse quantity | Coupon eligibility | Verified UTC |
| --- | --- | --- | ---: | --- | --- | --- | --- | --- |
| RDD | [Mobile Pedestal Cabinet 3 Drawer](https://www.retaildisplaydirect.com.au/mobile-pedestal-cabinet-3-drawer/) | CABIN01BLA / 665 (base SKU) | 4 | Pending | Pending | Pending | Verified | 2026-11-29T06:07:23.263Z |
| SS | [Industrial Rubber Wheel Chock 250x250x180mm](https://www.safetysector.com.au/industrial-rubber-wheel-chock-250x250x180mm/) | RWC180 / 732 (base SKU) | 23 | Pending | Pending | Pending | Verified | 2026-11-29T06:07:22.937Z |
| SC | [SectorCare Height-Adjustable Indoor Walker with Two Trays](https://sectorcare.com.au/sectorcare-height-adjustable-indoor-walker-with-two-trays/) | WAIR01BLA / 941 (base SKU) | 23 | Pending | Pending | Pending | Verified | 2026-11-29T06:07:22.649Z |

Visual comparison matched the hosted hero art to the official product images. RDD and Safety Sector show their correct coupon codes in artwork. SectorCare’s artwork gives the deadline without a coupon claim, and the adjacent offer panel displays SCBF26. All three hero assets loaded, with the RDD and Safety Sector banners linking to their brand-wide products pages and the SectorCare banner keeping the approved daily living aids destination.

The approved workspace exposes BigCommerce catalog inventory but no authenticated NetSuite warehouse query or current Padstow/CSG snapshot was available. The catalog totals are useful for triage. The warehouse threshold has not been applied. RDD has four catalog units and should be checked first. If the combined warehouse total is three or fewer, replace the affected hero with a verified eligible product and accurate art before release.

### Message for Bruce / ready to send

> Hi Bruce, could you confirm current Padstow and CSG stock for the November 30 email heroes and share the check time? RDD: CABIN01BLA, Mobile Pedestal Cabinet 3 Drawer (black). Safety Sector: RWC180, Industrial Rubber Wheel Chock 250x250x180mm. SectorCare: WAIR01BLA, Height-Adjustable Indoor Walker with Two Trays. BigCommerce currently shows 4, 23 and 23 units respectively. Please confirm each warehouse quantity and the combined total. If any combined quantity is three or fewer, please flag it for replacement. Could you also send the November 13 v2 and November 19 v3 master SKU lists so we can verify the final selections? Thanks.

## Audience and sender

| Brand | Include (OR) | Exclude | Current suppression evidence | Sender / reply-to | Smart Sending |
| --- | --- | --- | --- | --- | --- |
| RDD | RDD \| BF 1-Year Active (MPP-Safe) (`TikLgF`) | RDD \| BF 7-Day Purchaser Suppression (`XYFRUs`) | BigCommerce Placed Order RgRdRG, 246 events in the rolling seven-day window; exclusion segment showed 273 profiles. | hello@retaildisplaydirect.com.au / From address (no separate Reply-To) | On |
| SS | Engaged 240D (`Tdv6tq`), Safety Sector Customer List (`Y6Axmi`) | SS \| BF 7-Day Purchaser Suppression (`RJ9SqN`), unsuscribed list (`SNbT7E`) | Vh5TRj, BigCommerce Placed Order in the prior verified audit; exact live seven-day rule and 158 members verified. Current metric and activity requests outside campaign key access. | hello@safetysector.com.au / From address (no separate Reply-To) | On |
| SC | SectorCare Subscribers (`TBZWeJ`), Email List (`TqLX9s`) | SC \| BF 7-Day Purchaser Suppression (`Vy5qj7`) | Zapier Placed Order VitPAK had 77 events in the most recent rolling seven days. Native THesCu had 0. Current exclusion rule points to VitPAK. | sales@sectorcare.com.au / From address (no separate Reply-To) | On |

All three exclusions use at least one qualifying event in the last seven days. Readback confirmed unsubscribes are honored. SectorCare’s two verified lists together contained all 52 explicitly subscribed, reachable profiles and four unsubscribed members excluded by Klaviyo. The legacy list Vetxku contained 294 reachable NEVER_SUBSCRIBED profiles and was omitted from the draft. No segments or consent settings were created or changed.

## Commercial and rendering QA

- BigCommerce promotions 101 (RDDBF26), 45 (SSBF26) and 46 (SCBF26) were enabled at readback. Each applies 15% to the eligible product set with one use per customer and no total cap, forbids stacking and overrides applicable automatic promotions when the coupon is higher. Expiry is 1 December 2026 at 11:59 PM AEDT (API 12:59:59 UTC). All 60 featured products, including the three heroes, were present in both the promotion condition and discount action filters.
- Current public storefronts and the linked brand catalogs matched all 60 product prices in AUD. Campaign cards use the displayed storefront price, with no extra campaign discount baked into the price. The underlying tax class can vary by product, particularly at SectorCare.
- The available October 19 workbook matched the email code and feature authorization for all 60 products. The 13 November v2 and 19 November v3 lists were unavailable, so current master SKU authorization remains open.
- Each final file has 20 unique product cards, direct product links, the appropriate coupon and AEDT deadline, brand footer and a Klaviyo unsubscribe merge tag. The final URL probe returned 200 for 143 unique image/link URLs. Product names and variant IDs were matched against the catalog.
- Edge rendered desktop and mobile at 320, 375, 414 and 700 px with 20 cards, no horizontal overflow, no clipped price text or missing images. The Safety Sector shell padding was tightened only at 360 px and below. Full screenshots are included. Actual Outlook, Gmail, Apple Mail and mobile mail-app rendering remain untested.
- Klaviyo readback verified the attached HTML’s SKU, link and image sets, sender, subject, preheader, unsubscribe tag, audiences and Draft state.

## Campaign calendars

| Brand | November 27 | November 30 |
| --- | --- | --- |
| RDD | Existing Lark row `reczz28eCw8ZeSGp` updated and read back as Sent, 13:30 AEDT. | Authoritative Lark row `reczz28fOgB3yPmY` created and read back as Draft. |
| SS | Existing Lark row `reczz28eCwF48Iuv` updated and read back as Sent, 13:30 AEDT. | Authoritative Lark row `reczz28fOgCamXPW` created and read back as Draft. |
| SC | No Black Friday send found. | Existing Black Friday master-calendar entry updated and read back locally. SectorCare has no configured live Lark calendar. |

## Release decision

**REVIEW ONLY for all three brands.** Obtain Bruce’s warehouse confirmation and current SKU list evidence. Resolve the latest Safety Sector order-activity check, verify actual rendering in the intended email clients and secure separate send approval. Browser approval timed out, so the SaaS editor tabs could not be verified in the user’s browser.

## Product verification detail

### RDD

| SKU | Variant ID | Name | Category | Sub-brand | Storefront AUD | Catalog stock | Active coupon | Previously featured |
| --- | ---: | --- | --- | --- | ---: | ---: | --- | --- |
| IDNB6BLA | 692 | [Enclosed Bulletin Board 6xA4 Indoor Black](https://www.retaildisplaydirect.com.au/Enclosed-Bulletin-Board-6xA4-Indoor-Black/) | Indoor Notice Boards | Retail Display Direct | $143.30 | 54 | Yes | No |
| IDSWNB1890GRE | 830 | [Fabric Bulletin Board- 1800x900 Grey](https://www.retaildisplaydirect.com.au/fabric-bulletin-board-1800x900-grey/) | Lockable Notice Board | Retail Display Direct | $503.00 | 14 | Yes | Yes |
| PSW100WF43 | 896 | [ErgoDC Wall Pojector Screen 100" 4:3](https://www.retaildisplaydirect.com.au/ergodc-wall-pojector-screen-100-4-3/) | Projector Screen | ErgoDC | $175.69 | 7 | Yes | No |
| SSDDA06 | 746 | [ErgoDC Desktop Pegboard Organizer](https://www.retaildisplaydirect.com.au/ergodc-desktop-pegboard-organizer/) | Sit Stand Desk | ErgoDC | $24.62 | 9 | Yes | No |
| ZZA3 | 169 | [A3 Portable Brochure Stand](https://www.retaildisplaydirect.com.au/portable-brochure-stands-a3/) | Magazine Stand and Brochure Stand | Retail Display Direct | $153.91 | 8 | Yes | Yes |
| LEC02A | 159 | [Lectern Portable](https://www.retaildisplaydirect.com.au/lectern-for-sale/) | Lectern and Podiums | Retail Display Direct | $149.15 | 19 | Yes | Yes |
| CIG201A | 193 | [Wall Mounted Ashtray](https://www.retaildisplaydirect.com.au/wall-mounted-ashtray/) | Outdoor Cigarette Bin | Retail Display Direct | $93.87 | 27 | Yes | Yes |
| WB1290 | 178 | [Magnetic Whiteboard 1200x900mm](https://www.retaildisplaydirect.com.au/whiteboard-for-sale-size-in-1200x900mm/) | Magnetic Whiteboard | Retail Display Direct | $88.78 | 23 | Yes | No |
| COMB1290 | 176 | [Whiteboard & Corkboard 1200x900mm](https://www.retaildisplaydirect.com.au/whiteboard-and-corkboard-1200x900mm/) | Cork Board & Pinboard | Retail Display Direct | $65.20 | 38 | Yes | No |
| GBB96 | 134 | [Glass Whiteboard 900x600mm BLACK](https://www.retaildisplaydirect.com.au/glass-whiteboards-for-sale/) | Glass Whiteboard | Retail Display Direct | $64.34 | 34 | Yes | No |
| 83103 | 114 | [A3 Menu Poster Stand](https://www.retaildisplaydirect.com.au/a3-menu-poster-stand/) | Floor Poster Stand | Retail Display Direct | $45.07 | 70 | Yes | Yes |
| CSRA3P | 249 | [A3 Portrait Sign Frame- Retractable Barrier](https://www.retaildisplaydirect.com.au/a3-portrait-sign-frame-retractable-barrier/) | Rope & Retractable Barriers Sign Holders | Retail Display Direct | $43.95 | 33 | Yes | Yes |
| 86112 | 103 | [Large Suggestion Box or Ballot Box with A4 Header Smoke](https://www.retaildisplaydirect.com.au/large-suggestion-box-or-ballot-box-with-a4-header-smoke/) | Donation Box and Suggestion Box | Retail Display Direct | $42.67 | 96 | Yes | Yes |
| CABIN01BLA | 665 | [Mobile Pedestal Cabinet 3 Drawer](https://www.retaildisplaydirect.com.au/mobile-pedestal-cabinet-3-drawer/) | Mobile Pedestal | ErgoDC | $200.15 | 4 | Yes | No |
| SSDFR | 747 | [ErgoDC Under Desk Adjustable Footrest](https://www.retaildisplaydirect.com.au/ergodc-under-desk-adjustable-footrest/) | Sit Stand Desk | ErgoDC | $23.77 | 339 | Yes | No |
| SNAPA2BLACKA | 529 | [Black Snap Lock Frame A2](https://www.retaildisplaydirect.com.au/black-snap-lock-frame-a2/) | Snap Frames | Retail Display Direct | $23.62 | 146 | Yes | No |
| HANGSN1189 | 149 | [Snap Poster Hanger- Sets Top and Bottom 1189mm](https://www.retaildisplaydirect.com.au/snap-poster-hanger-sets-top-and-bottom-1189mm/) | Hook Hanging Display System | Retail Display Direct | $16.52 | 27 | Yes | Yes |
| OBH2 | 97 | [Outdoor A4 Brochure Holder](https://www.retaildisplaydirect.com.au/a4-outdoor-brochure-holder/) | Counter Top Brochure Holders | Retail Display Direct | $12.90 | 143 | Yes | Yes |
| OBHA5 | 303 | [A5 Outdoor Brochure Holder Waterproof](https://www.retaildisplaydirect.com.au/a4-outdoor-brochure-holder-waterproof/) | Wall Mounted Brochure Holders | Retail Display Direct | $12.66 | 74 | Yes | Yes |
| 60101DL | 41 | [DL Menu Sign Holder Three Sided](https://www.retaildisplaydirect.com.au/dl-menu-sign-holder-three-sided/) | Acrylic Sign Holder | Retail Display Direct | $10.87 | 146 | Yes | No |

### SS

| SKU | Variant ID | Name | Category | Sub-brand | Storefront AUD | Catalog stock | Active coupon | Previously featured |
| --- | ---: | --- | --- | --- | ---: | ---: | --- | --- |
| RWC180 | 732 | [Industrial Rubber Wheel Chock 250x250x180mm](https://www.safetysector.com.au/industrial-rubber-wheel-chock-250x250x180mm/) | Rubber Wheel Chock | Safety Sector | $22.16 | 23 | Yes | Yes |
| TRARAM25045 | 539 | [3000KG Loading Ramps Heavy Duty 2.5M- Pair](https://www.safetysector.com.au/3000kg-loading-ramps-heavy-duty-2.5m-pair/) | Machinery Loading Ramps | Safety Sector | $890.00 | 8 | Yes | No |
| EXPBAR04GRE | 524 | [Expandable Barrier 7.5 Metre](https://www.safetysector.com.au/Expandable-barrier-for-sale/) | Expandable Barriers | Safety Sector | $370.00 | 44 | Yes | Yes |
| BFDSQU | 512 | [Fold Down Parking Bollard](https://www.safetysector.com.au/fold-down-parking-bollard/) | Safety Bollards | Safety Sector | $156.56 | 26 | Yes | Yes |
| BSMYEL140 | 78 | [Surface Mounted Parking Bollard 140mm x 1200mm](https://www.safetysector.com.au/Parking-bollard-for-sale-Sydney/) | Safety Bollards | Safety Sector | $153.38 | 171 | Yes | Yes |
| TROPL150S | 675 | [Platform Trolley 150kg High Handle & Ultra Silent Wheels](https://www.safetysector.com.au/platform-trolley-150kg-high-handle-ultra-silent-wheels/) | Platform Trolley | Safety Sector | $121.89 | 14 | Yes | Yes |
| RTRRUB88 | 583 | [Rubber Wheelchair Ramp 88mm High](https://www.safetysector.com.au/rubber-wheelchair-ramp-88mm-high/) | Access Ramp | Safety Sector | $102.60 | 35 | Yes | No |
| RTRN70700 | 730 | [Rubber Loading and Access Platform Ramp 1000x700x70mm](https://www.safetysector.com.au/rubber-loading-and-access-platform-ramp-1000x700x70mm/) | Access Ramp | Safety Sector | $100.34 | 14 | Yes | No |
| RDB1001515 | 643 | [Rubber Dock Bumper D Type 1000mm](https://www.safetysector.com.au/rubber-dock-bumper-d-type-1000mm/) | Dock Bumper | Safety Sector | $65.12 | 21 | Yes | Yes |
| RKRBYEL12M | 594 | [Rubber Driveway Curb Ramp 1.2m Yellow Strips](https://www.safetysector.com.au/rubber-driveway-curb-ramp-1-2m-yellow-strips/) | Kerb Ramps | Safety Sector | $84.46 | 133 | Yes | No |
| MIR600IND | 487 | [Indoor Safety Mirror- 600mm](https://www.safetysector.com.au/indoor-safety-mirror-600mm/) | Convex Mirror | Safety Sector | $60.19 | 26 | Yes | Yes |
| MIR450AC | 479 | [Safety Convex Mirror Outdoor/Indoor 450mm](https://www.safetysector.com.au/safety-convex-mirror-outdoor-indoor-450mm/) | Convex Mirror | Safety Sector | $52.49 | 43 | Yes | Yes |
| BSMYEL90ECO | 924 | [Safety Sector Surface Mount Fixed Bollard 89mm](https://www.safetysector.com.au/safety-sector-surface-mount-fixed-bollard-89mm/) | Surface Mounted Safety Bollard | Safety Sector | $47.02 | 85 | Yes | Yes |
| WHEST165010 | 588 | [Rubber Wheel Stop 1650mm](https://www.safetysector.com.au/rubber-wheel-stop-1650mm/) | Wheel Stops | Safety Sector | $47.25 | 25 | Yes | Yes |
| PLB65H | 578 | [Portable Key Safe Extra Large](https://www.safetysector.com.au/portable-key-safe-extra-large/) | Key Lock Box | Safety Sector | $36.74 | 114 | Yes | Yes |
| PLB40GRE | 574 | [Key Safe Lock Box Wall Mounted](https://www.safetysector.com.au/key-safe-lock-box-wall-mounted/) | Key Lock Box | Safety Sector | $14.93 | 4 | Yes | No |
| CABL02 | 485 | [Cable Protector 2 channel](https://www.safetysector.com.au/cable-protector-2-channel/) | Cable Protector | Safety Sector | $36.29 | 192 | Yes | Yes |
| CABL033A | 600 | [Cable Protector 3 channel](https://www.safetysector.com.au/cable-protector-3-channel/) | Cable Protector | Safety Sector | $33.46 | 42 | Yes | Yes |
| RUBSPEHP25ENBLA | 520 | [Rubber Speed Hump End Cap- Black](https://www.safetysector.com.au/rubber-speed-hump-end-cap-black/) | Speed Humps | Safety Sector | $12.00 | 115 | Yes | Yes |
| RUBSPEHP25ENYEL | 519 | [Rubber Speed Hump End Cap- Yellow](https://www.safetysector.com.au/rubber-speed-hump-end-cap-yellow/) | Speed Humps | Safety Sector | $12.00 | 71 | Yes | Yes |

### SC

| SKU | Variant ID | Name | Category | Sub-brand | Storefront AUD | Catalog stock | Active coupon | Previously featured |
| --- | ---: | --- | --- | --- | ---: | ---: | --- | --- |
| TSFAL01MSIL | 894 | [SectorCare Height Adjustable Toilet Safety Frame with Large Suction Feet](https://sectorcare.com.au/sectorcare-height-adjustable-toilet-safety-frame-with-large-suction-feet/) | Toilet Aids | SectorCare | $37.97 | 63 | Yes | Yes |
| CMAL01MSIL | 888 | [SectorCare Lightweight Aluminium Commode Chair with Removable Armrests](https://sectorcare.com.au/sectorcare-lightweight-aluminium-commode-chair-with-removable-armrests/) | Bath Aids | SectorCare | $61.20 | 41 | Yes | No |
| SCAL03SSIL | 945 | [SectorCare Foldable Shower Chair with Backrest and Handles](https://sectorcare.com.au/sectorcare-foldable-shower-chair-with-backrest-and-handles/) | Bath Aids | SectorCare | $55.80 | 82 | Yes | No |
| CSW01MSIL | 884 | [SectorCare 3-in-1 Folding Shower Chair, Commode and Walker – Blue](https://sectorcare.com.au/sectorcare-3-in-1-folding-shower-chair-commode-and-walker-blue/) | Bath Aids | SectorCare | $49.68 | 74 | Yes | Yes |
| THRAL02SSIL | 952 | [SectorCare Height-Adjustable Raised Toilet Seat with Flip-Up Armrests](https://sectorcare.com.au/sectorcare-height-adjustable-raised-toilet-seat-with-flip-up-armrests/) | Toilet Aids | SectorCare | $101.27 | 57 | Yes | Yes |
| THRAL01SSIL | 951 | [SectorCare Raised Toilet Seat with Flip-Up Armrests](https://sectorcare.com.au/sectorcare-raised-toilet-seat-with-flip-up-armrests/) | Toilet Aids | SectorCare | $51.83 | 32 | Yes | Yes |
| TSCAL01 | 950 | [SectorCare Toilet Aid with Support Legs and Armrests](https://sectorcare.com.au/sectorcare-toilet-aid-with-support-legs-and-armrests/) | Toilet Aids | SectorCare | $47.97 | 40 | Yes | Yes |
| BTST01 | 954 | [SectorCare Portable Bedside Table](https://sectorcare.com.au/sectorcare-portable-bedside-table/) | Bed Aids | SectorCare | $72.00 | 18 | Yes | Yes |
| SSFAL01WHI | 895 | [SectorCare Standing Assist Frame](https://sectorcare.com.au/sectorcare-standing-assist-frame/) | Bed Aids | SectorCare | $38.69 | 10 | Yes | Yes |
| FBRST01WHI | 896 | [SectorCare Folding Bed Rail with Safety Handle](https://sectorcare.com.au/sectorcare-folding-bed-rail-with-safety-handle/) | Bed Aids | SectorCare | $34.20 | 11 | Yes | Yes |
| WAIR01BLA | 941 | [SectorCare Height-Adjustable Indoor Walker with Two Trays](https://sectorcare.com.au/sectorcare-height-adjustable-indoor-walker-with-two-trays/) | Walker Frame | SectorCare | $175.10 | 23 | Yes | Yes |
| FWALSSIL | 880 | [SectorCare Foldable Aluminium Walker](https://sectorcare.com.au/sectorcare-foldable-aluminium-walker/) | Walker Frame | SectorCare | $70.40 | 44 | Yes | Yes |
| FWALWMSIL | 881 | [SectorCare Foldable Aluminium Walker with Wheels](https://sectorcare.com.au/sectorcare-foldable-aluminium-walker-with-wheels/) | Walker Frame | SectorCare | $51.18 | 50 | Yes | Yes |
| RLT02CHA | 873 | [SectorCare GlideRoll Premium Rollator Walker - Champagne](https://sectorcare.com.au/sectorcare-glideroll-premium-rollator-walker-champagne/) | Rollators | SectorCare | $243.90 | 44 | Yes | Yes |
| RLT02HDBLA | 874 | [SectorCare GlideRoll Heavy Duty Rollator Walker - Black](https://sectorcare.com.au/sectorcare-glideroll-heavy-duty-rollator-walker-black/) | Rollators | SectorCare | $286.00 | 7 | Yes | No |
| RLT03GRE | 875 | [SectorCare ComfortRoll Rollator Walker with Backrest - Grey](https://sectorcare.com.au/sectorcare-comfortroll-rollator-walker-with-backrest-grey/) | Rollators | SectorCare | $141.83 | 29 | Yes | Yes |
| CTALMSILM | 887 | [SectorCare Aluminium Underarm Crutches](https://sectorcare.com.au/sectorcare-aluminium-underarm-crutches/) | Walking Aid | SectorCare | $29.34 | 61 | Yes | No |
| FCTAL01 | 934 | [SectorCare Adjustable Forearm Crutch](https://sectorcare.com.au/sectorcare-adjustable-forearm-crutch/) | Walking Aid | SectorCare | $23.47 | 84 | Yes | No |
| CALTR01BRO | 938 | [SectorCare Large Rubber Tip Adjustable Walking Cane  – Bronze](https://sectorcare.com.au/sectorcare-large-rubber-tip-adjustable-walking-cane-bronze/) | Walking Aid | SectorCare | $21.60 | 94 | Yes | Yes |
| WCSP3 | 786 | [SectorCare Aero Portable Wheelchair](https://sectorcare.com.au/sectorcare-aero-portable-wheelchair/) | Manual Portable Wheelchair | SectorCare | $390.00 | 7 | Yes | No |

