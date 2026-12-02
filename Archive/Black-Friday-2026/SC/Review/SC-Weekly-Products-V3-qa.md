# SectorCare Weekly Products V3

**Local preview QA passed. No send approval, publishing, scheduling or external changes.**

This report supersedes the earlier blocked source-verification report. The supplied link was verified as New Product Launch Tracker, Launch Tracker table, Vic Queue view.

## Exact sources

- Historical V5: `C:\Users\Win11\Desktop\Klaviyo Campaign Email System\Brands\SC\Campaigns\Black-Friday-2026\Draft\SC-BF2026-W45-Product-Discovery-draft-v5.html`
- Preserved V2: `C:\Users\Win11\Desktop\FRG Black Friday Campaign Previews\Revise\SC-Weekly-Products-V2.html`
- Both complete documents inspected. V5 controls the shell, two-column card structure, typography, spacing, trust arrangement and compliance footer.

## Output copies

- `C:\Users\Win11\Desktop\Klaviyo Campaign Email System\Brands\SC\Campaigns\Black-Friday-2026\Draft\SC-2026-Weekly-Products-draft-v3.html`
- `C:\Users\Win11\Desktop\FRG Black Friday Campaign Previews\Revise\SC-Weekly-Products-V3.html`
- `C:\Users\Win11\Desktop\SC-Weekly-Products-V3.html`

All three copies are byte-identical, 91,232 bytes. SHA-256:

`4f849f3e0bbace11f31fab84e79e71b3d51e0d57a5c38661cff297c3fa5d7841`

## Product allocation

- New Product Arrivals: **4**, `RLT07WHI`, `UCD01`, `BWTA`, `COEGBLK`. Separate from the main count.
- Products Worth Exploring: **10**, `TSFAL01MSIL`, `TSFST01WHI`, `RLT02CHA`, `RLT03GRE`, `WAIR01BLA`, `SCAL36001SSIL`, `BTST01`, `CSW01MSIL`, `BQCALBRO`, `CALTR03BRO`. All ten are SectorCare with Email Feature OK = Y in the approved BF workbook.
- Weekly Recommendations: **10**, `BPUSS`, `LISBLU`, `TBABSORA`, `SCST36001WHI`, `CMAL02SSIL`, `FCTAL02`, `FWALWMSIL`, `CAL01BLA`, `SCAL03SSIL`, `SBAL02HDSSIL`. Six historical V5 recommendations plus four V2 recommendations avoid the four November 10 repeats.
- Main grid: **exactly 20 unique products**. Entire campaign: **24 unique products**, with no repeated SKU or product ID across sections.

## Launch tracker checks

| SKU | S11 Done Date, UTC | S11 | S12 Email Prep | S13 Email Send | In Vic Queue |
|---|---|---|---|---|---|
| UCD01 | 2026-09-17T13:12:41.000Z | Done | Empty | Empty | Yes |
| RLT07WHI | 2026-09-30T03:45:19.000Z | Done | Empty | Empty | Yes |
| BWTA | 2026-09-30T04:22:48.000Z | Done | Empty | Empty | Yes |
| COEGBLK | 2026-10-31T04:44:22.000Z | Done | Empty | Empty | Yes |

S11 Done Date is the tracker’s Modified Time field. No tracker fields were changed. All four have Ready S12 and Ready S13 = True and Next Owner = Marketing Team.

RBHOWHI remains excluded: authoritative catalog brand is Safety Sector. SNAPA3AH and SNAPA4AH remain excluded: they exist in shared catalog brand 96/category 34, outside SC scope. Their tracker Sector Care labels conflict with catalog classification and were not accepted as sufficient evidence.

## Product verification and exposure

Every selected product has an exact catalog SKU and official title, current price, live SectorCare product page, real catalog image, visible/available status and positive stock. All 24 product pages return HTTP 200 and their displayed SKU/price matches the catalog. All 28 final images return HTTP 200 with image content types. All 29 unique HTTPS link destinations pass; 57 total unique link/image resources pass. Mailto and telephone links match verified contact details. The unsubscribe merge tag is retained and resolves only in Klaviyo.

