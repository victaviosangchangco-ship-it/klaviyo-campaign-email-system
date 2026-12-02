# BF2026: Welcome Fixed-Dollar Coupons, Coupon Manager Implementation Report

**Date:** 2026-11-02 · **Phase:** BigCommerce coupon creation (disabled only) · **Author:** Claude (executor) · **Reviewer/approver:** not yet assigned (separation of duties)

## 1. Final status

| Brand | New code | Final status | Coupon ID |
|---|---|---|---|
| RDD | RDDJOIN10 | **CREATED DISABLED** (verified by independent GET) | 87 (store ugqmr0qfvf) |
| SS | SSJOIN20 | **BLOCKED**, not created (a V2 coupon cannot enforce cross-channel isolation) | none |
| SC | SCJOIN50 | **BLOCKED**, not created (same reason, larger leak) | none |

No existing coupon, promotion, product, category, Klaviyo form or flow was modified. No order was placed. Nothing was enabled or published.

## 2. Side-by-side comparison

### RDD (store ugqmr0qfvf, single storefront, single channel 1)

| Field | Existing 10% coupon | Proposed new | Verified new (GET) |
|---|---|---|---|
| Code | RDDWELCOME10 | RDDJOIN10 | RDDJOIN10 |
| Coupon ID / API | 86 (legacy V2) | n/a | 87 (legacy V2) |
| Name | RDD – New Subscriber Welcome 10% | RDD - New Subscriber $10 Off $150 | RDD - New Subscriber $10 Off $150 |
| Discount type | percentage_discount | per_total_discount | per_total_discount |
| Amount | 10% | $10.00 | 10.0000 |
| Minimum purchase | 0.0000 | $150.00 | 150.0000 |
| Applies to | categories, 135 IDs | identical 135 IDs | categories, 135 IDs, identical (order and content) |
| Exclusions | none exposed by V2 API | none | none exposed |
| Usage limits | max_uses 0, per customer 1 | max 0, per customer 1 | max 0, per customer 1 |
| Stacking | not exposed by V2 | not exposed | not exposed (unverified) |
| Storefront/channel | not exposed; single-channel store | n/a | not exposed; single-channel store |
| Expiration | 14 Nov 2026 13:00 UTC (= 15 Nov 00:00 AEDT) | unset by design | unset (empty string) |
| Enabled | true | false | **false** |
| Uses | 14 | n/a | 0 |

### SS (shared store 498h0egvgn, channel 1)

| Field | Existing 10% coupon | Proposed new | Verified new |
|---|---|---|---|
| Code | SSWELCOME10 | SSJOIN20 | **not created** |
| Coupon ID / API | 62 (legacy V2) | n/a | n/a |
| Type / amount | percentage_discount 10% | per_total_discount $20.00 | n/a |
| Minimum | 0.0000 | $200.00 | n/a |
| Applies to | categories, 34 IDs (all default tree) | identical 34 IDs | n/a |
| Usage limits | max 0, per customer 1 | per customer 1 | n/a |
| Expiration | 14 Nov 2026 13:00 UTC | unset | n/a |
| Enabled | true (17 uses) | false | n/a |

### SC (shared store 498h0egvgn, channel 1786273)

| Field | Existing 10% coupon | Proposed new | Verified new |
|---|---|---|---|
| Code | SCWELCOME10 | SCJOIN50 | **not created** |
| Coupon ID / API | 63 (legacy V2) | n/a | n/a |
| Type / amount | percentage_discount 10% | per_total_discount $50.00 | n/a |
| Minimum | 0.0000 | $1,000.00 | n/a |
| Applies to | categories, 67 IDs (42 in SC tree + 25 in default tree) | identical 67 IDs | n/a |
| Usage limits | max 0, per customer 1 | per customer 1 | n/a |
| Expiration | 14 Nov 2026 13:00 UTC | unset | n/a |
| Enabled | true (9 uses) | false | n/a |

