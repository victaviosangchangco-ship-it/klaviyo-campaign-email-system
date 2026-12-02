# November 3, 2026 — Klaviyo Draft and Calendar Final Audit

Completed: 2026-11-02 (Asia/Manila)

Safety outcome: all three campaigns are reviewable Klaviyo **Drafts**. No campaign send job, message scheduling job, test email, flow activation, form publication, or other live-send action was invoked.

## API configuration diagnosis and fix

The earlier SS permission failure was caused by a one-client credential-selection assumption, not by a missing account or a need for a new key. The existing T7SuPP credentials are deliberately least-privilege and role-separated:

- Campaign repo `SS_KLAVIYO_API_KEY`: campaign read/write; no template read.
- Klaviyo Flows Automation System `SS_KLAVIYO_API_KEY`: template read/write; no campaign read.
- Campaign repo `SS_FORMS_API_KEY`: campaign read + template read; no campaign write.

The campaign platform now routes these existing authorized keys by operation: campaign writes, template publication, and combined read-back verification. A dedicated `SS_FLOW_TEMPLATE_API_KEY` process-variable override is supported for the Flows-owned template role, so a process-level campaign key cannot shadow the different file-backed template credential. No credential was created, rotated, revoked, printed, or copied into version-controlled configuration.

RDD and SC retain their existing single-key campaign/template/read-back paths.

| Brand | Account | Credential source (names only) | Template access | Campaign access | Result |
|---|---|---|---|---|---|
| RDD | XAUdQX — Retail Display Direct | `Brands/RDD/.env` → `KLAVIYO_API_KEY` | Read/write verified | Read/write verified | PASS |
| SS | T7SuPP — Safety Sector | Campaign repo campaign key + Flows repo template key + campaign repo read-back key | Read via read-back key; write via Flows key | Read/write via campaign key; combined read via read-back key | PASS |
| SC | W2Ua5v — Sector Care | `Brands/SC/.env` → `SC_KLAVIYO_API_KEY` | Read/write verified | Read/write verified | PASS |

## Source integrity

| Brand | Exact Desktop source | SHA-256 | Repository draft match |
|---|---|---|---|
| RDD | `RDD-BF2026-W45-Output.html` | `c87f444d28b875d39e2a25f8c044eaa9f99c729b8e7a548846d1b8d835c136fb` | Identical to approved Draft v1 |
| SS | `SS-BF2026-W45 Output.html` | `8274102903e692c4c417563fb6f3bb43f2e9d4a7857e0aba2c2ad2b9b8f80545` | Identical to approved Draft v1 |
| SC | `SC-BF2026-W45-Product-Discovery.html` | `2b401e25702cde12d2d1cc83a8b09ad0e32024f9d5f50a8350aef1694dbbd326` | Identical to approved Draft v5 |

SC remained the approved weekly Product Discovery creative. No Black Friday promotional copy was inserted.

## Klaviyo drafts

All three were newly created in this run and then reused for metadata/template verification; no duplicate matching drafts were created.

| Brand | Campaign ID | Message ID | Managed source template | Assigned message template | Status | Review URL |
|---|---|---|---|---|---|---|
| RDD | `01M6D3SJB0AMB68XDB3RQ72ABQ` | `01M6D3SJBHJT4CT5A8JH4WTB97` | `WrcZ8S` | `XPrQXE` | Draft | https://www.klaviyo.com/campaign/01M6D3SJB0AMB68XDB3RQ72ABQ/wizard |
| SS | `01M6D3YEMDGFZRNSQ4318X60JT` | `01M6D3YEMYYN00QYPYHB9J2V49` | `VXddbA` | `Y7kCam` | Draft | https://www.klaviyo.com/campaign/01M6D3YEMDGFZRNSQ4318X60JT/wizard |
| SC | `01M6D3T0FVBCZP6876AAMGVB2T` | `01M6D3T0GCKZV0K7AGBKEHM47N` | `UL2CaE` | `TmFghT` | Draft | https://www.klaviyo.com/campaign/01M6D3T0FVBCZP6876AAMGVB2T/wizard |

### Metadata and audience read-back

| Brand | Subject | Preview | Sender | Included audience | Excluded/suppression |
|---|---|---|---|---|---|
| RDD | Black Friday Product Discovery \| Retail Display Direct | Explore Black Friday product picks and weekly display recommendations for your business. | Retail Display Direct `<sales@retaildisplaydirect.com.au>` | Segment `RJbEzz` — 60D Active Customers | `[]` |
| SS | Black Friday Product Discovery \| Safety Sector | Explore Black Friday product picks and weekly workplace safety recommendations. | Safety Sector `<sales@safetysector.com.au>` | Segment `UuyeSE` — 60D Active Customers | `[]` |
| SC | Everyday Comfort, Made Easier \| SectorCare | Explore 20 practical home and daily-living essentials selected for more comfortable routines. | SectorCare `<sales@sectorcare.com.au>` | List `Vetxku` — SC - All Subscribers | `[]` |

