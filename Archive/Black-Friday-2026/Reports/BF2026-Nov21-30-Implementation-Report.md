# BF2026 — Nov 21–30 banner integration, ImageKit hosting & HTML rebuild — implementation report

Generated 2026-11-20T13:36:11.592Z. **Local development only.** Nothing was synced to Klaviyo, scheduled or sent. No Lark, BigCommerce, SKU-list or git changes.

## A. Banner hosting (ImageKit)

Every banner: original kept untouched in `Brands/<BRAND>/Banners/...`; a 1200px-wide JPG (email-safe: Outlook desktop does not render WebP) and a copy of the original file were uploaded with the existing `Scripts/imagekit-upload.js`. All 24 URLs independently re-fetched: HTTP 200, image content-type, expected dimensions (1200×675/676 for the email JPG; 1671–1672×941 for the originals). ImageKit re-encodes on delivery (served files are somewhat smaller than the uploaded ones); a visual spot-check of the hosted SC and RDD banners showed no visible loss. All banners are 16:9 and scale fluidly (600px → 338px tall; 375px → 211px) with no distortion.

| Brand | Date | Source banner (untouched) | ImageKit URL used in HTML | Verification |
|---|---|---|---|---|
| RDD | 2026-11-21 (early access past customers) | `Nov 21 Early Access.webp` | https://ik.imagekit.io/5jjsemhse/rdd/black-friday-2026/2026-11-21/rdd-bf2026-2026-11-21-early-access-past-customers-email-1200.jpg | 200 image/jpeg 1200x676 125KB |
| RDD | 2026-11-21 (bf preview other subscribers) | `Nov 21 Other Subscribers.webp` | https://ik.imagekit.io/5jjsemhse/rdd/black-friday-2026/2026-11-21/rdd-bf2026-2026-11-21-bf-preview-other-subscribers-email-1200.jpg | 200 image/jpeg 1200x676 71KB |
| RDD | 2026-11-24 (main bf) | `Nov 24.png` | https://ik.imagekit.io/5jjsemhse/rdd/black-friday-2026/2026-11-24/rdd-bf2026-2026-11-24-main-bf-email-1200.jpg | 200 image/jpeg 1200x675 149KB |
| RDD | 2026-11-27 (bf reminder) | `Nov 27.webp` | https://ik.imagekit.io/5jjsemhse/rdd/black-friday-2026/2026-11-27/rdd-bf2026-2026-11-27-bf-reminder-email-1200.jpg | 200 image/jpeg 1200x675 109KB |
| RDD | 2026-11-30 (cyber monday last chance) | `Cyber Monday Workspace Storage Essentials Nov 30.webp` | https://ik.imagekit.io/5jjsemhse/rdd/black-friday-2026/2026-11-30/rdd-bf2026-2026-11-30-cyber-monday-last-chance-email-1200.jpg | 200 image/jpeg 1200x675 118KB |
| SS | 2026-11-21 (early access past customers) | `Black Friday Safety Gate Early Access Nov21.webp` | https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/2026-11-21/ss-bf2026-2026-11-21-early-access-past-customers-email-1200.jpg | 200 image/jpeg 1200x675 150KB |
| SS | 2026-11-21 (bf preview other subscribers) | `Nov 21 Other Subscribers.webp` | https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/2026-11-21/ss-bf2026-2026-11-21-bf-preview-other-subscribers-email-1200.jpg | 200 image/jpeg 1200x676 118KB |
| SS | 2026-11-24 (main bf) | `Black Friday Access Solutions Nov 24.webp` | https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/2026-11-24/ss-bf2026-2026-11-24-main-bf-email-1200.jpg | 200 image/jpeg 1200x675 150KB |
| SS | 2026-11-27 (bf reminder) | `Site Access Solutions Banner Nov 27.webp` | https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/2026-11-27/ss-bf2026-2026-11-27-bf-reminder-email-1200.jpg | 200 image/jpeg 1200x675 149KB |
| SS | 2026-11-30 (last chance) | `Industrial Wheel Chock Cyber Monday Banner Nov 30.webp` | https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/2026-11-30/ss-bf2026-2026-11-30-last-chance-email-1200.jpg | 200 image/jpeg 1200x675 169KB |
| SC | 2026-11-21 (early access past customers) | `Early Access Care Essentials Nov 21).webp` | https://ik.imagekit.io/5jjsemhse/sc/black-friday-2026/2026-11-21/sc-bf2026-2026-11-21-early-access-past-customers-email-1200.jpg | 200 image/jpeg 1200x675 114KB |
| SC | 2026-11-21 (bf preview other subscribers) | `Black Friday Support Every Step Preview Nov 21.webp` | https://ik.imagekit.io/5jjsemhse/sc/black-friday-2026/2026-11-21/sc-bf2026-2026-11-21-bf-preview-other-subscribers-email-1200.jpg | 200 image/jpeg 1200x675 128KB |