Reference naming note: SC's reference is named "SectorCare Welcome 10% Off" (not "SC – New Subscriber…"). The earlier Phase 4 report listed SC's code as "SSWELCOME10 (shared)". The live SC coupon is SCWELCOME10, id 63, and it exists and is enabled.

## 3. Differences between old and new eligible products

- **RDD:** none. The category ID list is identical, so eligibility is the same by construction. The only differences are discount type, amount and minimum.
- **SS / SC:** not applicable, nothing created.

## 4. SS/SC cross-channel risk assessment (the blocker)

**Topology (verified):** SS and SC are one store, 498h0egvgn. Catalog tree 1 "Default catalog tree" = channel 1 (SS storefront). Tree 2 "SectorCare" = channel 1786273 (SC storefront). 651 products: 421 SS-only, 8 SC-only, **221 on both channels**.

**The V2 coupon object has no channel field.** The only scoping it has is `applies_to` (categories or products). Category scope is not storefront isolation, and measuring it shows why:

| If created as V2 with the reference category scope | Result |
|---|---|
| **SCJOIN50** (SC scope = 42 SC-tree categories + 25 Healthcare/Mobility categories in the **default/SS tree**) | Eligible on **238 products that are live on the SS storefront** (channel 1). All 229 SC-channel products are eligible on SC. |
| **SSJOIN20** (SS scope = 34 default-tree categories) | Eligible on **26 products that are live on the SC storefront** (e.g. foldable aluminium ramps WCR…, rubber threshold ramps RTR…). |
| Products eligible under both coupons | 42 |

Why this matters commercially: a leaked SSJOIN20 gives SC shoppers $20 off $200 instead of $50 off $1,000. A leaked SCJOIN50 on the SS site is a lower-value offer, but covers far more products (238).

Existing precedent in the same store is also unrestricted: the V2 coupons (e.g. the SC fixed-dollar V83Q783772) and the enabled V3 coupon promotion "Bing Ads test purchase – SectorCare" (BINGTEST-SC2) all have no channel restriction.

**Safest alternative: V3 Promotions API** (the only BigCommerce object with a `channels` field; documented as "empty array = all channels"). Dry-run payloads are saved in the session scratchpad (not sent):
- `status: DISABLED`, `redemption_type: COUPON`, `channels: [{id:1}]` for SS and `[{id:1786273}]` for SC.
- Rule: `cart_value` → `fixed_amount` ("20" / "50"), `apply_once: true`, condition `cart.items.categories` = the **identical reference ID list**, `minimum_quantity: 1`, `minimum_spend` ("200" / "1000").
- Code via `POST /v3/promotions/{id}/codes` with `max_uses_per_customer: 1`.

I did not create these, because the task says not to migrate to V3 automatically if it could change eligibility or discount behaviour, and these points cannot be proven from the API or docs:
1. **Channel enforcement at checkout.** The docs define the field but not the enforcement. It needs a live checkout test (SS code on sectorcare.com.au and the reverse). A V3 object cannot be removed under this task's "no delete" rule if it later proves unsuitable.
2. **Discount base.** A V3 `cart_value` fixed discount applies to the whole cart, and the docs do not say whether a category condition also limits the base or only gates eligibility. V2 `per_total_discount` has the same uncertainty.
3. **Stacking side effect.** V3 `can_be_used_with_other_promotions: false` means the coupon is not applied if an automatic promotion has already applied (the shared store has 29 enabled automatic promotions with no channel restriction). That could make the welcome code fail at checkout whenever any of them is active. The default `true` stacks with them, which contradicts Playbook v2.1.
4. **Minimum-spend basis.** GST, shipping and "eligible items only vs whole cart" are unspecified.

**Decision needed from Bruce/you:** (a) approve the V3 route for SS/SC with channel restriction and checkout QA before any enable, or (b) accept the V2 leak knowingly for SC/SS after commercial review, or (c) restructure so each brand's scope uses categories that do not exist on the other channel (still not isolation for the 221 dual-channel products).

## 5. API creation response (RDD only)

