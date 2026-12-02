# Responsive and Content QA Report

## Render matrix

| Brand | Width | Full-page height | Images | Broken images | Overflow | Preview |
|---|---:|---:|---:|---:|---|---|
| RDD | 600px | 5571px | 46 | 0 | PASS | Brands/RDD/Campaigns/Black-Friday-2026/Review/Previews/RDD-BF2026-W45-600px.png |
| RDD | 375px | 8266px | 46 | 0 | PASS | Brands/RDD/Campaigns/Black-Friday-2026/Review/Previews/RDD-BF2026-W45-375px.png |
| RDD | 320px | 8392px | 46 | 0 | PASS | Brands/RDD/Campaigns/Black-Friday-2026/Review/Previews/RDD-BF2026-W45-320px.png |
| SS | 600px | 4992px | 25 | 0 | PASS | Brands/SS/Campaigns/Black-Friday-2026/Review/Previews/SS-BF2026-W45-600px.png |
| SS | 375px | 6269px | 25 | 0 | PASS | Brands/SS/Campaigns/Black-Friday-2026/Review/Previews/SS-BF2026-W45-375px.png |
| SS | 320px | 6284px | 25 | 0 | PASS | Brands/SS/Campaigns/Black-Friday-2026/Review/Previews/SS-BF2026-W45-320px.png |

## Automated content and structural checks

| Check | RDD | SS |
|---|---|---|
| Product cards | 20 PASS | 20 PASS |
| Grid counts | 10 + 10 PASS | 10 + 10 PASS |
| October 27 exact SKU repeats | 0 PASS | 0 PASS |
| Internal duplicate SKUs | 0 PASS | 0 PASS |
| Product/image URL checks | 40/40 PASS | 40/40 PASS |
| Banner/support destinations | HTTP 200 | HTTP 200 |
| ImageKit banner delivery | 2/2 PASS | 2/2 PASS |
| Structural validators | 0 blockers, 0 warnings | 0 blockers, 0 warnings |
| Header preserved from launched source | Byte-identical PASS | Byte-identical PASS |
| Trust/footer preserved from launched source | Byte-identical PASS | Byte-identical PASS |
| Forbidden discount/live-sale copy | 0 hits PASS | 0 hits PASS |
| Klaviyo variables/legal links | Preserved PASS | Preserved PASS |

Local browser QA covers Chrome rendering at the required widths. It does not replace a future controlled Klaviyo preview-send or external Outlook/Litmus matrix, which remains outside this local-only request.
