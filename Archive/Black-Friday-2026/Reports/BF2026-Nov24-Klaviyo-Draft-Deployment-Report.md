# BF2026 Nov 24: Klaviyo Draft Deployment Report (2026-11-24)

Scope: DRAFT sync only. Nothing sent, scheduled or published. No BigCommerce writes. No GitHub push. Nov 27/30 and STACK untouched.
Script: `Build-Scripts/bf-nov24-klaviyo-drafts.js` (dry-run default, `--apply` writes; no send/schedule endpoint referenced). Results: `Reports/data/bf2026-nov24-klaviyo-drafts.json`.

## Sources (traced)
| Brand | Desktop review file (before) | Repo source (byte-identical) | New final (this task) |
|---|---|---|---|
| RDD | `RDD\RDD-Nov24-REVIEW.html` | `RDD-BF2026-Nov24-BFWeek-REVISED-REVIEW-READY.html` | `Brands/RDD/Campaigns/Black-Friday-2026/Draft/RDD-BF2026-Nov24-BFWeek-KLAVIYO-DRAFT-FINAL.html` |
| SS | `SS\SS-Nov24-REVIEW.html` | `SS-BF2026-Nov24-REVISED-REVIEW-READY.html` | `Brands/SS/Campaigns/Black-Friday-2026/Draft/SS-BF2026-Nov24-KLAVIYO-DRAFT-FINAL.html` |
| SC | `SC\SC-Nov24-REVIEW.html` | `SC-BF2026-Nov24-GiftGuide-BFWeek-REVISED-CLEAN-FINAL.html` | `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-Nov24-GiftGuide-BFWeek-KLAVIYO-DRAFT-FINAL.html` |