`POST https://api.bigcommerce.com/stores/ugqmr0qfvf/v2/coupons` returned **HTTP 201**, one request, no retry. Body sent (sanitised, no secrets): name "RDD - New Subscriber $10 Off $150", type `per_total_discount`, amount "10.00", min_purchase "150.00", enabled `false`, code RDDJOIN10, applies_to {categories, 135 IDs}, max_uses_per_customer 1, max_uses 0, no `expires`. Created 2026-11-02 03:25:38 UTC. Coupon count went from 22 to 23.

## 6. Independent GET verification (RDD)

15/15 checks passed on a fresh `GET /v2/coupons/87` and `GET /v2/coupons?code=RDDJOIN10`: single coupon with that code (no duplicate), code, name, type, amount, minimum, enabled=false, no expiry, 135 identical category IDs, per-customer limit 1, max_uses 0, num_uses 0, restricted_to [] and shipping_methods null as in the reference. RDDWELCOME10 re-read afterwards: unchanged (enabled, 14 Nov 13:00 UTC expiry, per customer 1). SS/SC references re-read: unchanged; shared store V2 count still 24, V3 promotions still 31.

## 7. Unsupported or unverified items

| Item | Status |
|---|---|
| Channel/storefront restriction on V2 coupons | **Not supported by the V2 schema** |
| Customer-group, country, exclusion, stacking controls | Not exposed by V2; reference values unknowable via API. `restricted_to` and `shipping_methods` matched the reference (empty/null), but their meaning for eligibility is unverified. |
| Category-restricted `per_total_discount` behaviour | The API stored the scope, but no existing coupon in either store uses it (all use `applies_to` [0] = all). Checkout behaviour is **unverified**. |
| Minimum purchase basis (GST, shipping, eligible items vs whole cart) | Unverified |
| Per-customer limit for guest checkout | Unverified |
| Stacking of a V2 coupon with automatic promotions / other codes | Unverified (Playbook v2.1 requires non-stacking) |
| Parent/child behaviour | IDs copied exactly, so behaviour mirrors the reference. RDD has 24 selected-parent/unselected-hidden-child pairs; whether BigCommerce counts descendants is unverified but identical for old and new. |

## 8. Manual BigCommerce UI checks still required

1. Open RDDJOIN10 (id 87) in Marketing > Coupons and confirm: type "Dollar amount off the order total", $10, minimum $150, applies to 135 categories matching RDDWELCOME10, 1 use per customer, **disabled**, no expiry.
2. Compare the General and Advanced tabs of RDDWELCOME10 and RDDJOIN10 side by side for settings the API does not return (customer groups, countries, shipping, stacking/"cannot be combined" options).
3. Decide the new coupons' expiry (none was approved; none set).
4. Same inspection of SSWELCOME10 and SCWELCOME10 before any SS/SC creation.

## 9. Recommended checkout QA (after approval to enable; internal tester, no payment)

| Test | RDD ($10 / $150) | Expected |
|---|---|---|
| Eligible-category cart at $149.99 | below minimum | rejected / no discount |
| Eligible cart at exactly $150.00 | at minimum | $10.00 off, once |
| Eligible cart $300 with several items | above | still $10.00 total (per order, not per item) |
| Cart with an excluded category only (e.g. bollard, ramp, mobility) | ineligible | rejected |
| Mixed cart: eligible + excluded items | mixed | record whether the minimum counts the whole cart or eligible items only |
| Same customer, second order; guest and logged-in | reuse | second use rejected |
| With the 5% automatic discount, a BF code, another coupon | stacking | per Playbook v2.1, only one applies |
| Lower-case code, GST/shipping boundary | edge | record behaviour |
| Old code RDDWELCOME10 | regression | still works until 15 Nov |

For SS/SC (when unblocked) add: each code on **its own** storefront, then on the **other** storefront with both a single-channel product and a dual-channel product (expect rejection on the wrong storefront), plus minimums $199.99 / $200 and $999.99 / $1,000.

## 10. Credential handling

