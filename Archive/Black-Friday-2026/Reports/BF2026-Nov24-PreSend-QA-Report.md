# BF2026 Nov 24: Pre-send QA addendum (2026-11-24)

Nothing sent, scheduled or published. No new drafts, no unrelated syncs, no BigCommerce writes. Read-only except the subject/preview updates below.

## 1. Final subject and preview text (saved and read back)
| Brand | Campaign ID | Subject | Preview text |
|---|---|---|---|
| RDD | 01M85E08G5WCFWJGFBRAGA4VJG | Black Friday Is On! Enjoy 15% Off Eligible Products | Use code RDDBF26 on eligible products across our ranges until 1 December. |
| SS | 01M85E0NYKT1S9AXESFPJ15WNP | Black Friday Is Live! Get 15% Off Eligible Products | Use code SSBF26 on eligible products. Ends 1 December 2026 at 11:59 PM AEDT. |
| SC | 01M85E17FSCQ7FAX76YW2ZE0J2 | Discover Our Black Friday Gift Guide | Practical gifts for everyday comfort. Use SCBF26 for 15% off eligible products until 1 December. |

Subjects are exactly as supplied. Previews were rewritten (previous text repeated the subject, used "selected deals" against "eligible products", or gave an unqualified "15% off"). No dashes; only "eligible" wording; dates match the verified coupon window. The hidden in-body preheader text inside each HTML still holds the older wording (HTML not re-synced, per instruction); Klaviyo's preview field takes precedence.

## 2. Audiences (read back from each draft)
| | RDD | SS | SC |
|---|---|---|---|
| Included (OR) | G1 Wvpc2B 10,140; G2 RNVkpn 10,180; G3 VBLCht 10,139; G4 S9FRKS 10,188; G5 YwikHq 10,177; Email List SgePwp 2,627 | 60D Active Customers UuyeSE 14,019; Email List TvB2sC 2,897 | SC - All Subscribers Vetxku 311 |
| Excluded | RDD BF 7-Day Purchaser Suppression XYFRUs | SS BF 7-Day Suppression RJ9SqN (134); unsuscribed list SNbT7E (6,653) | SC BF 7-Day Suppression Vy5qj7 (52) |
| Raw sum -> est. eligible | 53,451 -> 50,803 | 16,916 -> 14,329 | 311 -> 311 |
| Smart Sending | not readable via MCP; identical create payload to SS/SC | ON | ON (16 h), confirmed in Klaviyo UI |
| Consent/suppression | send_options.ignore_unsubscribes = false (is_ignoring_unsubscribes false); Klaviyo sends only to profiles with email marketing consent and skips suppressed | same | same |

Overlap: removed 2,648 (RDD) and 2,587 (SS) between raw list sums and Klaviyo's eligible estimate. This combines list overlap, the 7-day suppression, unsubscribed/suppressed/non-consented profiles; Klaviyo does not split them out. SS 60D Active already contains most of the Email List. SC audience not expanded (other SC lists: All Subscribers 19, SectorCare Subscribers 49, Email List 1; all-time purchasers segment 846).

### Bruce's "already received" exclusion: still unresolved. Candidates and effect (RDD actuals from Klaviyo reports):
- Unsent Nov 24 campaign itself: nothing to exclude (Klaviyo never double-sends one campaign; OR-lists are de-duplicated).
- Nov 21 Early Access (RDD): 38,463 recipients (all purchasers). Excluding them would remove most of the 50,803 audience (G lists are the whole base). Contradicts the playbook "all engagement lists" for Nov 24, so I did NOT apply it.
- Nov 21 Preview (RDD): 3,862 recipients. Minor effect.
- Nov 17 weekly BF preview (RDD): 12,414 recipients.
- SS/SC Nov 21 send sizes not readable (keys lack reporting scopes).
Question for Bruce: which send did he mean ("already received" = Nov 21 Early Access, Nov 21 preview, or only repeat sends of Nov 24)?

