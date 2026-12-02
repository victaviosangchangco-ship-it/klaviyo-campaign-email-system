# New Product Launch — October 31 2026 SKU Audit

Generated 2026-11-07 from the findings verified on 2026-11-06 · READ-ONLY audit (Lark Base, BigCommerce, Klaviyo)
Contains no credential values, token-bearing URLs or customer data.
Written for: Vic and the campaign team, to choose products for future RDD, SS and SC campaigns.

Companion files (same folder):
- Visual gallery: `New-Product-Launch-Oct31-2026-Gallery.html` (open in a browser; images are embedded)
- Machine-readable manifest: `New-Product-Launch-Oct31-2026-Campaign-Candidates.csv` (31 rows)

## Summary

| Brand | Oct 31 Records | Catalog Verified | Images Found | Campaign Candidates | Blockers |
|---|---:|---:|---:|---:|---|
| SC (SectorCare-brand products) | 29 | 29 | 29 | 21 ready; 3 more need approval | 4 already promoted (SC W45, sent 3 Nov); 1 price defect (`COEGBLK`) |
| RDD (ErgoDC sub-brand products) | 2 | 2 | 2 | 0 ready; 2 need approval | Stock of 5 units each |
| SS | 0 | n/a | n/a | n/a | No SS-owned products identified; every SKU is also live on the SS storefront |
| **Total** | **31** | **31** | **31** | **21 ready, 5 need approval** | |

Readiness totals (as recorded in the CSV): READY FOR CAMPAIGN REVIEW 21 · REQUIRES APPROVAL 5 · NEEDS PRODUCT DATA 1 · ALREADY PROMOTED 4 · NOT PUBLICLY AVAILABLE 0.

## 1. Tracker records

- Base "New Product Launch Tracker", table "Launch Tracker". The full table was read with no view filter: **174 records inspected**. Records with S11 Done Date = 2026-10-31: **31**. The date is the same at UTC, UTC+8 and UTC+11.
- The Base token in the original brief differed from the verified project configuration by one character (a capital "I" versus a lowercase "l") and returned NOTEXIST; the verified configuration was used.
- **S11 Done Date is a Lark "Modified Time" field**, not a typed date. It records when S11 Set Active was last edited. All 31 timestamps fall between 03:45 and 05:29 UTC on 31 Oct, which looks like one batch session. "S08 last modified" in the CSV is the same field type and should be read the same way.
- For all 31: S08 = Done, S11 = Done, **S12 Email Prep is empty, S13 Email Send is empty**, Notes empty, tracker Brand field empty. Next Owner = Marketing Team. All 31 appear in Vic Queue.
- **Duplicate or missing records:** none among the 31, none table-wide.

### Regine ownership: not independently proven
- The API exposes no editor or last-modified-by information and the table has no Modified-By field.
- By formula, `Q_Regine` = Ready S08 OR Ready S11, so S08 and S11 are Regine's queue steps, and a record leaves her queue when S11 is Done. Regine Queue currently holds 1 record (not one of the 31).
- Classification: confirmed Regine-owned **0**; appearing in Regine Queue now **0**; consistent with Regine's role **31**; ownership unverified **31**. Confirm with Regine or through Lark record history.

## 2. Catalog and storefront verification

- Exact, case-sensitive SKU match in both stores (RDD store and the shared SS/SC store). Each SKU resolves to exactly one product per store; no duplicates and no variant-only matches.
- Product brand: 29 are SectorCare, 2 are ErgoDC (an RDD sub-brand). "Brand" in this report is the product's own brand: SectorCare → SC, ErgoDC → RDD.
- On the shared store every SKU is assigned to both the SS and SC channels. All 31 are visible, available and have stock above zero.
- **Every SKU is publicly live on all three storefronts**: 93 of 93 page checks returned HTTP 200 at the expected path with the correct product title (including SectorCare products on the RDD site). All 31 primary images returned HTTP 200 as images, with no duplicate image content.
- Product, price, stock and image data come from each product's own catalog record. Nothing was changed.