Coupon Manager tokens were supplied in chat, not on disk. They were appended to the git-ignored `Brands/RDD/.env` and `Brands/_shared/.env` as a new key `COUPON_MGR_ACCESS_TOKEN` (existing keys untouched; both files confirmed git-ignored). Client secrets were not used or stored. The pasted tokens and client secrets are now in this session's transcript, so **rotate them after this phase.** The Coupon Manager token has no Products or Channels scope, so category and product reads used the existing read-only Products token (GET only).

The Coupon Manager token can write coupons and promotions; this phase used it for exactly one POST.

Related earlier finding: the RDD store BigCommerce token was printed in an earlier tool output in this session. Rotate that token too.

## 11. Open decisions for Bruce

1. SS/SC route (V3 with channels vs accepting the V2 leak vs restructure), see section 4.
2. Expiry for the new codes (none set).
3. Minimum-spend basis (GST-inclusive? shipping?) and whether it counts eligible items only.
4. Whether SC should keep its 25 Healthcare/Mobility categories that live in the default (SS) tree.
5. Governance: `Standards/coupon-contract.md` still states SC "$20 off orders over $200"; the BF Playbook and `Black-Friday-2026/CLAUDE.md` still reference the first-subscription 10% coupon.
6. The next phase (Klaviyo popup/email wording) stays blocked until checkout QA passes.

## Appendix A — Exact category lists (IDs and names, from live GET)