## 3. Sender / Reply-To
Unchanged. From and Reply-To = sales@ (RDD sales@retaildisplaydirect.com.au, SS sales@safetysector.com.au, SC sales@sectorcare.com.au). Verified account default senders: RDD hello@retaildisplaydirect.com.au (MCP), SS hello@safetysector.com.au (API), SC sales@sectorcare.com.au. Klaviyo review page for SC shows "Sent from SectorCare <sales@sectorcare.com.au>, replies to the same". Pending Bruce's confirmation.

## 4. Product and promotion QA
- LIVE BigCommerce re-check: NOT DONE. The credential guard hook blocked my read-only script (its command text contained env-file paths). Treated as a hard stop; not re-routed. Needs approval.
- Instead compared the 60 featured cards against the 20 Nov live snapshot (`Reports/data/bf2026-live-products.json`): 60/60 visible, available, price equals the email price, inside the coupon-eligible product lists, lowest tracked stock RDD 11, SS 10, SC 14. This is four days old; today's stock and prices are UNVERIFIED. SKU list used is still the 19 Oct v1 only.
- Unsupported claims (left unchanged): RDD CTA bridge "all in stock and ready to ship across Australia"; SS section badge "IN STOCK". Recommend removing or re-verifying with live stock before send.
- Coupon status: latest evidence is the 23 Nov scheduler logs and checkout tests: RDDBF26 (V2 id 92), SSBF26 (V3 promo 45), SCBF26 (V3 promo 46) ENABLED, 15%, 1 per customer, 100 uses, ending 1 Dec 23:59 AEDT; RDDEARLY26/SSEARLY26/SCEARLY26 DISABLED. Not re-read live today.
- New documented Bruce decisions on stacking, automatic offers or redemption limits: none found in the repo or Downloads. Gmail/chat not searched.
- Blockers unchanged: RDDBF26 stacks with automatic promo 100 ($10 off $200); SSBF26/SCBF26 rejected on carts of $500 or more (automatic promo 47); 100-redemption caps; Promo 35 (SC test coupon, 100% off + free shipping) still open.

## 5. Klaviyo visual QA
- SC: opened in Klaviyo (review page and hosted web-view). Verified: subject, preview, sender, Smart Sending, 311 recipients, SectorCare logo, approved Gift Guide banner, SCBF26 coupon box with new expiry wording. The preview tab then froze (3 screenshot timeouts), so the lower product sections were NOT viewed in the Klaviyo preview.
- RDD and SS: Klaviyo previews NOT accessed (the signed-in browser session is the SC account only; I did not switch accounts). UNVERIFIED in the Klaviyo UI. RDD template TGYVAw and SS template QUZXVj were read back via API and match the local finals.
- Substitute QA (NOT the Klaviyo preview): the HTML exactly as saved in Klaviyo was rendered in local Edge at 800px and 375px for all three. Results: 0 broken images (25/24/24 images), no horizontal overflow at 375px, 20 cards each, correct codes, 0 empty links, unsubscribe tag present, no dash punctuation, correct logos and approved banners (RDD brochure stand, SS heavy-duty ramp, SC Gift Guide). Visually reviewed the top sections on desktop and mobile for all three.
- SC logo: genuine SectorCare artwork (4275x1080 PNG, HTTP 200). Hosted in Klaviyo's image CDN under company XAUdQX (the RDD account's asset library). It is the same URL used in every SC campaign including the sent Nov 21 ones. Left unchanged. Risk: if that asset is deleted from the RDD library, every SC email loses its logo. Recommend re-hosting in the SC account later.

## Outstanding sending blockers
1. Promotion conflicts (stacking, $500 cart rejection, 100-use caps, Promo 35) unresolved.
2. Unsupported stock/shipping claims (RDD CTA, SS badge) and no live stock/price check today.
3. Bruce: "already received" exclusion meaning, and receiver/reply-to instruction.
4. SC audience is 311; SS Email List addition unconfirmed.
5. Klaviyo UI preview not completed for RDD, SS, and the lower half of SC.
6. Each draft still carries Klaviyo's default "send now" placeholder time (status Draft). Set the real time only at approval.

Status: all three DRAFT SYNC VERIFIED; READY FOR FINAL REVIEW; SEND APPROVAL PENDING; BLOCKED for sending.
