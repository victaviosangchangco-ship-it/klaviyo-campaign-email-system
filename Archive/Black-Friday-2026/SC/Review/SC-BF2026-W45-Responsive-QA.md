# SectorCare W45 Responsive and Content QA

Final local candidate: `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-W45-Product-Discovery-draft-v2.html`.

Version 1 is preserved for history. Its exact 600px breakpoint incorrectly inherited the stacked mobile card rule. Version 2 changes that breakpoint to `max-width: 599px`, restoring the intended two-column 600px desktop grid without affecting mobile layouts.

## Render matrix

| Width | Page height | Hero | Supporting image | Product cards | CTA count | Broken images | Overflow | Result |
|---:|---:|---|---|---:|---:|---:|---|---|
| 600px | 6446px | 600×200 | 600×200 | 20 | 2 | 0 | None | PASS |
| 414px | Recorded in render metrics | 414×138 | 414×138 | 20 | 2 | 0 | None | PASS |
| 375px | Recorded in render metrics | 375×125 | 375×125 | 20 | 2 | 0 | None | PASS |
| 320px | Recorded in render metrics | 320×106.7 | 320×106.7 | 20 | 2 | 0 | None | PASS |

Preview files:

- `Brands/SC/Campaigns/Black-Friday-2026/Review/Previews/SC-BF2026-W45-v2-600px.png`
- `Brands/SC/Campaigns/Black-Friday-2026/Review/Previews/SC-BF2026-W45-v2-375px.png`
- `Brands/SC/Campaigns/Black-Friday-2026/Review/Previews/SC-BF2026-W45-v2-320px.png`
- `Brands/SC/Campaigns/Black-Friday-2026/Review/Previews/SC-BF2026-W45-v2-render-metrics.json`

## Automated checks

- HTML size: 78.2KB, below the 102KB Gmail clipping threshold.
- Balanced tables/rows/cells/anchors: PASS (`83/83`, `218/218`, `232/232`, `71/71`).
- Unresolved tokens, nested or empty anchors, table-in-anchor defects and invalid href forms: 0.
- HTTPS images with dimensions: 25/25.
- Distinct product destinations: 20/20.
- Grid counts: 10 + 10.
- CTA placement: one live Hero CTA and one standalone post-grid CTA; supporting artwork is CTA-free.
- Product 20 → standalone CTA → supporting artwork order: PASS.
- October 27 repeats: 0. Internal duplicate SKUs: 0.
- Wheelchair/scooter products: 0.
- Forbidden Black Friday, discount, code and countdown content: 0 hits.
- Public links and images: all 50 distinct HTTPS URLs returned HTTP 200.
- ImageKit production assets: 2/2 returned HTTP 200 and decoded at 1200×400.
- Live inventory/catalogue recheck: 20/20 visible, available and positive stock.

## Scope boundary

Local Chromium rendering, structural validation and live URL checks pass. Gmail, Outlook, Apple Mail, Klaviyo import, controlled preview-send and external Litmus/Email on Acid testing were not performed and remain manual pre-send gates. No Klaviyo write occurred.