### A1. RDD — RDDWELCOME10 (id 86) → RDDJOIN10 (id 87): 135 categories, all in catalog tree 1 (store ugqmr0qfvf)
18 Outdoor Notice Boards; 455 Lectern and Podiums; 456 Counter Top Brochure Holders; 457 Acrylic Sign Holder; 458 Wall Acrylic Sign Holder; 459 Wall Mounted Brochure Holders; 460 Aframe Sign and Sandwich Board; 461 Balloon Products (hidden); 463 Business Card Holder; 464 Cafe Barriers (hidden); 465 Card Cases; 466 Cork Board & Pinboard; 469 Donation Box and Suggestion Box; 470 Double Clamp Display POP Clips; 471 Double Sided Crystal Edge LED light Box (hidden); 472 Extra Large & Large Display Cards (hidden); 473 Floor Poster Stand; 474 Glass Whiteboard; 475 Height Adjustable Display POP Clips; 477 Hook Hanging Display System; 478 Information Cards & Messages; 479 LED Light Box Snap Frame; 481 Link-A-Bin Storage System (hidden); 482 Magazine Stand and Brochure Stand; 483 Magnetic Base Clips; 484 Magnetic Panel LED light Box; 485 Magnetic Whiteboard; 487 Other Products (hidden); 488 Outdoor Cigarette Bin; 489 Outdoor LED Light Box Waterproof; 491 POP Display Clips With Round Base; 493 Price Tickets; 494 Promotion Counter; 498 Retail Packaging Bags; 499 Retractable Barriers and Posts; 500 Rope & Retractable Barriers Sign Holders; 501 Rope Barriers and Posts; 502 SALE Banners (hidden); 503 Self Adhesive Labels pack of 100 labels; 504 Showcards - A4 Size; 505 Snap Frames; 506 Stack-A-Bin Storage System (hidden); 509 Velvet Ropes (hidden); 511 Wall Mounted Retractable Barriers; 514 Single Riser Stands; 515 Acrylic Display; 518 Rope Barriers and Retractable Barriers; 519 LED Light Box; 521 Banners Stands (hidden); 523 Display POP Clips; 524 Storage Systems (hidden); 525 Sales Signs/Display Cards; 526 Custom Print (hidden); 531 Promotional Flags (hidden); 532 Bow Banner Flag (hidden); 533 Plastic Frame Stand and Accessories; 534 Plastic Frame and Accessories; 535 POS Flags (hidden); 536 Teardrop Banner Flag (hidden); 537 Telescopic Plastic Frame Ticketing Stand; 538 Mobile TV Stand; 539 Monitor Mount; 540 Indoor Notice Boards; 541 Sit Stand Desk; 554 Desk Accessories; 558 Mobile Pedestal; 560 Ergonomic Office Chair; 562 Gaming Desk; 564 Key Lock Box; 572 Lockable Notice Board; 573 Glass and Poly Notice Boards; 577 Ergonomic Children Desk Chair; 579 On Sale Now; 580 Projector Screen; 601 Heavy Duty Poster Stand; 623 Acrylic Sign Holder (hidden); 624 Acrylic Sign Holder; 625 Acrylic Sign Holder; 626 Wall Mounted Brochure Holders (hidden); 627 Wall Mounted Brochure Holders; 628 Wall Mounted Brochure Holders; 629 Wall Acrylic Sign Holder (hidden); 630 Wall Acrylic Sign Holder; 631 Wall Acrylic Sign Holder; 632 Donation Box and Suggestion Box (hidden); 633 Donation Box and Suggestion Box; 634 Donation Box and Suggestion Box; 635 Business Card Holder (hidden); 636 Business Card Holder; 637 Business Card Holder; 638 Single Riser Stands (hidden); 639 Single Riser Stands; 641 Counter Top Brochure Holders (hidden); 642 Counter Top Brochure Holders; 643 Counter Top Brochure Holders; 644 Floor Poster Stand (hidden); 649 Aframe Sign and Sandwich Board (hidden); 659 Surface Mounted Safety Bollard (hidden); 660 Surface Mounted Safety Bollard; 661 Surface Mounted Safety Bollard; 666 Mobile Pedestal (hidden); 672 Card Cases (hidden); 673 Card Cases; 674 Card Cases; 675 Ergonomic Office Chair (hidden); 677 Outdoor Cigarette Bin (hidden); 679 Cork Board & Pinboard (hidden); 690 Ergonomic Children Desk Chair (hidden); 692 Wall Mounted Retractable Barriers (hidden); 693 Wall Mounted Retractable Barriers; 694 Wall Mounted Retractable Barriers; 710 Glass Whiteboard (hidden); 712 Gaming Desk (hidden); 714 Hook Hanging Display System (hidden); 719 Lockable Notice Board (hidden); 721 Monitor Mount (hidden); 723 Lectern and Podiums (hidden); 725 Magnetic Panel LED light Box (hidden); 726 Magnetic Panel LED light Box; 727 Magnetic Panel LED light Box; 728 Outdoor LED Light Box Waterproof (hidden); 729 Outdoor LED Light Box Waterproof; 731 LED Light Box Snap Frame (hidden); 732 LED Light Box Snap Frame; 733 LED Light Box Snap Frame; 734 Magazine Stand and Brochure Stand (hidden); 736 Sit Stand Desk (hidden); 743 Outdoor Notice Boards (hidden); 744 Outdoor Notice Boards; 746 Key Lock Box (hidden); 748 Promotion Counter (hidden); 750 Projector Screen (hidden); 765 Snap Frames (hidden); 769 Mobile TV Stand (hidden); 774 Magnetic Whiteboard (hidden)

