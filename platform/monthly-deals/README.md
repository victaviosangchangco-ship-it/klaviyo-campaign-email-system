# MDEAL: Monthly Deals module (operations guide)

Offline module that turns Bruce's monthly deals workbook into **REVIEW ONLY** Monthly Deals emails for RDD, SS and SC. It contains **no network code, no deployment code and no credentials**, and it cannot send, schedule, sync or publish anything. Campaign identifier: `<BRAND>-<YYYY>-MDEAL-<MM>` (cadence `monthly-deals`), for example `RDD-2026-MDEAL-12`. STACK is out of scope.

Source of truth for business rules: Bruce's Monthly Deals Playbook. Run the suite any time with `npm run test:mdeal` (the module's tests) or `npm test` (everything).

## 0. Price authority (Bruce Guo, 26 Nov 2026)

**The newest website price is the price authority.** Record it once in `decisions.json` (`_global.priceAuthority = {source: "website", by, date}`). Then every shown price is the **current website price**, fetched automatically; the workbook price is kept for information only and a difference is flagged `LIST_PRICE_SUPERSEDED`, not held. A confirmed price does **not** approve a reference price or a % label: those are verified separately (section 5).

1. Fetch prices before every build (read-only, public pages, no credentials, GET only): `node platform/monthly-deals/scripts/fetch-website-prices.js --products <product-data.json> --out <price-evidence.json>`. Run it again if the evidence is older than 24 hours (gate G17).
2. Pass the evidence to `classify` with `--prices <price-evidence.json>`. If the storefront price and the catalogue price disagree, or no price can be read, the item is held.
3. Stock, visibility and product identity still come from the read-only live evidence (section 3, step 3).

## 1. Commands

All commands run from the repository root. Paths are examples.

| Purpose | Command |
|---|---|
| Check a workbook | `npm run mdeal -- ingest --workbook "<file>.xlsx" --out out/ingest.json` |
| Classify with live evidence | `npm run mdeal -- classify --workbook "<file>.xlsx" --live <live-evidence>.json --desk <desk-evidence>.json --products <product-data>.json --decisions <decisions>.json --prices <price-evidence>.json --out out/dataset.json` |
| Build REVIEW ONLY emails | `npm run mdeal -- build --dataset out/dataset.json --products <product-data>.json --hosted <hosted-assets>.json --decisions <decisions>.json --outdir out/review` |
| Add `--sample` | Marks the output "SAMPLE WITH FIXTURE DATES" and treats it as fixture data (never passes the gates) |
| Try the send gate | add `--ready`. It **refuses** (exit 3, `GATE_BLOCKED`) unless every gate passes |
| Month rollover | `npm run mdeal -- diff --prev out/last-month/dataset.json --curr out/dataset.json --golive YYYY-MM-DD --out out/rollover.json` |
| Campaign id | `npm run mdeal -- id --brand RDD --month 2026-12` |

Exit codes: 0 done, 2 usage, 3 refused or input problem. There is no `send`, `schedule`, `publish`, `deploy`, `sync` or `upload` command; asking for one is refused on purpose.

## 2. Input workbook

One sheet named **Monthly Deals**. The header row must contain exactly these columns (the Playbook names in brackets are accepted as aliases):

`Item` (SKU) · `Description` · `Brand` · `Site` (RDD, SS or SC) · `Deal price inc GST (Current AND Promoted Price)` (or `Promo price`) · `RRP inc GST` (or `Simon price`) · `Max Discount can grant` (or `Discount tier`) · `% off label` · `Email code` · `Spend & save exclude` (Yes or No) · `Lowest price label` (Yes or No)

Below the data, rows with text in the first column only are notes (for example "Prices are fixed...", "Desks (DESK-*)..."). **Ingest fails closed:** a missing, unknown or repeated header stops it. Rows are handled as follows: missing deal price, label or tier = error; duplicate SKU = error (first kept); unknown Site = error; STACK = excluded with a warning; **tier of 0% or blank = excluded**; `DESK-*` rows are desk deals. Prices, RRP and labels are copied exactly; the module never recalculates a customer-facing number.

## 3. Monthly workflow