## 3. Promotion overlap (Klaviyo, read-only)

Campaigns updated since 2026-10-10 were listed and each template was scanned for the product URLs.

| Brand | Campaign | Status | Result |
|---|---|---|---|
| SC | SC-BF2026-W45-DISCOVERY (sent 2026-11-03) | Sent | **4 SKUs: `AMPVCBEI190`, `SSHSSBLA01`, `SCAL03SIL`, `CSAL01BRO`** |
| SC | SC-Oct27-Weekly-Product-Education (sent 2026-10-27) | Sent | none |
| SC | New Product Launch campaigns (sent 2026-10-14 and 2026-10-20) | Sent | none |
| RDD | Oct 27 Teaser, W45 Discovery (3 Nov), RDD-2026-43 and 44 | Sent | none |
| SS | Oct 27 Teaser, W45 Discovery, SS-2026-38 and 39 | Sent | **Not verifiable through the API**: the SS key cannot read templates (403). The local SS W45 and Oct 27 HTML contains none of the 31 SKUs. |

- **October 27 overlap: none.** Cross-check against the local SC W45 No-Repeat Audit: 20 W45 SKUs, 20 Oct 27 SKUs, zero in common, and the same 4 tracker SKUs appear in W45. Near-name: SC Oct 27 used `SCAL03SSIL`; the tracker SKU is `SCAL03SIL` (a distinct SKU).
- **November 3 overlap:** 4 of the 31 were in the SC W45 send. They are flagged for editorial review, not excluded.
- **Unverified historical coverage:** campaigns before 2026-10-10 were not scanned, and SS campaign content could not be machine-checked. A "never promoted" statement therefore applies only to the campaigns listed above.
- **Black Friday:** exact-match comparison with the BF2026 SKU list found no overlap. BF allocations were not touched.

## 4. Products for editorial review

| SKU | Classification | Why |
|---|---|---|
| `COEGBLK` | NEEDS PRODUCT DATA | Ring Pull Can Opener is **$0.57 on the live SC and SS storefronts but $6.95 on RDD** (the variant price is also 0.57). Looks like a data error; not for a campaign until corrected. Nothing was changed. |
| `WCP2` | REQUIRES APPROVAL | Wheelchair. SC W45 applied a wheelchair/scooter exclusion, so eligibility needs a decision. Its category also differs between stores (RDD "Manual Wheelchairs" versus SS/SC "Commode Wheelchair"). |
| `FSCDW01BLU` | REQUIRES APPROVAL | Low stock: 7 units. |
| `FSCDW01CHE` | REQUIRES APPROVAL | Low stock: 6 units. |
| `SSFABDGAY` | REQUIRES APPROVAL | ErgoDC saddle chair, 5 units. Also live on SS and SC (listing created 2026-11-05). |
| `SSLORBLA` | REQUIRES APPROVAL | ErgoDC saddle chair, 5 units. Also live on SS and SC (listing created 2026-11-05). |
| `AMPVCBEI190`, `SSHSSBLA01`, `SCAL03SIL`, `CSAL01BRO` | ALREADY PROMOTED | In the sent SC W45 campaign (3 Nov). Editorial decision on repeat exposure. |

Notes on READY products: `HBLR01BLU` has a different URL path on the RDD store than on the shared store (verified live on every storefront). `SCMIPVCBLA42` is a wheelchair cushion whose name contains the word "Wheelchair" (W45 audited wheelchair terms in copy). Other low-to-mid stock (12 units) applies to `TCHYEL`, `TCMYEL`, `RLT08BLA` and is not flagged by the rule (stock of 10 or fewer).

## 5. All 31 products