**Not selected in the reference (and therefore not in the new coupon), visible categories only (100):** 543 Safety Bollard; 544 Surface Mounted Safety Bollard; 545 Permanent Safety Bollard; 546 Removable Security Bollard; 547 Stainless Steel Safety bollard; 548 Anti Slip Stair Nosings; 549 Tactile Indicator; 550 Vehicle and Parking; 551 Safety Equipments; 552 Convex Mirror; 553 Cable Protector; 555 Hand Sanitizer; 556 Expandable Barriers; 557 Bike Rack; 559 Access Ramp; 563 Galvanized Bollard for Sale; 565 Kerb Ramps; 566 Machinery Loading Ramps; 567 Rubber Wheelchair Ramp; 568 Wheelchair Disability Ramp; 569 Portable Loading Ramps; 570 Removalist and Truck Loading Ramp; 571 ATV-Bike-Mower Ramp; 574 Fold Down Bollard; 575 Corner Guard; 576 Braille Signs; 578 Dock Bumper; 581 Platform Trolley; 583 Rubber Wheel Chock; 584 Statutory Sign; 586 Mobility Scooter Accessories; 587 Mobility Scooter Eco; 588 Portable Mobility Scooters; 591 Electric Wheelchair Steel; 592 Ultra Portable Electric Wheelchairs; 593 Carbonfibre Electric Wheelchairs; 594 Electric Wheelchair Reclining; 595 Electric Wheelchair Accessories; 596 Manual Portable Wheelchairs; 597 Commode Wheelchairs; 598 Commode Wheelchairs; 599 Manual Reclining Commode Wheelchairs; 600 Mobility Aids; 603 Healthcare; 604 Electric Wheelchairs; 605 Mobility Scooters; 606 Manual Wheelchairs; 607 Rollators; 608 Electric Wheelchair Accessories; 609 Mobility Scooter Accessories; 610 Sport Facility Equipment; 611 Electric Buggy; 612 Cart Bags; 613 Accessories; 614 Batteries; 615 Walker Frame; 616 Bath Aids; 617 Toilet Aids; 618 Walking Aid; 619 Bed Aids; 620 Bird Spikes; 622 Surface Mounted Safety Bollard; 640 Single Riser Stands; 647 Anti Slip Stair Nosings; 648 Anti Slip Stair Nosings; 682 Retractable Barriers and Posts; 683 Retractable Barriers and Posts; 685 Rope Barriers and Posts; 686 Rope Barriers and Posts; 688 Rope & Retractable Barriers Sign Holders; 689 Rope & Retractable Barriers Sign Holders; 698 Mobility Scooters; 699 Mobility Scooters; 701 Mobility Scooter Accessories; 702 Mobility Scooter Accessories; 704 Electric Wheelchair Accessories; 705 Electric Wheelchair Accessories; 706 Electric Wheelchairs; 707 Electric Wheelchairs; 717 Indoor Notice Boards; 718 Indoor Notice Boards; 730 Outdoor LED Light Box Waterproof; 740 Rubber Wheelchair Ramp; 745 Outdoor Notice Boards; 755 Rollators; 756 Rollators; 758 Vehicle and Parking; 759 Vehicle and Parking; 763 Tactile Indicator; 764 Tactile Indicator; 772 Corner Guard; 773 Corner Guard; 776 Manual Wheelchairs; 777 Manual Wheelchairs; 778 Outdoor & Camping Essentials; 779 Transfer Aids; 780 Daily Living Aids; 781 Sun Hats; 782 Camping Chairs; 787 Wheelchair Accessories

**Hidden, not selected:** 74 further hidden categories (duplicate shells such as "Safety Bollards (hidden)"). Selected-parent / unselected-child pairs: 24 (all hidden duplicate children, e.g. 640 Single Riser Stands, 645 Floor Poster Stand, 650 Aframe Sign and Sandwich Board). The new coupon copies the ID list exactly, so this behaviour is identical to the reference. Deleted/missing IDs: none.

### A2. SS — SSWELCOME10 (id 62): 34 categories, all in the default tree (tree 1 / channel 1) — store 498h0egvgn
18 Safety Bollards; 24 Surface Mounted Safety Bollard; 25 Permanent Safety Bollard; 26 Removable Security Bollard; 27 Stainless Steel Safety Bollard; 28 Speed Humps; 29 Wheel Stops; 32 Tactile Indicator; 33 Floor Sign Stands; 112 Skateboard Deterrent; 113 Bike Rack; 114 Convex Mirror; 115 Corner Guard; 116 Cable Protector; 117 Fixings and Drill Bit; 118 Fold Down Bollard; 119 Expandable Barriers; 120 Access Ramp; 121 Wheelchair Disability Ramp; 122 Portable Loading Ramps; 123 Machinery Loading Ramps; 124 Rubber Wheelchair Ramp; 125 ATV-Bike-Mower Ramp; 126 Galvanized Bollard for Sale; 128 Kerb Ramps; 129 Removalist and Truck Loading Ramp; 130 Braille Signs; 131 Dock Bumper; 133 Platform Trolley; 134 Statutory Sign; 136 Rubber Wheel Chock; 173 Heavy Duty Poster Stand; 201 Bird Control (hidden); 202 Bird Spikes

