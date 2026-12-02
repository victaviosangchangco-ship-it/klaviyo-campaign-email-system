# RDD November 30 Cyber Monday: V7 design and product grid correction

29 November 2026. Draft only, unscheduled, **REVIEW ONLY**. Nothing was sent or scheduled.

## Source version check

| Item | Result |
| --- | --- |
| Latest authoritative HTML | `RDD-Nov30-CyberMonday-ORIGINAL-HERO-V6.html` (last modified 19:04 local on 29 Nov) |
| Klaviyo draft before this change | Template `TutUqE`, updated 29 Nov 11:05 UTC. Its 20 SKUs, order, headings and first product were **identical to V6** |
| Your screenshot | Showed "Last Chance Picks", an "ENDS TOMORROW" badge and the Corkboard first. That state matches no local file and not the live draft. "Last Chance Picks" exists only in the older FINAL-REVIEW file, which has the Bulletin Board first. It is most likely a stale or cached editor view. Reopen the draft in Klaviyo and refresh to confirm |
| Resolution | V7 built from V6, then synced to the same draft |

## What V7 changes

- Section header A: **Fresh Picks for Your Business**, description "Explore retail displays, workspace essentials and practical business solutions.", right-aligned orange pill **FRESH PICKS** (white uppercase). Light neutral panel, charcoal heading, smaller grey description.
- 15 previously unfeatured products in that grid, **CABIN01BLA first**.
- New section B: **Weekly Recommendations**, "Practical favourites for your retail and workspace needs.", light neutral panel with an orange accent bar, no badge. Holds the 5 repeated SKUs: 83103, CSRA3P, 86112, OBH2, OBHA5.
- Odd final card centred in both grids (grid contract rule 5: `colspan="2"` plus one-column nested table). Stacks at full width on mobile.
- Hero link changed from the all-products page to `/mobile-pedestal-cabinet-3-drawer/`, the same URL as product card 1. Hero image is the unchanged ImageKit asset.
- Everything else is unchanged: introduction, RDD logo, product card design, RDDBF26, 15% off eligible products, expiry text, subject, preheader, footer, unsubscribe.

## Product verification (live, read-only, 29 Nov)

All 20 SKUs: visible, available, BigCommerce price equals email price, product page HTTP 200, image HTTP 200 image/jpeg. All 20 are in both the condition and action filters of promotion 101 (RDDBF26, ENABLED, ends 2026-12-01T12:59:59Z which is 1 Dec 11:59 PM AEDT).

**CABIN01BLA** (product 1342): $200.15, official image 3098, BigCommerce catalog stock **4 units, LOW STOCK**. NetSuite Padstow and CSG stock is **not verified**. Hero artwork visually matches this product (black three drawer mobile pedestal with lock).

## Freshness

| Basis | Fresh | Repeated |
| --- | --- | --- |
| Actual sent 21 Nov (both), 24 Nov and 27 Nov | **15 of 20 = 75%** | 5 (83103, CSRA3P, 86112, OBH2, OBHA5) |
| Same window plus 17 Nov weekly preview (supporting context) | 10 of 20 = 50% | PSW100WF43, WB96, WB1290, COMB1290, GBB96 also appeared on 17 Nov |

CABIN01BLA, IDNB4, SSDDA06, SNAPA4, IDNB8BLA, IDNB6BLA, SSDFR, SNAPA2BLACKA, CORK96 and 60101DL appear in none of those sends.

## Klaviyo synchronization

Campaign `01M8JZ6NYZ1MPJ1ES6RXW6W20J`, message `01M8JZ6NZBNSECS98GPTDPE37W`. Existing standalone template `VRe7ad` updated in place (no new template, no new campaign), assigned to the existing message; Klaviyo cloned it as `XpBWGH` (57,980 bytes). Readback:

- Status Draft; `scheduled_at` and `send_time` null.
- Audiences (include `TikLgF`, exclude `XYFRUs` seven-day purchaser), Smart Sending, tracking options, subject, preheader, sender, reply-to: all identical to the pre-change readback.
- 20 unique cards, order identical to V7; href, image, price and name for every card match V7 and the live data (0 mismatches).
- 15 fresh cards sit under the Fresh Picks heading and pill, 5 under Weekly Recommendations (no pill). Old "Last Chance Picks" text, "Ends Tomorrow" badge and old description absent.
- Hero href equals card 1 href. RDDBF26, 15% text, unsubscribe tag, privacy link, footer present. No visible em or en dashes. No localhost references.
- Edge render of the Klaviyo-held HTML at 320, 375, 414 and 700 px: 20 cards, no horizontal overflow, no broken images.

Klaviyo normalizes attribute order and CSS formatting; content is unchanged.

Backups of the pre-change draft HTML and settings: `Draft/_backups/2026-11-29-pre-v7/`.

## Outstanding before any send

1. Padstow and CSG stock confirmation (CABIN01BLA has 4 catalog units; if the combined warehouse total is 3 or fewer, replace the hero and art).
2. 13 Nov v2 and 19 Nov v3 master SKU lists were not available. Only the 19 Oct list was used, so current master authorization is open.
3. Real email client testing (Outlook, Gmail web and mobile, Apple Mail). Only Edge was used.
4. Confirm the stale screenshot in the Klaviyo editor.
5. Separate human send approval. The 7-day purchaser exclusion is dynamic; the Placed Order metric source was verified earlier and not changed.
6. Audience estimate and the unchanged "hello@" sender with no separate Reply-To were carried over unchanged.
