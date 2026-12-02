# November 10, 2026 campaign revisions — final local QA report

Prepared: 2026-11-08  
Scope: local Draft revisions and QA only  
External writes: one authorized ImageKit upload for the exact SC banner; no Klaviyo, Lark, BigCommerce, send, schedule, publish, flow, form, popup, coupon, price, or inventory writes.

## Final output

| Brand | Planned products | Revised file | Hero hosted | SKU QA | Local visual QA | Readiness |
|---|---:|---|---|---|---|---|
| RDD | 22 | `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-46-draft-v3.html` | HTTP 200 image; exact configured RDD W46 URL | 22/22 current; 0 prior-week overlaps; three low-stock flags | 800/375 px pass; zero overflow | **NOT SEND-READY** — low stock, editorial/calendar approval, Klaviyo/client QA |
| SS | 20 | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-W46-draft-v3.html` | HTTP 200 image; exact configured SS W46 URL | 10 exact BF + 10 fresh weekly; 0 overlap | 800/375 px pass; zero overflow | **NOT SEND-READY** — ID/calendar mismatch, stock 2 item, no campaign/audience confirmation |
| SC | 29 | `Brands/SC/Campaigns/Product Launch/Draft/SC-Nov10-New-Arrivals-draft-v2.html` | Exact user source hosted; manifest hash match; HTTP 200 image | 29/29 current; four approved repeats; one price blocker | 800/375 px pass; zero overflow | **NOT SEND-READY** — `COEGBLK`, `WCP2`, low stock, Gmail-size caution |

## Cross-campaign QA

- Final placements: 71 (RDD 22 + SS 20 + SC 29)
- Product identities: 71/71 returned by current read-only BigCommerce checks
- Visibility/availability: 71/71 visible and available
- Displayed price comparison: 70/71 match current calculated price; the known `COEGBLK` discrepancy is the only failure
- Live links and images: 165 distinct HTTPS URLs checked, 165 returned HTTP 200
- Duplicate handling: no accidental within-template duplicate product IDs; the four SC repeats are deliberate campaign-history repeats and are marked `INTENTIONAL_REPEAT_APPROVED_BY_USER_FOR_DRAFT`
- RDD/SS October 27 and November 3 overlap in final weekly groups: 0
- Hero assets: all three return HTTP 200 image responses and are embedded by exact URL
- Desktop/mobile browser render: all three pass at 800 px and 375 px; scroll width equals viewport width in all six renders
- Client-level checks still required after user approval: Klaviyo Preview, test send, Gmail, Outlook desktop, Outlook web, Apple Mail, link tracking after import, and fresh send-time inventory.

## Awaiting approval

1. RDD low-stock decisions for `SSFABDGAY` (5), `SSLORBLA` (5), and `CABIN01BLA` (6), plus calendar/editorial owner approval.
2. SS campaign identifier/calendar resolution and low-stock decision for `TRARAM215105` (2).
3. SC commercial decision for `COEGBLK`, Bruce approval for `WCP2`, and low-stock decisions for `FSCDW01CHE` (6) and `FSCDW01BLU` (7).
4. Human visual approval and post-import email-client QA for every campaign.