Selected-but-hidden: 201 Bird Control. Deleted/missing IDs: none. Not selected (tree 1, 40): includes Crowd Control Barriers 30, Retractable Belt Barrier 110, Rope Queue Barrier 111, Key Lock Box 127, and the whole Healthcare (137) and Mobility Aids (195) subtrees.

### A3. SC — SCWELCOME10 (id 63): 67 categories — store 498h0egvgn
**Tree 2 "SectorCare" (channel 1786273), all 42 categories:** 139 Manual Wheelchair; 140 Mobility Scooter; 141 Electric Wheelchair; 142 Carbonfibre Electric Wheelchair; 143 Electric Wheelchair Accessories; 144 Portable Mobility Scooter; 145 Disability Ramps; 146 Rubber Door Ramp; 148 Portable Wheelchair Ramp; 150 Mobility Scooter; 151 Mobility Scooter Accessories; 152 Electric Wheelchair Steel; 153 Ultra Portable Electric Wheelchair; 154 Electric Wheelchair Reclining; 155 Manual Portable Wheelchair; 156 Manual Reclining Commode Wheelchair; 157 Commode Wheelchair; 158 Electric Wheelchair Metal (hidden); 159 Ultra Portable Electric Wheelchair (hidden); 161 Carbonfibre Wheelchair (hidden); 162 Electric Wheelchair Reclining (hidden); 163 Electric Wheelchair Accessories (hidden); 164 Portable Mobility Scooter (hidden); 165 Mobility Scooter Eco (hidden); 166 Portable Mobility Scooters (hidden); 167 Mobility Scooter Accessories (hidden); 168 Manual Portable Wheelchair (hidden); 169 Commode Wheelchair (hidden); 170 Manual Reclining Commode Wheelchair (hidden); 171 Portable Wheelchair Ramps (hidden); 172 Rubber Door Ramp (hidden); 174 Mobility Aids (hidden); 175 Rollators; 188 Walker Frame; 189 Walking Aids; 190 Bath Aids; 191 Toilet Aids; 192 Transfer Aids; 193 Shower Aids (hidden); 194 Bed Aids; 210 Daily Living Aids; 212 Wheelchair Accessories

**Tree 1 "Default catalog tree" (channel 1 = SS storefront), 25 categories — the Healthcare (137) and Mobility Aids (195) subtrees:** 137 Healthcare; 138 Rollators; 147 Mobility Scooter; 160 Electric Wheelchair; 176 Electric Wheelchair Steel; 177 Ultra Portable Electric Wheelchair; 178 Carbonfibre Electric Wheelchairs; 179 Electric Wheelchair Reclining; 180 Electric Wheelchair Accessories; 181 Mobility Scooter; 182 Portable Mobility Scooter; 183 Mobility Scooter Accessories; 184 Manual Wheelchair; 185 Manual Portable Wheelchair; 186 Commode Wheelchair; 187 Manual Reclining Commode Wheelchair; 195 Mobility Aids; 196 Bath Aids; 197 Walker Frame; 198 Bed Aids; 199 Walking Aid; 200 Toilet Aids; 208 Transfer Aids; 209 Daily Living Aids; 211 Wheelchair Accessories

SS ∩ SC category IDs: none (disjoint). Deleted/missing IDs: none. SC selects 16 hidden tree-2 categories.

Precedent check: every existing `per_total_discount` coupon in both stores (RDDWS20, SSWS20, V83Q783772, THANKYOU5, SITE15, MOVE20, SAFESTEP) has a single-entry `applies_to` list (RDDWS20 = [0]), so no existing coupon proves category-restricted order-total behaviour.