Desktop review files overwritten with the new finals; previous versions kept in `<brand>\_previous-2026-11-23\`. All older repo files preserved.

## Copy changes (diff-verified: nothing else changed)
- SS H1 "Black Friday Is Live — Across the Range" -> "Black Friday Is Live!" (styling untouched). Offer line retained.
- SS hidden preheader: "&mdash;" removed ("Black Friday is live. Bollards, ramps and site essentials, 15% off with code SSBF26.").
- RDD section subtitle: "ERGO DC — Magazine Stand" -> "ERGO DC, including Magazine Stand".
- SC coupon box: "15% off eligible products. Valid from 23 November until 1 December 2026 at 11:59 PM AEDT." (structure Hero > Coupon Box > Products kept).
- Remaining dashes: SC product names "Adjustable Walking Cane – Black/Bronze" (product names, left as-is) and HTML comments (not customer-facing).

## Klaviyo drafts
| | RDD (XAUdQX) | SS (T7SuPP) | SC (W2Ua5v) |
|---|---|---|---|
| Campaign name | RDD-BF2026-Nov24-MainBF | SS-BF2026-Nov24-MainBF | SC-BF2026-Nov24-GiftGuide |
| Campaign ID | 01M85E08G5WCFWJGFBRAGA4VJG | 01M85E0NYKT1S9AXESFPJ15WNP | 01M85E17FSCQ7FAX76YW2ZE0J2 |
| Message / Template | 01M85E08MBRKCVZ0353Y6QB083 / TGYVAw | 01M85E0NYZDQ76PXYYC6Q8RW6M / QUZXVj | 01M85E17G69TD650FB1V8K9JM7 / X2xbt9 |
| Status | draft | Draft | Draft |
| Subject (PROPOSED) | Black Friday Week Is On | Black Friday Is Live | Our Black Friday Gift Guide Is Open |
| Preview | Discover selected deals across RDD categories and product ranges. | Black Friday is live. Bollards, ramps and site essentials, 15% off with code SSBF26. | Our Black Friday gift guide is open. Use SCBF26 for 15% off eligible products until 1 December. |
| From / Reply-to | sales@retaildisplaydirect.com.au / same | sales@safetysector.com.au / same | sales@sectorcare.com.au / same |
| Included (OR) | G\|1/5 Wvpc2B, G\|2/5 RNVkpn, G\|3/5 VBLCht, G\|4/5 S9FRKS, G\|5/5 YwikHq, Email List SgePwp | 60D Active Customers UuyeSE (segment), Email List TvB2sC | SC - All Subscribers Vetxku |
| Excluded | RDD BF 7-Day Purchaser Suppression XYFRUs | SS BF 7-Day Purchaser Suppression RJ9SqN, unsuscribed list SNbT7E | SC BF 7-Day Purchaser Suppression Vy5qj7 |
| Smart Sending | not readable via MCP; same payload as SS/SC (default ON) | ON (API read-back) | ON, 16 hours (API + UI) |
| Est. recipients | 50,803 | 14,329 | 311 |
| Coupon | RDDBF26 | SSBF26 | SCBF26 |

Audience sizes (raw): RDD G1 10,140 + G2 10,180 + G3 10,139 + G4 10,188 + G5 10,177 + Email List 2,627 = 53,451 -> 50,803 after de-dup, 7-day suppression and consent (about 2,650 removed). SS 14,019 + 2,897 = 16,916 -> 14,329. SC 311 -> 311 (no overlap with suppression).

Links: https://www.klaviyo.com/campaign/01M85E08G5WCFWJGFBRAGA4VJG/wizard , https://www.klaviyo.com/campaign/01M85E0NYKT1S9AXESFPJ15WNP/wizard , https://www.klaviyo.com/campaign/01M85E17FSCQ7FAX76YW2ZE0J2/wizard

## QA performed
- Account id verified before every write; every audience id name-asserted inside its own brand's account.
- No pre-existing Nov 24 campaigns in any account (nothing to back up or overwrite); exactly one Nov 24 campaign per account after sync.
- Pre-write: 48/49/49 URLs and images all HTTP 200 (images content-type checked); unsubscribe tag present; no localhost; 20 SKU cards each.
- Post-write read-back: saved HTML vs local final: URL sets equal (50/52/52), image counts, table counts and SKU cards equal; differences are Klaviyo entity/whitespace normalisation and stripped internal comments only. Saved subject, preview, sender, reply-to and audiences match the plan.
- Desktop/mobile rendering in Klaviyo preview: SC wizard opened in the user's browser (logged into the SC account only); RDD and SS not opened (different account). Full client-matrix rendering NOT done.

## Open items / blockers (remain blockers until Bruce resolves or accepts)
1. Subject lines are PROPOSED. No approved Nov 24 subject or preview exists anywhere (repo, Lark, Klaviyo). Previews reuse each approved HTML preheader.
2. Bruce "receiver" instruction: not conclusively established. hello@retaildisplaydirect.com.au and hello@safetysector.com.au are the account default sender addresses (verified in each account). Most likely meaning is Reply-To, but unconfirmed, so From/Reply-To stay on the verified sales@ config. One-field change if confirmed.
3. "Exclude recipients who already received the campaign": nothing to exclude for an unsent campaign (Klaviyo does not send the same campaign twice to a profile; lists are OR-merged and de-duplicated). Nov 21 recipients deliberately NOT excluded.
4. G1-G5 exist only in RDD. SS and SC have no G lists (SS has a list named "Rdd Customer List", never used). SS got Email List added to the playbook 60D Active audience: confirm.
5. SC audience is 311 recipients. All SC subscriber lists total about 380; all-time purchaser segment 846. Commercial review needed for a "BF gift guide" send.
6. Unsupported claims in approved HTML (not changed): RDD CTA bridge "all in stock and ready to ship across Australia"; SS section badge "In Stock". Live per-SKU stock not re-verified today.
7. Promotion blockers unchanged (latest evidence 23 Nov): RDDBF26 stacks with automatic $10-off-$200 promo; SSBF26/SCBF26 rejected on carts of $500 or more (automatic $30 promo 47); all BF codes capped at 100 redemptions; Promo 35 (live 100% test coupon, SC) still open; SKU list v2/v3 absent (only 19 Oct list). Main BF codes ENABLED and Early Access codes DISABLED per 23 Nov scheduler logs and checkout tests; no newer Bruce decision on these found in the repo.
8. RDD campaign key lacks read scopes: script read-back failed with 403 after the draft and template were created; RDD verified via the connected Klaviyo MCP instead.
9. All three drafts carry Klaviyo's default "send now" static time placeholder while status is Draft. Set the real send time only when approved.
10. SC header logo is hosted on the RDD Klaviyo account CDN path (company/XAUdQX); header left untouched per instructions. Worth a brand-isolation check.

## Status
RDD, SS, SC: DRAFT SYNC VERIFIED; READY FOR FINAL REVIEW; SEND APPROVAL PENDING; BLOCKED for sending until items 1, 2, 6 and 7 are resolved.
