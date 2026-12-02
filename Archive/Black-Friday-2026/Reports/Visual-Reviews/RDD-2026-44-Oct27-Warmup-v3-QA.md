# RDD October 27 Warm-up v3 — QA Report

**Status:** PASS — draft ready for internal creative review  
**Campaign:** Retail Display Direct — Cork & Pin Boards  
**Scope:** Banner production and integration into the existing v2 HTML foundation

## Deliverables reviewed

- HTML: `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-44-Oct27-Warmup-v3.html`
- Desktop render: `Brands/RDD/Campaigns/Weekly/Review/RDD-2026-44-Oct27-Warmup-v3-desktop-600.png`
- Mobile render: `Brands/RDD/Campaigns/Weekly/Review/RDD-2026-44-Oct27-Warmup-v3-mobile-375.png`
- Reference comparison: `Brands/RDD/Campaigns/Weekly/Review/RDD-2026-44-Oct27-Warmup-v3-reference-comparison.png`

## Integrated assets

- Hero background: `https://ik.imagekit.io/5jjsemhse/rdd/oct27-2026/RDD-Oct27-office-hero-v3.jpg`
- Footer teaser background: `https://ik.imagekit.io/5jjsemhse/rdd/oct27-2026/RDD-Oct27-teaser-bg-v3.jpg`

The hero uses background-only office artwork with the headline, introduction, CTA, and verified product photography retained as editable HTML and source imagery. The compact teaser keeps the exact approved live copy: “Black Friday is coming this November. Stay tuned.”

## Visual QA

| Check | Desktop 600px | Mobile 375px |
|---|---:|---:|
| Rendered email height | 2521px | 4364px |
| Document width | 600px | 375px |
| Horizontal overflow | None | None |
| Hero | 600 × 383px | 375 × 581px |
| Teaser | 600 × 100px | 375 × 100px |
| Broken images | 0 | 0 |

- Warm office environment, orange/white palette, product scale, and editorial rhythm match the RDD reference direction.
- The two-column desktop hero stacks cleanly on mobile without distorting the verified corkboard image.
- Product cards, prices, product URLs, trust strip, company details, unsubscribe, and preference links are preserved from v2.
- One compact trust section remains; no duplicate trust content was introduced.
- The teaser is deliberately quieter than the reference’s large promotional banner to comply with the updated October 27 brief.

## Technical and content QA

- HTTP image/link probe: PASS; no failed destinations after retry.
- Required copy: PASS.
- Forbidden discount, promo-code, and countdown language: absent.
- Outlook VML backgrounds: retained for both hero and teaser.
- Klaviyo unsubscribe and preference links: present.
- Dark-mode and responsive rules: retained from the v2 foundation.
- Source defect corrected: six v2 product-card brandmarks referenced an asset returning HTTP 403. V3 uses the existing verified RDD brandmark URL returning HTTP 200. No product selection, price, description, or destination URL was changed.

## Reference comparison notes

The reference is a condensed concept panel, while the v3 implementation contains the complete six-product email supplied in the v2 handoff. The live HTML 50/50 hero and restrained footer teaser follow the integration specification, so their proportions intentionally differ from the flattened concept artwork.

No live Klaviyo campaign, calendar, coupon, flow, or SectorCare file was modified.
