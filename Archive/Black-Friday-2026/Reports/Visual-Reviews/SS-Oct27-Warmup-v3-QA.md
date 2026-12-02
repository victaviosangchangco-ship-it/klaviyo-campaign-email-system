# SS October 27 Warm-up v3 — QA Report

**Status:** PASS — draft ready for internal creative review  
**Campaign:** Safety Sector — Workplace Safety Refresh  
**Scope:** Banner production and integration into the existing v2 HTML foundation

## Deliverables reviewed

- HTML: `Brands/SS/Campaigns/Weekly/Draft/SS-Oct27-Warmup-v3.html`
- Desktop render: `Brands/SS/Campaigns/Weekly/Review/SS-Oct27-Warmup-v3-desktop-600.png`
- Mobile render: `Brands/SS/Campaigns/Weekly/Review/SS-Oct27-Warmup-v3-mobile-375.png`
- Reference comparison: `Brands/SS/Campaigns/Weekly/Review/SS-Oct27-Warmup-v3-reference-comparison.png`

## Integrated assets

- Hero background: `https://ik.imagekit.io/5jjsemhse/ss/oct27-2026/SS-Oct27-industrial-hero-v3.jpg`
- Footer teaser background: `https://ik.imagekit.io/5jjsemhse/ss/oct27-2026/SS-Oct27-teaser-bg-v3.jpg`

The hero uses background-only warehouse artwork. The headline, introduction, CTA, and verified bollard product image remain editable or source-controlled HTML content. The compact teaser keeps the exact approved live copy: “Black Friday updates are coming this November. Keep an eye on your inbox.”

## Visual QA

| Check | Desktop 600px | Mobile 375px |
|---|---:|---:|
| Rendered email height | 2689px | 3879px |
| Document width | 600px | 375px |
| Horizontal overflow | None | None |
| Hero | 600 × 389px | 375 × 545px |
| Teaser | 600 × 101px | 375 × 101px |
| Broken images | 0 | 0 |

- Warehouse depth, directional lighting, black/charcoal surfaces, and restrained red accents match the Safety Sector reference direction.
- The verified hero product retains its actual proportions and stacks below the live copy on mobile.
- Product grid, SKUs, product copy, price treatment, product links, trust content, company details, and compliance links are preserved from v2.
- One trust section remains; no duplicate trust content was introduced.
- The footer teaser stays subordinate and contains no offer, coupon, countdown, or early-access message.

## Technical and content QA

- HTTP image/link probe: PASS; no failed destinations after retry.
- Required headline and exact teaser copy: PASS.
- Forbidden 15% offer, `SSEARLY26`, and countdown language: absent.
- Outlook VML backgrounds: retained for both hero and teaser.
- Klaviyo unsubscribe link: present.
- Dark-mode and responsive rules: retained from the v2 foundation.

## Reference comparison notes

The reference is a condensed concept panel, while the v3 implementation retains the complete six-product campaign from the v2 handoff. The live HTML 50/50 hero and compact footer teaser follow the integration specification, which produces a longer email and a quieter teaser than the flattened reference concept.

No live Klaviyo campaign, calendar, coupon, flow, or SectorCare file was modified.