1. Save the new workbook as a **new dated file** (never overwrite last month's); record who issued it.
2. `ingest`: fix any errors with the list owner.
3. Prepare **live evidence** (read-only): product records, prices, stock and storefront status per SKU in the `md-live` format. This is produced by the read-only verifier scripts in the Monthly Deals review package (`_source\verify-live.js`, `verify-desk-public.js`), **not by this module**. Those scripts read BigCommerce and public pages and load credentials themselves; run them only with approval.
4. Write `decisions.json` (section 8): only answers a person actually gave.
5. `classify`: read the status of each SKU (section 5).
6. Prepare hero images (section 6) and a hosted-assets file.
7. `build` REVIEW ONLY emails; open them; read the gate report.
8. Resolve blockers; repeat 4 to 7.
9. Review and approval (section 9).
10. At month end run `diff` against the previous month (section 10).

## 4. Brand configuration

`config/brands.json` (store domains, scope), `config/identity-flags.json` (identity conflicts), `config/headers.json` (workbook header rules), `config/promotions.json` (events and wording), `config/offers.json` (email offer rules). The three brand layouts (RDD orange and charcoal with a desk section, SS red and charcoal, SC cream and slate) are the approved review layouts vendored unchanged in `src/render/legacy/`; do not edit them for a monthly change.

## 5. Product validation

Every SKU gets one status. **A matching website price is never approval.**

| Status | Meaning | In the email |
|---|---|---|
| EXCLUDE | Identity conflict, zero tier, duplicate, out of scope, or excluded by decision | Not shown |
| HOLD | A fact cannot be verified (no record, not buyable, out of stock, desk deal) | Placeholder only |
| PENDING_CONFIRMATION | Everything verified except that the website price differs from the list | Placeholder only |
| PRICE_MATCHED | Website price equals the list and the product is buyable | Real values, in a REVIEW ONLY email |
| COMMERCIALLY_VERIFIED | Price matched **and** label approved, NetSuite price of record checked, Playbook cross-check recorded, reference price present | Real values, still REVIEW ONLY until final approval |

**Claims under website authority.** The strike-through shows only when the list RRP is above the website price. A % label shows only when it matches the visible saving (RRP against the website price) within one point, or a person approved it; otherwise it is withheld (pending marker, plain product image). The reference basis (that the list RRP is the Simon price) must also be confirmed (`_global.referenceBasisConfirmed`) before an item can be COMMERCIALLY_VERIFIED. NetSuite is not required for the price while the website is the authority.

Internal-only flags: `LABEL_VS_RRP`, `LABEL_ABOVE_TIER`, `DEAL_DEEPER_THAN_TIER`, `LOW_STOCK`, `EMAIL_CODE_BLANK`. A missing RRP never becomes an invented strike-through.

## 6. Hero assets

One fluid hosted image per brand. Name each file with a version: `https://ik.imagekit.io/5jjsemhse/<brand>/monthly-deals/<name>-v<N>.png` (or the brand's Vercel assets host). Uploading is done separately under its own approval (the existing guarded upload tool); **this module never uploads**. Then (a) verify the URL returns HTTP 200 with an image type, (b) register it with `hero.registerHero(hosted, brand, url, {by, date, reason})` or a monthly manifest `hero.applyHeroManifest(hosted, {month, heroes})`, and (c) record the verification with `hero.recordHeroVerification`. A replacement needs a **new, newer version**; old URLs are never reused; the history is kept.

## 7. Promotions, Spend & Save and Lowest Price

Edit `config/promotions.json` for each event: Australia/Sydney local start and end (`YYYY-MM-DDTHH:mm`), thresholds per brand, and the wording. The mode follows the **go-live date**: inside the window the email carries the Spend & Save line (RDD $200/$10, SS $500/$30, SC $500/$30 for Black Friday 2026; STACK none); after it, nothing, unless the month is listed in `lowestPrice.confirmedForMonths` **and** compliance-approved wording is set. Lowest Price is never assumed for a month. An event is unusable for the gates until `verified: true` is recorded with its source, and the wording needs `copy.approved: true`. Dates in the file are the 2026 Black Friday values and are **not** permanent rules.

## 8. `decisions.json`

```
{ "_global": { "month": "YYYY-MM", "goLiveDate": "YYYY-MM-DD", "offerEnd": "YYYY-MM-DD",
    "sourceApproval": {"by": "", "date": ""}, "netsuiteChecked": false, "playbookCrosscheck": true,
    "couponVerified": {"RDD": false}, "complianceApproval": {"approver": "", "date": "", "wordingId": ""},
    "calendarRow": {"RDD": { "campaign_id": "RDD-2026-MDEAL-12", "brand": "RDD", "cadence": "monthly-deals", "scheduled_date": "YYYY-MM-DD", "subject_line": "", "preview_text": "", "audience_type": "segment", "audience_name": "", "status": "pending" }},
    "emailClientTests": false, "approval": {"RDD": {"author": "", "reviewer": "", "date": ""}}, "subjectClaimsApproved": false },
  "brands": { "RDD": { "dealPageUrl": "https://...", "dealPageVerified": {"httpStatus": 200} } },
  "emailOffer": { "RDD": { "code": "", "copy": "", "validFrom": "", "validTo": "", "approvedBy": "", "approvedAt": "", "couponVerified": true } },
  "<SKU>": { "use": "list|exclude", "labelApproved": true, "identity": "same", "by": "", "date": "" } }
```
Never type a price, RRP or label here: changed numbers arrive in a new workbook.

**Approved coupon handling.** The email-only offer block stays **hidden** unless (1) a shown product has a code in the workbook's Email code column, (2) a complete approved `emailOffer` record exists with `couponVerified: true`, and (3) the code is not a reserved Black Friday code (`config/offers.json`). The wording is the approved `copy` verbatim. The module never creates or edits a coupon; creating one is a separate, tested store task (FRG-COUPON-UI-001).

## 9. Review and approval

The email stays REVIEW ONLY until **all 17 gates** pass: source approval, product verification, pricing, label approval, promotion validity, coupon, wording, stock, calendar row, technical QA with real email-client tests, independent human approval (reviewer is not the author), no placeholders, not fixture data, deployment protection, Deal page, hero asset, and fresh website price evidence (G17). Sample or fixture data can never pass. Browser and HTML checks are not email-client testing.

## 10. Monthly rollover

`diff` lists **added**, **retained** and **dropped** SKUs, changed price, RRP, label, tier, eligibility, email code and description (bundle conditions), and expired offers. Dropped SKUs go on the suppression list (`suppression`) and must be removed from the new month's materials; history and archives are never deleted. Start each month from the new workbook, never from last month's HTML or decisions.

## 11. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `MISSING_HEADER`, `UNKNOWN_HEADER`, `SHEET_MISSING` | The workbook layout changed. Restore the header row and the "Monthly Deals" sheet name |
| `MISSING_FIELD`, `BAD_NUMBER` | A blank or non-numeric price, label or tier; fix at source |
| `DUPLICATE_SKU` | A SKU appears twice; the first is used |
| `ZERO_TIER_EXCLUDED` | Tier is 0% or blank; not promoted (Playbook) |
| An item shows a pink placeholder | It is HOLD or PENDING_CONFIRMATION; read the reason in the review tag |
| `GATE_BLOCKED: ...` | `--ready` was requested; the listed gates fail (expected until approvals exist) |
| Deal page not applied | The URL must be https and on the brand's own site |
| Hero rejected | `HERO_URL_REJECTED`, `HERO_URL_REUSED` or `HERO_VERSION_NOT_NEWER`: use a new versioned URL in the brand's folder |
| Offer block missing | By design: it needs the workbook code, an approved record and a non-reserved code |
| `G17_PRICE_EVIDENCE` fails | Price evidence is older than 24 hours, missing a shown product, or the website authority is not recorded: fetch again and record the authority |
| An item holds with `WEBSITE_PRICE_SOURCES_DISAGREE` or `NO_WEBSITE_PRICE` | The storefront and catalogue prices differ, or no price could be read: check the product page, then fetch again |
| `XLSX_DEPENDENCY_MISSING` | Run from the repository (the `xlsx` package is a project dependency) or set `MDEAL_XLSX_PATH` |

## 12. Before any Klaviyo deployment

Bruce's decisions recorded; NetSuite price of record checked; label basis and compliance sign-off; verified promotion expiry and approved wording; a Monthly Deals calendar row with a live audience (the existing sync tool only **updates an existing** draft); real email-client testing; an independent reviewer; and explicit approval for any draft. This module does not create or sync drafts.

## 13. Lark input

**Interface only.** `LarkAdapter` exists and feeds the same validation, and it is tested with a mock transport. It has **no live transport**: no Lark call is made and no live Lark ingestion exists. A read-only transport, credentials handling and approval must be added separately. Until then the workbook is the input.