COEGBLK is verified at **AUD $6.95** on both current SC catalog and its own storefront, with stock 18. The earlier $0.57 mismatch no longer reproduces. Low stock: **UCD01 = 2**, **BWTA = 6**. These quantities are recorded for review and do not appear in customer copy.

| Section | Nov 3 source HTML | Nov 10 source HTML |
|---|---:|---:|
| New arrivals | 0 | 0 |
| Featured | 10 | 0 |
| Recommendations | 6 | 0 |

November 3 repeats are the ten featured products plus BPUSS, LISBLU, TBABSORA, SCST36001WHI, CMAL02SSIL and FCTAL02. The user did not prohibit November 3 repeats; they are explicitly recorded. All four November 10 recommendation products were replaced. These checks compare the exact local campaign HTML; live sending status was not separately audited. Earlier SC local drafts were checked for new-arrival exposure; only the EarlyAccess and prior REVISED working drafts contained RLT07WHI/UCD01/BWTA. No claim of never-promoted history is made.

## Design and copy QA

- Final order: SC header, unchanged approved V2 hero, short weekly introduction, new arrivals, featured, weekly recommendations, final CTA, V5 trust/support, compliance footer.
- Hero artwork and URL preserved. Its matching product is TSFAL01MSIL, now the hero destination and first featured card. The V2 comment identifying RLT07WHI as hero was inaccurate.
- V5 two-column table card hierarchy retained. All cards use full exact catalog titles, original Poppins/Arial and Georgia stacks, slate blue #465669, neutral colours and 246px square catalog imagery without distortion.
- Uniform desktop title and description reservations are 54px and 32px. Card widths and heights are consistent. Price buttons remain compact centred tables with at least 44px tap height. Mobile cells reset their fixed heights and stack.
- V5 four-card trust section matches after whitespace normalization and Australia-Wide → Australia Wide copy normalization. Footer is identical to V5 after whitespace normalization. Contact details verified against https://sectorcare.com.au/contact-us/.
- Black Friday, Cyber Monday, countdown, urgency, Early Access and discount-code language: absent from customer copy.
- No Dash Policy: passed for authored customer-facing copy. Exact official product names retain their verified hyphens/en dashes. No customer-facing internal labels or provisional badges.
- Table, row, cell and anchor counts balance. No empty/nested anchors, tables inside anchors, placeholder links or hidden links. Functional MSO and non-MSO conditionals retained.

## Rendering QA

| Check | Desktop | Mobile |
|---|---|---|
| Viewport | 1440px | 390px |
| Zoom / visual scale | 100% / 1.0 | 100% / 1.0 |
| Email container | 600px | 390px |
| Product layout | Two columns | One column |
| Product cards | 24 | 24 |
| Broken images | 0 | 0 |
| Horizontal overflow | None | None |
| Title clipping | None | None |
| Final CTA and footer | Visible | Visible |

Desktop cards measure 284 × 447px, including outer cell padding, uniformly across all rows. Images retain square proportions. The isolated Chromium process initially needed execution escalation; it then ran successfully. Screenshots and full metrics are in `Previews/SC-Weekly-Products-V3/`. Visual inspection covered the top, main grid, CTA, trust and footer. Local browser QA only, no Klaviyo import or email-client send tests.

## Preservation and scope

V5 and all three original V2 copies are unchanged by SHA-256. The two requested Desktop files and the versioned repository Draft have matching SHA-256 hashes, read back after copying. No existing HTML was deleted or overwritten except the newly authored V3 draft during its own QA iteration.

No RDD/SS, Python countdown, Klaviyo, BigCommerce, Lark, ImageKit, git commit/push or publishing operations were performed. No email was sent or scheduled.

Evidence: `SC-Weekly-Products-V3-qa.json`, `SC-Weekly-Products-V3-copy-hashes.json`, and `Previews/SC-Weekly-Products-V3/render-metrics.json`.