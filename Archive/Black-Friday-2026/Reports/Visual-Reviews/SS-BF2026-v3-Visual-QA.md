# SS BF2026 Design Concept v3 — Visual QA

**Status:** DRAFT FOR REVIEW — NOT APPROVED TO SEND  
**Reference:** `Black-Friday-2026/Reference Design/Reference SS Design1.jpg`  
**Build:** `Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-BF2026-Design-Concept-v3.html`

## Campaign binding

- Reference treated as the design target because the task explicitly required reproduction rather than redesign.
- Variant represented: 21 November 2026 past-customer early access.
- Audience: all past Safety Sector customers; suppress purchasers from the previous 7 days.
- Approved window: 21–22 November 2026 AEDT.
- Coupon and featured BF products remain explicit placeholders until Bruce's code and BF SKU list are verified.
- Design language: Industrial B2B. Hero role: Offer. Primary action: explore Safety Sector products.

## Reference comparison

Matched: compact dark industrial shell; red, black and white palette; heavy condensed-style hierarchy; separate promo-code panel; two-column category and featured-product cards; B2B quote block; one trust section; final CTA; compact legal footer.

Intentional or unavoidable differences:

1. The approved full Safety Sector wordmark is used on a light header because a dark-background full wordmark is not confirmed in the brand facts.
2. Hero text and CTA remain live HTML below a shallow industrial image band. The reference overlays them on photography, but the Hero standard prohibits baked text and geometry-dependent overlays.
3. The trust section appears once near the final action. The duplicate reassurance strip beneath the Hero was omitted as requested.
4. The supplied reference is a 375px long-mobile composition. The 600px layout preserves its section order and proportions without introducing new content.
5. Category and featured-slot images are real SS assets already used in project drafts. They do not claim BF eligibility; final product names, prices and links require the approved BF SKU list.

## QA results

| Check | Result |
|---|---|
| HTML weight | PASS — 41,434 bytes, below the Gmail clipping threshold |
| Markup and containment | PASS — balanced tables, rows, cells, anchors and divs; no nested anchors or tables inside anchors |
| Email safety scan | PASS — no `background-size:cover`, flex, grid, absolute positioning, three-digit hex, placeholder hrefs or local URLs |
| Desktop render | PASS — exact 600px viewport and document width; no overflow; no broken images |
| Mobile render | PASS — exact 375px viewport and document width; no overflow; no broken images |
| Additional widths | PASS — 320px and 414px render without horizontal overflow |
| Dark-mode browser check | PASS — 375px, no overflow or broken images |
| Images-disabled check | PASS — offer, code placeholder, category framing, B2B copy, CTA and compliance text remain present |
| Live URL check | PASS — 25/25 public page and image checks returned HTTP 200; all image responses returned `image/*` |
| CTA offset | 320px: 563px; 375px: 490px; 414px: 504px from the top of the email |
| Footer compliance | PASS — Klaviyo `unsubscribe_link`, Privacy Policy and company address present |
| Klaviyo/live systems | UNCHANGED — no campaign, form, flow, send or schedule action performed |

## Remaining send blockers

- Replace `[CODE PENDING]` only after the early-access code is created and tested for SS channel isolation and stacking rules.
- Replace product slots only from the approved BF2026 SKU workbook, then verify visibility, stock, price, product URL and image for every selected SKU.
- Run the real client matrix and post-import clickability checks in Klaviyo, Gmail, Apple Mail and Outlook before approval.

