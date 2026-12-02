# SectorCare Weekly V3 source verification

**Status: BLOCKED before HTML authoring. No V3 preview has been created or validated.**

## Exact sources

- V5: `C:\Users\Win11\Desktop\Klaviyo Campaign Email System\Brands\SC\Campaigns\Black-Friday-2026\Draft\SC-BF2026-W45-Product-Discovery-draft-v5.html`
- V2: `C:\Users\Win11\Desktop\FRG Black Friday Campaign Previews\Revise\SC-Weekly-Products-V2.html`
- Both complete HTML documents inspected. V5 is 81,458 characters; V2 is 49,965 characters.

## Required information

Current SC New Product Launch Tracker or Vic Queue URL is required to verify S11 Done Date, S12 Email Prep, S13 Email Send and launch eligibility. The November 6 audit is historical; November 9 QA records later S12 changes, so it cannot prove current status. Lark authentication passed, but Drive listing returned missing-scope access denial. No scope changes or tracker edits attempted.

Browser connector reports host unavailable. Native Edge and Lark windows report minimized; launch_app did not restore Edge. Desktop 100% and 390px QA remain unperformed.

## Verified proposed allocation

- Featured: 10, `TSFAL01MSIL`, `TSFST01WHI`, `RLT02CHA`, `RLT03GRE`, `WAIR01BLA`, `SCAL36001SSIL`, `BTST01`, `CSW01MSIL`, `BQCALBRO`, `CALTR03BRO`. Each is SectorCare and Email Feature OK = Y in the approved workbook.
- Recommendations: 10, `BPUSS`, `LISBLU`, `TBABSORA`, `SCST36001WHI`, `CMAL02SSIL`, `FCTAL02`, `FWALWMSIL`, `CAL01BLA`, `SCAL03SSIL`, `SBAL02HDSSIL`. Six historical V5 recommendations plus four verified V2 picks replace the four products present in the November 10 draft.
- Main unique products: 20. No duplicate SKUs across the proposed sections.
- New candidates: 4, `RLT07WHI`, `UCD01`, `BWTA`, `COEGBLK`. Catalog verification passed; tracker eligibility is unverified. These are separate from the main count. No final new-products or total-campaign count is claimed.
- Main products present November 3: 16. Main products present in November 10 v5: 0. Exposure checks are against local source HTML; November 10 send status was not independently checked.
- New candidates appear in neither local November 3 nor November 10 HTML. This does not prove never-promoted status.

## Product findings

- COEGBLK is currently AUD $6.95 in both the SC catalog and its own storefront, with Add to Cart and stock 18. Earlier $0.57 defect no longer reproduced.
- UCD01 stock 2; BWTA stock 6. Flagged as low depth for future send review. No stock claims authored.
- RBHOWHI remains Safety Sector and excluded. SNAPA3AH and SNAPA4AH exist in the shared store but are brand 96/category 34, outside SC scope; excluded.
- All 24 proposed SC product pages return HTTP 200; exact page SKUs and prices match live catalog; all are visible, available and positively stocked.
- All 49 unique selected product/image/hero URLs return HTTP 200. The reference set of 50 URLs also returns HTTP 200, including privacy and social links.

## Design comparison and intended assembly

- V5 and V2 share the fluid 600px shell, MSO wrapper, left header, Poppins/Georgia typography, slate blue #465669, neutral backgrounds, two-column table cards and mobile stacking.
- V2 has 12 cards total, a NEW chip, 38px title region and 18px description region, a promotional middle introduction, reduced three-item trust strip and a different white footer.
- V5 has 10 featured plus 10 recommendations, four equal-width trust cards with monochrome glyph discs, support block and warm #f3f0eb footer with social, address, unsubscribe and privacy links. These exact structures will be reused.
- Preserve V2 approved hero URL. Its artwork depicts the toilet safety frame with large suction feet, not the rollator mislabeled as hero in V2 comments. TSFAL01MSIL is the matching verified catalog identity and proposed lead featured card and hero destination.
- Final order: header, existing hero, short weekly introduction, new arrivals, featured, recommendations, final CTA, V5 trust/support, compliance footer.
- V3 No Dash Policy, promotional-language removal, card height alignment, overflow and image-render QA remain pending because HTML has not been authored. Official product names retain exact punctuation.
- Contact details verified against https://sectorcare.com.au/contact-us/: sales@sectorcare.com.au, 02 9172 5607, 3 Wordie Place, Padstow NSW 2211.

## Preservation and boundaries

SHA-256 verified unchanged for V5 and all three V2 copies. Full hashes and live evidence are in the adjacent JSON. No Klaviyo, BigCommerce, Lark, ImageKit, countdown, RDD or SS changes. No publishing, sending, scheduling, git commit or push.

## Pending output paths

- `C:\Users\Win11\Desktop\FRG Black Friday Campaign Previews\Revise\SC-Weekly-Products-V3.html`
- `C:\Users\Win11\Desktop\SC-Weekly-Products-V3.html`
- `C:\Users\Win11\Desktop\Klaviyo Campaign Email System\Brands\SC\Campaigns\Black-Friday-2026\Draft\SC-2026-Weekly-Products-draft-v3.html`

No output copies exist from this task; matching V3 hashes cannot be reported.