| SKU | Product | Brand | BC ID | Category | Price | Stock | S11 date | Readiness |
|---|---|---|---:|---|---:|---:|---|---|
| AMPVCBEI190 | SectorCare Alternating Pressure Air Mattress Overlay with Pump Beige | SC | 956 | Bed Aids / Daily Living Aids | $88.50 | 17 | 2026-10-31 | ALREADY PROMOTED |
| SCMIPVCBLA42 | SectorCare Inflatable Air Cell Wheelchair Cushion, 42 cm, 100 kg Load | SC | 959 | Daily Living Aids | $39.99 | 17 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| SSHSSBLA01 | SectorCare Step Stool with Detachable Handle 22 cm Step 100 kg | SC | 960 | Bath Aids | $85.00 | 17 | 2026-10-31 | ALREADY PROMOTED |
| FSCDW01BLU | SectorCare Folding Shopping Rollator with Seat and Bag 136 kg Blue | SC | 961 | Rollators | $116.99 | 7 | 2026-10-31 | REQUIRES APPROVAL |
| FSCDW01CHE | SectorCare Folding Shopping Rollator with Seat and Bag, Checked Fabric | SC | 962 | Rollators | $129.99 | 6 | 2026-10-31 | REQUIRES APPROVAL |
| UCD02 | SectorCare Female Urinal Bottle with Handle 1000 mL White | SC | 963 | Toilet Aids / Daily Living Aids | $4.95 | 47 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| TCHYEL | SectorCare Patient Transfer Lift Chair with Commode, 120kg Capacity | SC | 975 | Transfer Aids | $699.00 | 12 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| TCMYEL | SectorCare Patient Transfer Chair with Commode, Manual Lift 120kg | SC | 976 | Transfer Aids | $594.50 | 12 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| WCP2 | SectorCare Folding Self Propelled Wheelchair 24 Inch 100kg Black | SC | 972 | Manual Wheelchair / Manual Portable Wheelchair | $143.99 | 27 | 2026-10-31 | REQUIRES APPROVAL |
| RLT07CHA | SectorCare Foldable 4 Wheel Rollator Walker with Seat 136kg Champagne | SC | 973 | Rollators | $89.00 | 97 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| RLT07FTWHI | SectorCare Aluminium Rollator with Seat and Detachable Footrest 136 kg | SC | 1023 | Rollators | $159.99 | 16 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| RLT08BLA | SectorCare Upright Rollator Walker with Forearm Support and Seat | SC | 974 | Rollators | $188.99 | 12 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| SCAL03SIL | SectorCare Shower Chair with Backrest and Padded Armrests 136 kg | SC | 1024 | Bath Aids | $61.10 | 47 | 2026-10-31 | ALREADY PROMOTED |
| KHALPUBLA | SectorCare Height Adjustable Crutch Knee Holder Attachment Black | SC | 1017 | Walking Aids | $93.27 | 47 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| CSAL01BRO | SectorCare Folding Walking Stick Seat Height Adjustable Brown | SC | 1018 | Walking Aids | $34.95 | 97 | 2026-10-31 | ALREADY PROMOTED |
| SSFABDGAY | ErgoDC Ergonomic Saddle Chair with Backrest Height Adjustable Dark Grey | RDD | 1889 | Ergonomic Office Chair | $199.00 | 5 | 2026-10-31 | REQUIRES APPROVAL |
| SSLORBLA | ErgoDC Ergonomic Saddle Chair with Backrest Height Adjustable Black Leather | RDD | 1890 | Ergonomic Office Chair | $249.00 | 5 | 2026-10-31 | REQUIRES APPROVAL |
| BBDSTELBLU | SectorCare Telescopic Long Handled Bath Brush Dual Sided Blue | SC | 1026 | Daily Living Aids | $16.00 | 18 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| BBWSBLU | SectorCare Handheld Bath Brush with Hand Strap and Massage Beads Blue | SC | 1027 | Daily Living Aids | $16.50 | 17 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| BBCLHGRY | SectorCare Curved Long Handle Back Bath Brush with Hanging Hole Grey | SC | 1020 | Daily Living Aids | $12.00 | 17 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| HBLR01BLU | SectorCare Long Handled Hair Brush with Curved Non Slip Grip Blue | SC | 1028 | Daily Living Aids | $9.50 | 18 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| HBLR02BLU | SectorCare Long Handled Comb with Curved Non Slip Grip Blue | SC | 1029 | Daily Living Aids | $10.00 | 18 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| TCB01BLU | SectorCare Long Handled Toe Washer with Silicone Loop Head, 40cm Blue | SC | 1036 | Daily Living Aids | $4.50 | 16 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| TCB02BLU | SectorCare Long Handled Toe Washer with Firm Silicone Loop Head, Blue | SC | 1037 | Daily Living Aids | $4.50 | 17 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| DLS01 | SectorCare Door Knob Grip with Side Flaps Non Slip Milky White | SC | 1030 | Daily Living Aids | $4.95 | 17 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| COEGBLK | SectorCare Ring Pull Can Opener with Non Slip Grip Black | SC | 1031 | Daily Living Aids | $0.57 | 18 | 2026-10-31 | NEEDS PRODUCT DATA |
| SFSGRY | SectorCare Shower Foot Scrubber with Suction Cups Hands Free Grey | SC | 1019 | Daily Living Aids | $9.50 | 18 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| KCPINK | SectorCare Key Turner with Non Slip Grip Pink | SC | 1032 | Daily Living Aids | $6.00 | 17 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| KCYEL | SectorCare Key Turner with Non Slip Grip Yellow | SC | 1033 | Daily Living Aids | $6.00 | 17 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| KCBLU | SectorCare Key Turner with Non Slip Grip Blue | SC | 1034 | Daily Living Aids | $6.00 | 17 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |
| KCBLK | SectorCare Key Turner with Non Slip Grip Black | SC | 1035 | Daily Living Aids | $6.00 | 17 | 2026-10-31 | READY FOR CAMPAIGN REVIEW |