Original-format copies are at the same folders with a `-source` suffix.

**Still not supplied (reported, nothing substituted):** SC Nov 24 and SC Nov 30. The SC Nov 21 Preview banner (`Black Friday Support Every Step Preview Nov 21.webp`, supplied the evening of 2026-11-20) is hosted and integrated. The SC Early Access banner prints the past-customers-only code `SCEARLY26`, so it was never used for the Preview. There is no SC Nov 27 banner or campaign (Playbook: no SC send on 27 Nov) and none was created.

## B. Updated campaign HTML (14 variants)

Pre-edit copies: `<Brand>/Campaigns/Black-Friday-2026/Draft/_backups/2026-11-20-pre-banner-20products/`. Files were edited in place (existing REVISED names). RDD/SS kept their approved structure, copy, header, CTA, trust strip and footer; the hero placeholder and the product grid were replaced and draft-only text removed. SC was rebuilt from the approved weekly reference blocks.

| Brand | Campaign | Final HTML path | Banner integrated | Products | QA |
|---|---|---|---|---|---|
| RDD | Nov 21 Early Access (past customers) | `Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-BF2026-Nov21-EarlyAccess-Customers-REVISED.html` | yes | 20/20 | PASS |
| RDD | Nov 21 BF Preview (other subscribers) | `Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-BF2026-Nov21-Preview-Subscribers-REVISED.html` | yes | 20/20 | PASS |
| RDD | Nov 24 Main BF | `Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-BF2026-Nov24-BFWeek-REVISED.html` | yes | 20/20 | PASS |
| RDD | Nov 27 BF Reminder | `Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-BF2026-Nov27-BlackFriday-REVISED.html` | yes | 20/20 | PASS |
| RDD | Nov 30 Cyber Monday / Last Chance | `Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-BF2026-Nov30-CyberMonday-REVISED.html` | yes | 20/20 | PASS |
| SS | Nov 21 Early Access (past customers) | `Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-BF2026-Nov21-REVISED.html` | yes | 20/20 | PASS |
| SS | Nov 21 BF Preview (other subscribers) | `Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-BF2026-Nov21-Preview-Subscribers-REVISED.html` | yes | 20/20 | PASS |
| SS | Nov 24 Main BF | `Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-BF2026-Nov24-REVISED.html` | yes | 20/20 | PASS |
| SS | Nov 27 BF Reminder | `Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-BF2026-Nov27-REVISED.html` | yes | 20/20 | PASS |
| SS | Nov 30 Last Chance | `Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-BF2026-Nov30-REVISED.html` | yes | 20/20 | PASS |
| SC | Nov 21 Early Access (past customers) | `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-Nov21-EarlyAccess-PastCustomers-REVISED.html` | yes | 20/20 | PASS |
| SC | Nov 21 Gift Guide Preview (other subscribers) | `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-Nov21-GiftGuide-Preview-Subscribers-REVISED.html` | yes | 20/20 | PASS |
| SC | Nov 24 BF Gift Guide | `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-Nov24-GiftGuide-BFWeek-REVISED.html` | **NO — banner not supplied (marked placeholder)** | 20/20 | PASS |
| SC | Nov 30 Gentle Last Chance | `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-Nov30-GentleReminder-REVISED.html` | **NO — banner not supplied (marked placeholder)** | 20/20 | PASS |

