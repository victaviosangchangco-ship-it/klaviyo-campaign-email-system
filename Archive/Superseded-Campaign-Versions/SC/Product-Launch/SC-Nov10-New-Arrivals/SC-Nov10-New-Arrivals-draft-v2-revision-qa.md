# SectorCare November 10 New Arrivals revision QA — draft v2

Date checked: 2026-11-08 (Asia/Manila)  
Campaign date: 2026-11-10 AEDT  
Status: **LOCAL DRAFT — NOT SEND-READY**

## Banner identity and hosting

- Exact user source: `C:\Users\Win11\Downloads\Comfort & Support_ New Care Essentials.png`
- Preserved hosting source: `Image kit hosting/sc/hero-banners/SC-Nov10-New-Arrivals-Comfort-Support-v2.png`
- Original dimensions/size/hash: 1671 × 941 / 1,782,084 bytes / `9af26af6d98ea86d8ca57cbff8d4d7592e9af0bef2760de23550acea28da1f26`
- ImageKit URL: `https://ik.imagekit.io/5jjsemhse/sc/hero-banners/SC-Nov10-New-Arrivals-Comfort-Support-v2.png`
- The manifest content hash and local hosted-source hash exactly match the attachment.
- Delivery check: HTTP 200, actual image response (`image/jpeg` after ImageKit delivery optimization), 1671 × 941, embedded in the revised HTML.
- The historical banner was not overwritten.

## Previous versus revised HTML

- Previous: `SC-Nov10-New-Arrivals-draft-v1.html` — 101,590 bytes / `02a24d1c4010cab23963bcc075b1f9f3b29107cf514123745fb827bd52a45b2e`
- Revised: `SC-Nov10-New-Arrivals-draft-v2.html` — 100,112 bytes / `47336193e7b541a6fda4135a1fafe90e824c9dd0371790749028711300c08109`
- The first 25 products remain in their original sequence.
- The four authorized repeats are appended after product 25 under `MORE NEW ARRIVALS` in the requested two-by-two order.
- No Black Friday wording is present.

## Final 29-product placement

### Existing sequence — positions 1–25

`TCHYEL`, `TCMYEL`, `RLT08BLA`, `RLT07FTWHI`, `WCP2`, `FSCDW01CHE`, `FSCDW01BLU`, `KHALPUBLA`, `RLT07CHA`, `SCMIPVCBLA42`, `BBWSBLU`, `BBDSTELBLU`, `BBCLHGRY`, `HBLR02BLU`, `SFSGRY`, `HBLR01BLU`, `COEGBLK`, `KCBLK`, `KCBLU`, `KCPINK`, `KCYEL`, `DLS01`, `UCD02`, `TCB01BLU`, `TCB02BLU`

### More New Arrivals — positions 26–29

| Position | SKU | Live price | Stock | QA manifest status |
|---:|---|---:|---:|---|
| 26 | `AMPVCBEI190` | AUD 88.50 | 17 | `INTENTIONAL_REPEAT_APPROVED_BY_USER_FOR_DRAFT` |
| 27 | `CSAL01BRO` | AUD 34.95 | 97 | `INTENTIONAL_REPEAT_APPROVED_BY_USER_FOR_DRAFT` |
| 28 | `SCAL03SIL` | AUD 61.10 | 47 | `INTENTIONAL_REPEAT_APPROVED_BY_USER_FOR_DRAFT` |
| 29 | `SSHSSBLA01` | AUD 85.00 | 17 | `INTENTIONAL_REPEAT_APPROVED_BY_USER_FOR_DRAFT` |

The four repeat cards use the current catalog title, product image, SectorCare URL, price, and live availability.

## Commercial and inventory findings

- `COEGBLK`: live SectorCare calculated price remains AUD 0.57 while the draft displays AUD 6.95. The AUD 6.95 value must not be treated as approved and the AUD 0.57 catalog value must not be silently promoted. Commercial owner/catalog correction is required before send.
- `WCP2`: live at AUD 143.99, visible, available, stock 26. Bruce's prior wheelchair/scooter promotional restriction remains unresolved; explicit approval is required.
- `FSCDW01CHE`: stock 6.
- `FSCDW01BLU`: stock 7.
- All other placements are visible, available, and currently in stock.

## QA evidence

- Product count: 29 unique SKUs and product IDs
- Catalog: 29/29 visible, available, and purchasable
- Price comparison: 28/29 match; only `COEGBLK` is intentionally left unresolved and reported above
- Live URL check: included in combined 165/165 HTTP 200 result
- Source validators: 13 pass, 1 size warning; no blocker
- Gmail size: 100,112 bytes, under the 104,448-byte hard limit but above the validator's 90% caution threshold
- `unsubscribe_link`: present once
- Desktop render: 800 px viewport, 800 px scroll width, no overflow
- Mobile render: 375 px viewport, 375 px scroll width, no overflow
- Screenshots: `SC-Nov10-New-Arrivals-draft-v2-desktop.png`, `SC-Nov10-New-Arrivals-draft-v2-mobile.png`

## Approval blockers

- Resolve/approve the `COEGBLK` price discrepancy.
- Obtain Bruce's explicit approval for `WCP2`.
- Decide whether the two low-stock rollators remain appropriate at send time.
- SC remains close to Gmail's clipping ceiling; any later Klaviyo-added markup requires a fresh byte check.
- Final Klaviyo Preview, test send, Gmail/Outlook/Apple Mail checks, audience confirmation, and human visual approval remain outstanding. No Klaviyo write was made.

