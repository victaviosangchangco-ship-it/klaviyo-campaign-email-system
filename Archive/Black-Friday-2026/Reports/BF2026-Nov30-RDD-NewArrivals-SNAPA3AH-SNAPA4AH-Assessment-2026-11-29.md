# RDD November 30: SNAPA3AH and SNAPA4AH verification and "Discover What's New" assessment

29 November 2026. Read-only. V7 HTML, the Klaviyo draft, BigCommerce, promotions and tracker were not modified.

## Verdict

Both SKUs are real, live, in stock and priced correctly, and they have never been emailed. **They are not eligible for RDDBF26 and are not on the master SKU list**, so they should not go into a "15% off eligible products" email until that is fixed by the owner of the list.

| Check | SNAPA3AH | SNAPA4AH |
| --- | --- | --- |
| In V7 or saved Klaviyo HTML | No | No |
| Exact name | A3 Snap Frame 25mm Silver Aluminium Poster Frame with 3M Tape | A4 Snap Frame 25mm Silver Aluminium Poster Frame with 3M Tape |
| BigCommerce product id | 1820 | 1821 |
| Storefront URL (HTTP 200) | /a3-snap-frame-25mm-silver-aluminium-poster-frame-with-3m-tape/ | /a4-snap-frame-25mm-silver-aluminium-poster-frame-with-3m-tape/ |
| Storefront primary image (og:image, HTTP 200) | products/1820/images/9390/3__59383... | products/1821/images/9740/3__20938... |
| Price AUD | $12.15 (storefront and catalog agree, no sale) | $11.79 (agree, no sale) |
| Catalog stock | 587 (844 on ~23 Oct) | 884 (978 on ~23 Oct) |
| RDDBF26 (promo 101) | **Not eligible** (absent from condition and action filters) | **Not eligible** |
| 19 Oct master list | **Not listed** (SNAPA3 and SNAPA4 are listed Y/Y; the AH variants are different SKUs) | **Not listed** |
| Created in BigCommerce | 12 Aug 2026 | 12 Aug 2026 |
| Tracker (Vic Queue) | S11 Set Active Done, date 13 Oct 2026; S12 Email Prep empty | same, 13 Oct 2026 |
| Appeared 17, 21, 24, 27 Nov | No | No |

Also checked: no other sent RDD campaign from 6 Oct to 27 Nov contains either SKU, slug or product id. An Oct 27 internal draft (v20) listed them, but the sent Oct 27 teaser did not.

Promo 101 has product-only filters (137 products, no category rule), so the Snap Frames category does not cover them. The v2 (13 Nov) and v3 (19 Nov) master lists were not available.

## Newly launched?

Partly. They are genuine launch-tracker items (set active ~13 Oct, never emailed, Email Prep pending), so "new arrival" is defensible against the tracker. They have been live about 6.5 weeks and were created 3.5 months ago, so "new this month" would overstate it. The tracker lists the brand as Sector Care, BigCommerce RDD lists brand 90 Snap Frames, and earlier reports treated them as Safety Sector cross-brand items. Marketing should confirm the NEW ARRIVAL wording and brand attribution.

## Design feasibility

Technically feasible as a V8 section using the existing card markup, two cards side by side, an orange NEW ARRIVAL label as a new first row inside each card (both cards get one, so heights stay equal), existing CTA styling. Hero and CABIN01BLA stay as they are.

Blockers before building: (1) eligibility, (2) master list authorization, (3) label and brand wording. Diversity: V7 already has two snap-frame cards (SNAPA4, SNAPA2BLACKA). Adding both new ones makes four of 22, so if added, swap out those two rather than add to them (Fresh Picks 15 becomes 13, the odd card stays centred, total stays 20).

## Placement recommendation (if cleared)

1. **Best: directly after the Fresh Picks grid, before Weekly Recommendations.** New items stay with the fresh content, repeats stay last, CABIN01BLA remains the first card under the hero.
2. Acceptable: after Weekly Recommendations, before the CTA bridge. Safest for structure, lowest visibility.
3. Avoid: between the introduction and Fresh Picks. It pushes CABIN01BLA down and weakens the hero-to-product link.

## Recommendation

Do not build V8 with these two until Bruce confirms them for the Email 15% list, the RDDBF26 promotion product filters are updated by the authorized owner and checkout-tested, and Marketing approves the NEW ARRIVAL label. If that cannot happen before the 30 Nov send, leave them out of V8 and feature them in a later send with their own offer. Do not describe them as part of the 15% offer.
