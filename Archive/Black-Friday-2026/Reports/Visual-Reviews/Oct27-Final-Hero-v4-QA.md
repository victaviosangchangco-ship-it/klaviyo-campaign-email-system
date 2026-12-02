# October 27 Final Hero v4 QA

**Status:** Complete for local creative review. Full browser and email-client rendering remains pending because the environment blocked local HTML navigation.

## Deliverables

### Safety Sector

- Master: `Image kit hosting/ss/oct27-2026/SS-Oct27-site-protection-access-control-hero-v4-product-composite-MASTER-1500x750.jpg`
- Email asset: `Image kit hosting/ss/oct27-2026/SS-Oct27-site-protection-access-control-hero-v4-product-composite-EMAIL-1200x600.jpg`
- HTML: `Brands/SS/Campaigns/Weekly/Draft/SS-Oct27-Weekly-Teaser-v4.html`
- Desktop hero preview: `Brands/SS/Campaigns/Weekly/Review/SS-Oct27-Weekly-Teaser-v4-hero-desktop-600.png`
- Mobile hero preview: `Brands/SS/Campaigns/Weekly/Review/SS-Oct27-Weekly-Teaser-v4-hero-mobile-375.png`

### Retail Display Direct

- Master: `Image kit hosting/rdd/oct27-2026/RDD-Oct27-cork-pin-boards-hero-v4-product-composite-MASTER-1500x750.jpg`
- Email asset: `Image kit hosting/rdd/oct27-2026/RDD-Oct27-cork-pin-boards-hero-v4-product-composite-EMAIL-1200x600.jpg`
- HTML: `Brands/RDD/Campaigns/Weekly/Draft/RDD-Oct27-Weekly-Teaser-v4.html`
- Desktop hero preview: `Brands/RDD/Campaigns/Weekly/Review/RDD-Oct27-Weekly-Teaser-v4-hero-desktop-600.png`
- Mobile hero preview: `Brands/RDD/Campaigns/Weekly/Review/RDD-Oct27-Weekly-Teaser-v4-hero-mobile-375.png`

## Product-image verification

- SS hero uses `CABL02` Cable Protector 2 Channel from the exact BigCommerce image URL retained in the verified v3 product card. The BF2026 workbook lists the SKU as normal stock with `Email Feature OK = Y`; its official product image and product page returned HTTP 200.
- RDD hero uses `COMB1290` Whiteboard & Corkboard 1200x900mm from the exact BigCommerce image URL retained in the verified v3 product card. The BF2026 workbook lists the SKU as normal stock with `Email Feature OK = Y`; its official product image and product page returned HTTP 200.
- Product pixels were composited deterministically. No product shape, colour, frame, channel, surface layout or functional detail was generated or reconstructed.
- No logo is embedded in either hero asset.

## Preservation and technical QA

- Both v4 drafts were created from v3. The v3 files were not edited.
- Content from the introduction section through the footer is unchanged in each campaign after line-ending normalization.
- Six product cards remain in each email.
- SS `CABL02` remains AUD $42.34.
- RDD `PIN1512GREY` remains AUD $227.70.
- Product images, product destinations, descriptions, footer links and BF teaser sections remain unchanged.
- New hero URLs are synchronized across the HTML background attribute, CSS background and Outlook VML fill.
- VML fallback dimensions are 600x300px with solid fallback colours.
- No BF percentage, code or offer appears in either hero.
- Live-link check: SS 21/21 HTTP URLs passed; RDD 23/23 HTTP URLs passed.
- Structural and brand-contract checks introduced no new non-pass findings versus v3. Existing v3 findings remain outside the authorized hero-only scope.

## Visual QA limitation

The 600px and 375px hero previews were generated from the exact final artwork and HTML copy, and were visually inspected for headline wrapping, CTA spacing, product visibility and overlap. They are design previews, not browser screenshots.

The environment rejected the temporary local preview server and blocked `file://` navigation in Chrome. Full-email browser screenshots therefore could not be produced without bypassing a security restriction. Outlook VML code was inspected, but Outlook was not run; no claim of full Outlook client testing is made.

No campaign was sent, scheduled, activated or synchronized to Klaviyo.