The RDD and SS subject/preview values are source-derived from the approved HTML title and hidden preheader; no separate approval record was found. SC subject/preview/sender came from its verified campaign brief. W45 is before the November 21 purchaser-suppression start in the approved Black Friday playbook, and the verified recent campaign configuration also used no excluded audience.

### HTML persistence and normalization

Klaviyo cloned each managed template into the campaign message and normalized the stored HTML, so stored hashes are not expected to match the source hashes byte-for-byte.

| Brand | Source bytes | Stored characters | Stored SHA-256 | Source URL delta | Material difference assessment |
|---|---:|---:|---|---|---|
| RDD | 76,459 | 66,850 | `4fe0f3e118fb2181b510ed2360874d746ec5f00607c50954fdc88789b4b0d5d4` | 0 removed / 0 added | Entity decoding and editor/conditional-comment normalization only |
| SS | 62,403 | 56,603 | `af2fa4ef4d82fe49f91df6a6b54e6defde70210811e01d19c9056741483ca398` | 0 removed / 0 added | Entity decoding and editor/conditional-comment normalization only |
| SC | 81,494 | 81,384 | `a8b1e37e5f2e0bf26ff94b9d86410950f21ad17dce5f15d61857f2c28ffc2230` | 0 removed / 0 added | Entity decoding and minor editor normalization only |

Read-back confirmed each HTML title, assigned template, all source URLs, product/image links, and non-empty stored HTML. Text-segment differences were entity-equivalent forms such as `&copy;` → `©`, `&rarr;` → `→`, and numeric trust-icon entities → rendered glyphs. No material campaign-copy or destination change was detected.

SC's original HTML hidden preheader remains the weekly creative's own copy. The separate Klaviyo message preview field is the approved SC metadata above; the HTML creative was not edited.

Klaviyo materializes a default static `send_strategy` object on campaign read-back even when this project omits it from the write. All three campaigns remain `status=Draft`; under the Campaigns API a separate send job is required to schedule/send, and no such endpoint is implemented or invoked by this project.

## November 3 calendar updates

The exact originals are preserved in `2026-11-02-Nov3-calendar-prechange-audit.md`.

| Brand | Existing record ID | Immutable campaign ID | Previous campaign | Updated campaign | Date | Status |
|---|---|---|---|---|---|---|
| RDD | `recvkNV39HnnJe` | `RDD-2026-48` | Black Friday VIP Preview – 15% Off Overstock | Black Friday Product Discovery — Display Ideas for Every Space | 2026-11-03 | draft |
| SS | `recvpS9YuettAw` | `SS-2026-43` | Black Friday VIP Early Access – 15% Off Overstock | Black Friday Product Discovery — Built for Safer Workplaces | 2026-11-03 | draft |
| SC | unavailable | unavailable | — | No change: authoritative calendar not found | 2026-11-03 | unavailable |

RDD and SS were updated in place. The record IDs, campaign IDs, November 3 dates, and verified audiences were preserved. The old promotion codes/text and `BFCM Peak Sales` trigger were cleared; Lark normalized those cleared values to `null`. The post-write read-only audit confirmed the new names, subjects, `Product Focus` type, `draft` status, product count 20, cleared promotional fields, original audience IDs, and November 3 dates.

No duplicate calendar entry was created. No November 21–December 1 master-plan record was targeted or changed. No authoritative SC Lark/Base or other campaign-calendar location could be verified from project documentation, so no SC calendar infrastructure or record was invented.

## Final safety and regression verification

- Correct Klaviyo accounts: PASS.
- Exact Desktop source hashes: PASS.
- Assigned HTML and message metadata read-back: PASS.
- Campaign status `Draft`: PASS for all three.
- Campaign send/message schedule jobs invoked: none.
- Test/preview emails sent: none.
- Flows/forms published or activated: none.
- RDD/SS existing calendar rows updated in place: PASS.
- Duplicate calendar rows created: none.
- Black Friday master launch plan modified: no.
- Full repository regression suite: **602 passed, 0 failed**.
- Production SS synchronizer role-routing dry-run: PASS; resolved draft `01M6D3YEMDGFZRNSQ4318X60JT`; no write.

## Manual review notes

1. Review all three drafts in Klaviyo before any scheduling decision.
2. RDD and SS subject/preview are approved-HTML-derived, not separately evidenced as approved metadata.
3. SC has no verified authoritative campaign-calendar record; this remains the only calendar-side blocker.