Readiness rules (rule-based, an editorial aid only, not approval to send): ALREADY PROMOTED = found in a sent campaign · NEEDS PRODUCT DATA = cross-store price mismatch or missing price · REQUIRES APPROVAL = wheelchair category or stock of 10 or fewer · NOT PUBLICLY AVAILABLE = not visible/available or page not HTTP 200 · otherwise READY FOR CAMPAIGN REVIEW. The CSV holds the same classifications plus per-storefront URLs, image URLs, and S08 to S13 tracker fields.

## 6. Remaining caveats and unresolved items

1. Regine ownership cannot be proven from the available data.
2. SS campaign content is not machine-verifiable (template read denied for the SS key). Promotion history before 2026-10-10 was not scanned.
3. `COEGBLK` live price defect ($0.57 versus $6.95).
4. S12 Email Prep and S13 Email Send are still empty for all 31 records. Nothing was updated.
5. Every product is live on all three storefronts, including SectorCare items on the RDD site and ErgoDC items on SS and SC. Which storefront each product should be promoted from is an editorial choice.
6. The tracker's "S18 Social Prep" field has a select option whose label contains a Lark login link with an embedded token. It was excluded from every output. The tracker owner should delete that option.
7. Mobile (390px) layout verification of the gallery is recorded in the delivery summary, not here.

## 7. QA and safety performed

- The date filter was verified at three timezone offsets, and all 174 records were retrieved.
- The gallery and CSV contain the identical 31 SKUs; the CSV has 33 columns and every row is complete.
- Primary URLs point at the correct storefront (SC → the SectorCare site, RDD → the Retail Display Direct site).
- Neither artifact contains credential patterns (one random match inside embedded image bytes was a false positive).
- **No writes** to Lark, BigCommerce or Klaviyo; nothing uploaded or published; no calendars, templates, campaigns, coupons or sends touched.
- Operational note: a shell command during the original audit printed values from two git-ignored env files into the agent session. No value is in any file here. Controls and a rotation-readiness checklist are in `Reports/Security/Credential-Rotation-Readiness-2026-11-07.md`.
