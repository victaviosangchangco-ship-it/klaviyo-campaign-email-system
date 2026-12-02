# SS BF2026 Early Access v4 — SKU Reconciliation

**Campaign:** Safety Sector Black Friday 2026 — 21 November customer early access  
**Workbook:** `C:\Users\Win11\Downloads\BF2026SKUlist (2).xlsx`  
**Workbook data date:** 19 October 2026  
**Playbook:** `C:\Users\Win11\Downloads\Black Friday 2026 Playbook.pdf` — v2.1

## Workbook coverage

Both visible worksheets were read completely:

- `Notes` — 11 populated rows
- `SKU List` — 330 product rows plus the header, columns A:I

The Notes sheet states that code products use `Email 15% Code = Y`, email-feature products use `Email Feature OK = Y`, and the stock figures are based on Padstow + CSG NetSuite on-hand quantities as at 19 October 2026. It also states that this historical stock snapshot cannot replace the pre-send stock check.

## Safety Sector reconciliation

Strict feature-and-offer filter:

```text
Site = SS
Stock Status = Normal
Email 15% Code = Y
Email Feature OK = Y
```

| SS grouping | Recalculated | Expected | Result |
|---|---:|---:|---|
| Total SS SKUs | 125 | 125 | Match |
| Code + email feature (`Y / Y`) | 67 | 67 | Match |
| Email feature only (`N / Y`) | 37 | 37 | Match |
| Code only (`Y / N`) | 21 | 21 | Match |
| Non-Normal stock rows | 0 | 0 | Match |
| Duplicate SS SKUs | 0 | 0 | Match |

No discrepancy was found.

## Candidate verification

All six user-supplied candidates pass the strict workbook filter. Product-page titles, canonical URLs, current page availability and hero images were verified directly against the official Safety Sector website on 19 October 2026.

| SKU | Workbook description | Workbook on hand* | Official page title | Current page | Canonical URL |
|---|---|---:|---|---|---|
| `BSMYEL140` | Surface Mounted Parking Bollard 1200mm | 239 | Surface Mounted Parking Bollard 140mm x 1200mm | In Stock | https://www.safetysector.com.au/Parking-bollard-for-sale-Sydney/ |
| `RUBSPEHP2535` | RUBBER Speed Hump Heavy Duty- 250mm Module | 382 | Rubber Speed Hump- 250mm Module | In Stock | https://www.safetysector.com.au/rubber-speed-hump/ |
| `CABL03` | Cable Protector 5 channel | 40 | Cable Protector 5 channel | In Stock | https://www.safetysector.com.au/cable-protector-5-channel/ |
| `EXPBAR01RW` | Expandable Barrier 3000x950mm Red and White | 25 | Expandable Safety Barrier 3 Metre | In Stock | https://www.safetysector.com.au/expandable-safety-barrier/ |
| `WHEST165010` | Rubber Wheelstop 1650x150x100mm Australian Compliance | 102 | Rubber Wheel Stop 1650mm | In Stock | https://www.safetysector.com.au/rubber-wheel-stop-1650mm/ |
| `MIR450AC` | Safety Convex Mirror Outdoor/Indoor 450mm | 50 | Safety Convex Mirror Outdoor/Indoor 450mm | In Stock | https://www.safetysector.com.au/safety-convex-mirror-outdoor-indoor-450mm/ |

\* Workbook quantities are the 19 October snapshot and are not treated as live November stock.

## Campaign use and approval status

- The six candidates appear as provisional featured essentials in v4 because they satisfy every workbook eligibility gate and their exact official images, SKUs and links were verified.
- No prices, additional discounts, product specifications or product-specific warranties were added.
- `SSEARLY26` is labelled as a proposed code whose activation remains pending.
- The hero/product selection is not treated as Bruce-approved. Send approval remains blocked until the selected products are submitted to Bruce for the required 20 November stock check.
- If any selected product is low or unavailable at that check, it must be replaced with another row that still passes all four strict filters and then reverified on the official site.