QA run (`Build-Scripts/bf-qa.js`): balanced tables/rows/cells; no local/localhost paths; all URLs https; **316 unique image/page/link URLs re-checked live: 0 non-200**; exactly 20 unique `data-sku` cards per email and they equal the selection file; no price under $10; correct code for the audience (Early Access: EARLY code only and 21–22 Nov; Preview: BF code with "23 November / not active yet"; Nov 24/27: BF code through 1 December; Nov 30: "ends tomorrow, 1 December"); no 5%/automatic-discount, welcome-offer or Stack wording; Klaviyo `{% unsubscribe_link %}` and privacy link present; no horizontal overflow at 700px or 375px; no broken images; hero aspect preserved. Renders: `Reports/Visual-Reviews/BF-Nov21-30/<KEY>-desktop-700.png` and `-mobile-375.png`.

## C. Product audit

Full per-email SKU tables, price source, live-stock figures and every excluded SKU with its reason: `Reports/BF2026-Nov21-30-Product-Selection.md`. Summary: all 14 emails reach 20 verified eligible products (RDD pool 79, SS 55, SC 35 after live checks). Because the pools are smaller than emails × 20, some products repeat **across** dates (RDD: 23 of 61 distinct products appear in more than one email; SS: 29 of 47 distinct products appear in more than one email; SC: 26 of 35 distinct products appear in more than one email); none repeats within an email. Live BigCommerce stock had already fallen below the Oct 19 SKU-list figures for many SKUs (52 RDD, 12 SS, 8 SC list-qualified SKUs excluded).

## D. SectorCare design report

**Differences found in the previous SC BF drafts vs `SC-2026-Weekly-Products-draft-v3.html`:** 8–12 product cards (reference 24); no trust strip; contact/footer block different and the registered address line `3 Wordie Place, Padstow NSW 2211` missing; placeholder hero text; separate ad-hoc section styles; descriptor lines written by hand (not from data). **Corrected:** all four are now generated from the reference's own header, hero, intro, section-heading, 2-up card (246px image, fixed-height name/description regions, slate `#465669` price button), CTA, trust strip and footer/contact blocks — same 600px container, Poppins/Georgia type, off-white `#e7e3db`/`#f5f3ef` palette, Klaviyo unsubscribe variable and verified business details. **Preserved:** logo header, approved SC EA banner (unaltered), no countdown, no dark Black Friday styling, no floating images. Card descriptor lines are the product's real BigCommerce category (nothing invented).

**Content differences:** Nov 21 EA — thank-you tone, `SCEARLY26`, valid 21–22 Nov (past customers); Nov 21 Preview — gift-guide preview, `SCBF26` shown as "Coming on 23 November / not active yet"; Nov 24 — BF gift guide, `SCBF26` valid 23 Nov–1 Dec; Nov 30 — gentle reminder, `SCBF26` ends 1 Dec 11:59pm AEDT, no urgency language. Each has its own headline, intro, offer panel and its own 20-product set (two even sections: Walking & Mobility / Bathroom, Toilet & Bedroom); Infinity scooters/electric wheelchairs excluded; at most one manual wheelchair per email.

## E. Final status

