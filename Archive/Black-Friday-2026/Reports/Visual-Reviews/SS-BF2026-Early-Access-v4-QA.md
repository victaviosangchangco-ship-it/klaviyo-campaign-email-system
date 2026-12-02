# SS BF2026 Early Access v4 — Visual and Technical QA

**Status:** Draft for review — not approved to send  
**HTML:** `Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-BF2026-Early-Access-v4.html`  
**Reference:** `Black-Friday-2026/Reference Design/Reference SS Design1.jpg`  
**Playbook authority:** supplied Black Friday 2026 Playbook v2.1

## Campaign binding

- Send: 21 November 2026 customer early access
- Audience: Safety Sector past customers
- Suppression: purchasers from the previous 7 days
- Offer window: 21 November 00:00 through 22 November 23:59 AEDT
- Offer: 15% off eligible products only
- Proposed code: `SSEARLY26`; not assumed created or activated
- Tone: business-focused and multi-category

## Visual review

The final 375px mobile render was visually inspected against the supplied two-panel reference board, followed by inspection of the complete 600px desktop adaptation.

Matched design characteristics:

- black, graphite, white and Safety Sector red palette
- cinematic warehouse-led hero composition
- bold condensed-style red and white Black Friday hierarchy
- red primary CTA on the hero surface
- separate premium coupon panel with a red tag icon
- compact two-column category and featured-product cards
- dark product imagery rather than generic white card fields
- dark bulk-order quote block flowing directly into facility photography
- one four-claim trust section with red line icons
- final red/white CTA and photographic transition into the footer
- compact dark footer with compliance links and business address

Intentional implementation differences:

1. The mandatory Hero Engineering Standard prohibits text, coupon codes and CTAs inside artwork and prohibits live text over photographic features. V4 uses a warehouse image whose lower edge fades into the exact hero background, followed immediately by live HTML typography and CTA on the bonded surface. This provides the integrated appearance while preserving Outlook, images-off and editability support.
2. The approved full Safety Sector logo remains on a light header because a verified dark-background full wordmark is still unavailable.
3. Six strict-eligible candidate products are shown so every requested candidate is reviewable. The supplied reference illustrates four featured-card positions.
4. The source reference is a two-panel concept board. V4 is one continuous email, and the comparison artifact reconstructs the two panels vertically for easier review.

## Asset provenance

- Every product cutout derives from the exact official Safety Sector product image associated with the displayed SKU.
- Background removal and dark-card compositing were deterministic image-processing steps; product proportions and physical features were not redrawn.
- The bulk/facility and wheel-stop photography reuse existing Safety Sector project assets.
- The hero warehouse background was generated with the built-in image-generation tool, then saved as project-hosted 600px and 1200px derivatives. It contains no product claim, logo, text, code, price, date or CTA.
- Final hero prompt: “Premium cinematic industrial warehouse interior at night for an Australian workplace safety email campaign; symmetrical central aisle, steel shelving, polished concrete, restrained red safety lighting, lower edge fading to near-black; background only; no text, logos, badges, people, branded products, offer details, CTA shapes or watermark.”

## Technical QA

| Check | Result |
|---|---|
| HTML weight | Pass — 33,682 bytes |
| Static validation | Pass — zero failures and zero warnings |
| Markup balance | Pass — tables, rows, cells, anchors and divs balanced |
| Email safety scan | Pass — no flex, grid, absolute positioning, `background-size:cover`, local URLs or placeholder hrefs |
| Public URL verification | Pass — 34/34 page and image targets returned valid direct responses |
| Desktop render | Pass — exact 600px viewport/document width; no overflow or broken images |
| Mobile render | Pass — exact 375px viewport/document width; no overflow or broken images |
| Additional widths | Pass — 320px and 414px without overflow or broken images |
| Dark-mode browser check | Pass — 375px without overflow or broken images |
| Images-disabled check | Pass — hero offer, code, category, B2B, CTA and unsubscribe content remain available |
| First CTA position | 320px: 535px; 375px: 558px; 414px: 547px; 600px: 624px |
| Footer compliance | Pass — Klaviyo unsubscribe token, Privacy Policy and company address present |
| Live systems | Unchanged — no Klaviyo, campaign, code, form, flow, send or schedule action performed |

## Render artifacts

- `Brands/SS/Campaigns/Black-Friday-2026/Review/SS-BF2026-Early-Access-v4-mobile-375.png`
- `Brands/SS/Campaigns/Black-Friday-2026/Review/SS-BF2026-Early-Access-v4-desktop-600.png`
- `Brands/SS/Campaigns/Black-Friday-2026/Review/SS-BF2026-Early-Access-v4-reference-comparison.png`

## Remaining approval gates

- Create and test `SSEARLY26` with eligible-SKU isolation and non-stacking rules.
- Submit the selected products to Bruce on 20 November for current stock verification and final hero/product approval.
- Replace any rejected or low-stock candidate, then repeat product, link and render QA.
- Complete the real Klaviyo import and Gmail, Apple Mail and Outlook client matrix before send approval.

