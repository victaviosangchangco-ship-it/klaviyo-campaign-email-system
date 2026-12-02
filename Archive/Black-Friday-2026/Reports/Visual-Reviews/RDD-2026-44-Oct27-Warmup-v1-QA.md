# RDD October 27 Warm-Up v1 — QA

## Result

**Pass as a review draft.** The email renders at 600px and 375px with no horizontal overflow, clipped content, or broken images.

## Checks

- Desktop: 600px viewport, 600px document width, 2024px full height.
- Mobile: 375px viewport, 375px document width, 3134px full height.
- Broken images: 0.
- Public HTTP links and image assets: all returned 200 in the final QA run.
- Required copy, six selected SKUs, unsubscribe tag, and compliance address: present.
- Discount, promo-code, and Early Access language: absent.
- Black Friday treatment: one restrained line near the footer; no large promotional banner.
- Email construction: presentation tables, inline styling, 600px container, responsive 375px grid, and VML hero fallback.

## Visual review

The result follows the reference’s bright office hero, orange/white palette, bold cork-and-pin-board hierarchy, compact product grid, and clear orange CTAs. The Playbook-required footer teaser replaces the reference’s large promotional banner.

The exact product set differs from some reference mock product tiles because the implementation uses six workbook-eligible, verified products and their current official photography. The hero remains live HTML plus a background and verified product image rather than flattened artwork.

## Approval note

`RDD-2026-44` is the verified campaign ID used in the filename. Product selection and send-time stock still require Bruce’s approval.

