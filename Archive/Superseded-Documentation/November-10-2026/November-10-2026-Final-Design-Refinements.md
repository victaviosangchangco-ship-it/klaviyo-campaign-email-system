# November 10 campaign design refinements

Completed: 2026-11-08. Scope: local versioned Draft HTML, SC ImageKit asset, browser previews, and QA. All three remain **NOT APPROVED TO SEND**. Prior versions are preserved.

| Brand | Version | Products | Desktop 800 px | Mobile 375 px | HTML bytes | Status |
|---|---|---:|---|---|---:|---|
| RDD | v4 | 22 | Pass | Pass | 90,134 | Review draft; prior blockers remain |
| SS | v4 | 20 | Pass | Pass | 67,532 | Review draft; prior blockers remain |
| SC | v3 | 29 | Pass | Pass | 99,386 | Review draft; prior blockers and Gmail size caution remain |

## RDD

Headline retained: **Make Every Space Count**.

Before: “Explore smart display and queue solutions for the season ahead.”

After: “From premium queue barriers to practical display essentials, discover smart solutions to keep your business organised and ready for the busy season ahead.”

The paragraph occupies two desktop lines with 24 px line spacing in the 544 px content column. The headline-to-copy padding was tightened from 12 px to 10 px. The orange accent, hero, first New Arrivals grid, all product markup, final CTA, and footer are otherwise unchanged. A whole-file preservation assertion confirmed that reversing only these two edits reproduces v3 exactly after newline normalization.

Relative HTML: `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-46-draft-v4.html`  
Absolute HTML: `C:\\Users\\Win11\\Desktop\\Klaviyo Campaign Email System\\Brands\\RDD\\Campaigns\\Weekly\\Draft\\RDD-2026-46-draft-v4.html`

## Safety Sector

The actual trust, compact support, and footer HTML from `SS-2026-39-draft-v6.html` was reused verbatim, together with its mobile `.trust-card` CSS. The restored trust headline is “Why Australian businesses trust Safety Sector”. No additional boxes or decorative borders were introduced.

The four reference benefits, warranty scope, returns period, customer count, delivery, and market experience are supported by the current [official homepage](https://www.safetysector.com.au/), [warranty page](https://www.safetysector.com.au/warranty/), and [returns page](https://www.safetysector.com.au/shipping-returns/). The warranty page limits the extended warranty to selected products; the restored headline retains “Up to”. The [contact page](https://www.safetysector.com.au/contact-us/) confirms 02 9790 2182, sales@safetysector.com.au, and the Padstow address.

Restored 28 × 28 px social icons are visible at both widths and link to:

- Facebook: https://www.facebook.com/safetysectorau/
- Instagram: https://www.instagram.com/safetysector.au/

Both social destinations and icon images passed HTTP verification. Privacy Policy returns HTTP 200; Unsubscribe retains the valid URL-only Klaviyo tag `{% unsubscribe_link %}`. Manage Preferences is absent. Runtime unsubscribe behavior requires Klaviyo rendering and was not clicked or used to unsubscribe anyone.

The hero and intro are unchanged. Both ten-product grids and the standalone final CTA are byte-for-byte unchanged after newline normalization. There is no Coming Soon content.

Relative HTML: `Brands/SS/Campaigns/Weekly/Draft/SS-2026-W46-draft-v4.html`  
Absolute HTML: `C:\\Users\\Win11\\Desktop\\Klaviyo Campaign Email System\\Brands\\SS\\Campaigns\\Weekly\\Draft\\SS-2026-W46-draft-v4.html`

## SectorCare

The built-in image editing tool refined the original v2 banner using the requested muted slate/gray-cyan palette and a much shallower layered bottom wave anchored to the canvas edge. Product arrangement, product colors, text wording, hierarchy, indoor setting, and proportions were visually compared with the original; no visible product-design or wording defect was found. AI editing is not a guarantee of pixel-for-pixel identity, and the banner remains subject to human visual review.

New local asset: `Image kit hosting/sc/hero-banners/SC-Nov10-New-Arrivals-Comfort-Support-v3.png`  
Public URL: https://ik.imagekit.io/5jjsemhse/sc/hero-banners/SC-Nov10-New-Arrivals-Comfort-Support-v3.png  
Source SHA-256: `881ecc5b8443a66a69f83dcd4f91eac5ca1905d0fc5220327fd0642205ee8c10`

The exact source hash was absent from the manifest before upload. The new upload is recorded in `config/imagekit-manifest.json` with that same source hash. HTTP 200 and image MIME type were verified; ImageKit delivers an optimized JPEG at 1670 × 941. The editor rounded the original 1671 px width by one pixel (0.06%); the original composition and email's 600 × 338 display geometry are retained. Historical v2 local and hosted assets are unchanged.

The complete below-hero eyebrow/headline/paragraph block was removed. The retained 28 px spacer now leads directly into THE RANGE / Explore what's new, without an empty intro container. All 29 product IDs, product markup, prices, images, descriptions, links, and order remain unchanged. The final four product IDs are 956, 1018, 1024, 960: `AMPVCBEI190`, `CSAL01BRO`, `SCAL03SIL`, `SSHSSBLA01`. Their prior `INTENTIONAL_REPEAT_APPROVED_BY_USER_FOR_DRAFT` status remains in force.

Relative HTML: `Brands/SC/Campaigns/Product Launch/Draft/SC-Nov10-New-Arrivals-draft-v3.html`  
Absolute HTML: `C:\\Users\\Win11\\Desktop\\Klaviyo Campaign Email System\\Brands\\SC\\Campaigns\\Product Launch\\Draft\\SC-Nov10-New-Arrivals-draft-v3.html`

## Verification and limits

- 22 + 20 + 29 = 71 retained placements, no product/order changes.
- RDD and SS: all 14 repository source validators pass. SC: 13 pass and the inherited Gmail-size caution remains; no source blocker.
- 166/166 distinct HTTPS links and images return HTTP 200; 80 unique image URLs return image MIME types.
- All six browser renders have scroll width equal to viewport width and zero broken images. Requested intros, footer, hero transition, CTAs, and final repeat placement were visually inspected.
- Full-page and focused PNG previews are saved beside each brand's new Review report. Browser evidence and all source hashes are in `Reports/November-10-2026-Final-Design-Refinements-qa.json`.
- Browser QA does not constitute Klaviyo/Gmail/Outlook/Apple Mail approval. No Klaviyo import, test send, live campaign write, Lark write, product catalog change, send, schedule, or publication occurred.

## Prior blockers carried forward

These are findings from the preceding QA, not a new stock/price audit. This design-only task deliberately preserves product values and selections.

- RDD: `SSFABDGAY` stock 5; `SSLORBLA` stock 5; `CABIN01BLA` stock 6. Calendar/editorial approval remains pending.
- SS: `TRARAM215105` stock 2; `MDRUB1` stock 10. W46 campaign/calendar identity and audience remain unresolved; the live `SS-2026-46` ID refers to a different date.
- SC: `COEGBLK` still displays AUD 6.95 against the previously verified live SC AUD 0.57 and needs commercial resolution. `WCP2` needs Bruce's promotional approval. `FSCDW01CHE` stock 6 and `FSCDW01BLU` stock 7 need send-time decisions.
- SC's 99,386-byte HTML remains close to Gmail's clip limit; recheck after any import or added markup.
- Human visual approval, final audience confirmation, fresh send-time inventory, and post-import email-client/clickability QA remain outstanding for all three.