| Campaign | Status |
|---|---|
| RDD Nov 21 Early Access (past customers) | LOCAL HTML READY FOR REVIEW |
| RDD Nov 21 BF Preview (other subscribers) | LOCAL HTML READY FOR REVIEW (banner features projector screens, live stock 4 and 8 — below feature threshold; see issue 2) |
| RDD Nov 24 Main BF | LOCAL HTML READY FOR REVIEW |
| RDD Nov 27 BF Reminder | LOCAL HTML READY FOR REVIEW |
| RDD Nov 30 Cyber Monday / Last Chance | LOCAL HTML READY FOR REVIEW (banner features the Mobile Pedestal Cabinet, live stock 4 — below feature threshold; see issue 2) |
| SS Nov 21 Early Access (past customers) | LOCAL HTML READY FOR REVIEW |
| SS Nov 21 BF Preview (other subscribers) | LOCAL HTML READY FOR REVIEW |
| SS Nov 24 Main BF | LOCAL HTML READY FOR REVIEW |
| SS Nov 27 BF Reminder | LOCAL HTML READY FOR REVIEW |
| SS Nov 30 Last Chance | LOCAL HTML READY FOR REVIEW |
| SC Nov 21 Early Access (past customers) | LOCAL HTML READY FOR REVIEW |
| SC Nov 21 Gift Guide Preview (other subscribers) | LOCAL HTML READY FOR REVIEW (banner integrated 2026-11-20; see issue 3) |
| SC Nov 24 BF Gift Guide | INCOMPLETE — NEEDS FIX (SC banner not supplied) |
| SC Nov 30 Gentle Last Chance | INCOMPLETE — NEEDS FIX (SC banner not supplied) |

### Issues needing your decision

1. **SKU list is stale.** The only list in the repo is dated 19 Oct (v1). The v2 (13 Nov) / v3 (19 Nov) lists are not here. Live BigCommerce stock was used to compensate, but eligibility flags may differ in v3. Drop the new file into `SKU-Lists/` and re-run `bf-fetch-live-products.js`, `bf-select-products.js`, `bf-build-emails.js`, `bf-qa.js` (all idempotent).
2. **Banner products below the feature threshold.** RDD Nov 21 Preview banner shows a pull-up/wall projector screen (PSF100WF169 live stock 4; PSW100WF43 stock 8) and the RDD Nov 30 banner shows the Mobile Pedestal Cabinet (CABIN01BLA stock 4). Under the SKU-list rule (9 or fewer = do not feature) they are not in those emails, so the banner and the products below it do not match. Banners were not altered.
3. **Banner copy vs Playbook.** RDD and SS Nov 21 *Preview* banners show "15% OFF / USE CODE" with no start date; the HTML directly under the hero states the code is not active until 23 November. The SC Early Access banner prints `SCEARLY26` and also mentions "other subscribers". The SC Nov 21 Preview banner is on-message (15% OFF, `SCBF26`, "Valid from 23 Nov"), but the decal on the rollator frame in the artwork reads "SeeterCere" instead of "SectorCare" (garbled AI text, visible at full size). It was not altered; consider regenerating it. SS Nov 30 banner says "Cyber Monday" (Playbook: Last Chance); the HTML copy says final chance / ends tomorrow.
4. **SC: 2 banners still missing** (Nov 24, Nov 30). Those HTML files carry a clearly marked placeholder and must not be used until the banners are supplied.
5. **Existing "all in stock" / "In Stock" wording** from the approved layouts was kept. Featured items were live-checked at >=10 units on 2026-11-20; re-check on send morning (Playbook daily 08:30 stock report).
6. **Not tested:** real client rendering (Outlook, Gmail, Apple Mail, Klaviyo preview) and dark mode — only Chromium at 700px and 375px.
7. **Klaviyo audiences (from the earlier audit) still apply:** SC has no past-customer audience, SS and SC have no Nov 21 drafts, RDD Preview audience is too narrow. None of that was touched.

### Files created

`Black-Friday-2026/Build-Scripts/` (fetch, select, build, QA, reports), `Black-Friday-2026/Reports/BF2026-Nov21-30-*.md`, `Reports/data/*.json`, `Reports/Visual-Reviews/BF-Nov21-30/`, `Image kit hosting/{rdd,ss,sc}/black-friday-2026/2026-11-{21,24,27,30}/` (local copies), `config/imagekit-manifest.json` (uploader manifest), and the `_backups/2026-11-20-pre-banner-20products/` folders.
