# BF2026 — SS/SC API Key Migration, Script Repair & Four-Brand Readiness (20 October 2026)

**Author:** Victavios (via Claude Code)
**Builds on:** `BF2026-Four-Brand-Forms-Readiness-Oct20.md`, `BF2026-Welcome-Coupon-Remediation-Plan-Oct20.md` (same day, not overwritten).
**Authority:** Black Friday 2026 Playbook **v2.1** (not v1.0).
**Nature of today's actions:** two `.env` credential swaps (git-ignored files only) + read-only Klaviyo API calls (GET) + two documentation edits (`.env.example` files). **No form published, no flow modified, no coupon created/activated, no storefront setting changed, no live customer-facing behavior changed.**

---

## 1. New SS and SC account verification

Both new keys were checked against `GET /accounts/` before being trusted for anything else — not assumed correct from their filenames:

| Brand | Key file source name | `GET /accounts/` returned | Match? |
|---|---|---|---|
| Safety Sector | "SS BlackFriday Forms Automation" | account id `T7SuPP`, organization name **"Safety Sector"** | **VERIFIED — matches** |
| SectorCare | "SC BlackFriday Automation" | account id `W2Ua5v`, organization name **"Sector Care"** | **VERIFIED — matches** |

Neither key was ever printed, logged, or committed. Both are stored only in the existing git-ignored `Brands/SS/.env` and `Brands/SC/.env` (confirmed covered by `.gitignore`'s `Brands/**/.env` rule, same as before).

---

## 2. API permissions verification (new keys)

| Capability | SS result | SC result |
|---|---|---|
| Accounts | **PASS** | **PASS** |
| Lists | **PASS** (7 lists returned) | **PASS** (9 lists returned) |
| Forms | **PASS** (8 forms returned) | **PASS** (2 forms returned) |
| Flows | **PASS** (10 flows returned, including "Added to List" triggers) | **PASS** (9 flows returned, including "Added to List" triggers) |
| Coupons | **PASS** (scope works; 0 coupons exist) | **PASS** (scope works; 1 coupon exists) |
| Coupon Codes | **PASS** (scope works — endpoint requires a `coupon.id` or `profile.id` filter by design, not a permissions issue; confirmed against SC's one real coupon, see §9) | **PASS** (tested directly against SC's coupon `V83Q783772` — returned an empty code list, not an error) |
| Templates | **PASS** (10 returned) | **PASS** (10 returned) |
| Subscriptions (bulk profile-subscription jobs) | **NOT TESTED** — this is a write-only job endpoint, not something a read-only audit can safely probe without actually creating a subscription job | **NOT TESTED** — same reason |

**Net result: the new keys are a complete superset of what the old ones had** (old: Forms + Lists only) **plus the Flows and Coupons access that blocked the 16 Oct investigation and the earlier reports today.** This is exactly the scope upgrade requested in §3 of `BF2026-Welcome-Coupon-Remediation-Plan-Oct20.md` — no further scope change is needed for SS/SC's read-side forms/flows/coupon work.

---

## 3. Old credential dependency inventory

I searched the entire project (`C:\Users\Win11\Desktop\Klaviyo Campaign Email System`) for references to the old keys and to the forms-key pattern generally:

- **`grep` for `FORMS_API_KEY` and "Blackfriday Automation" across the whole repo** matched only Markdown report files under `Black-Friday-2026/Reports/` — documentation, not executable code.
- **No `.js`, `.py`, CLI script, or scheduled-task configuration anywhere in the project reads `SS_FORMS_API_KEY` or `SC_FORMS_API_KEY`.** The only place these variables are consumed is by disposable, never-committed Node scripts I wrote in my own scratch directory for ad hoc investigation (the same pattern used throughout today's and the 16 Oct sessions) — none of those scripts live in the repository, so there was nothing in source control to "break."
- **Confirmed the old keys were genuinely dead** before touching anything: a direct `GET /forms/` with each old key returned `401 Incorrect authentication credentials` (not a scope issue — full authentication failure, consistent with "deleted or revoked").
- **Nothing else in the project references these keys** — no Lark config, no BigCommerce config, no scheduled task definitions (none exist in this repo), no other brand's `.env`.

**Conclusion: there were no broken scripts to repair in the committed codebase.** The "repair" consisted entirely of updating the two `.env` values that held the now-dead keys.

---

## 4. Scripts repaired and exact changed file paths

| File | Change |
|---|---|
| `Brands/SS/.env` | Replaced the value of `SS_FORMS_API_KEY` (old key, now 401) with the new key; left `SS_KLAVIYO_API_KEY` (main automation key) untouched; added a dated comment explaining the replacement |
| `Brands/SC/.env` | Replaced the value of `SC_FORMS_API_KEY` (old key, now 401) with the new key; left `SC_KLAVIYO_API_KEY` untouched; added a dated comment |
| `Brands/SS/.env.example` | Added a documented `SS_FORMS_API_KEY` placeholder line (was previously undocumented, even though the real `.env` already used it) — brings the example file in line with actual practice |
| `Brands/SC/.env.example` | Same addition for `SC_FORMS_API_KEY` |

No other file was changed. No variable was renamed — the existing `*_FORMS_API_KEY` convention (already consistent with `RDD_FORMS_API_KEY`) was kept exactly as-is, so nothing needed "backward compatibility" handling; there was only one name in use per brand.

---

## 5. Before/after configuration summary (no secrets)

| | Before | After |
|---|---|---|
| `SS_FORMS_API_KEY` identity | Unknown/irrelevant — returned 401 | `T7SuPP` ("Safety Sector") — confirmed live |
| `SS_FORMS_API_KEY` scopes | Forms, Lists only (per 16 Oct report) | Forms, Lists, **Flows, Coupons**, Templates, Accounts |
| `SC_FORMS_API_KEY` identity | Unknown/irrelevant — returned 401 | `W2Ua5v` ("Sector Care") — confirmed live |
| `SC_FORMS_API_KEY` scopes | Forms, Lists only | Forms, Lists, **Flows, Coupons**, Templates, Accounts |
| `SS_KLAVIYO_API_KEY` / `SC_KLAVIYO_API_KEY` (main automation keys) | Untouched | Untouched — not part of this migration |
| `.env.example` documentation | `*_FORMS_API_KEY` undocumented | Documented with scope list |

---

## 6. Authentication and read-only test results

| Test | SS | SC |
|---|---|---|
| Old key authentication | **FAIL** (401 — confirms revoked, as expected) | **FAIL** (401 — confirms revoked, as expected) |
| New key authentication + identity match | **PASS** | **PASS** |
| Form listing/retrieval | **PASS** | **PASS** |
| Subscriber list retrieval | **PASS** | **PASS** |
| Welcome flow retrieval (full definition, not just list) | **PASS** | **PASS** |
| Coupon configuration retrieval | **PASS** (0 coupons — a real, verified empty state, not a failure) | **PASS** (1 coupon found, inspected) |
| Coupon code retrieval | **PASS** (tooling confirmed functional against SC's real coupon; SS has no coupon to test against) | **PASS** |
| Template retrieval | **PASS** | **PASS** |
| BF2026 scripts start correctly with new credentials | **NOT APPLICABLE** — no persistent BF2026 script exists in the repo to "start" (see §3); the only code path is my own ad hoc investigation, which ran successfully end-to-end today | Same |
| Dry run of a write action | **NOT ATTEMPTED** — not needed; no write action was authorized or performed today | Same |

---

## 7. Remaining broken scripts

**None found.** There is no broken committed script. The only "broken" things are two production **content/configuration gaps** discovered by using the new access (see §8) — these are not code defects, they're missing coupons and a list-routing mismatch.

---

## 8. Updated four-brand sign-up form readiness

### Safety Sector (SS) — now fully investigated for the first time

- **Coupon: none exist.** `GET /coupons/` returns zero objects. There is no 10% (or any) welcome coupon configured in Klaviyo for SS at all — not broken, simply **not built yet**.
- **Welcome flows:** a live "Welcome Series" (`XJspfg`) and an unfinished draft "Welcome Series v2 - New Logic" (`Tuh78w`), both triggered by list `TvB2sC` ("Email List"). Both are generic safety-messaging sequences — **neither one's subject lines mention a coupon or discount at all**, unlike RDD/Stack where the subject line falsely promised one. So SS has no false promise to fix, but also no delivery mechanism to repair — it needs to be built from scratch.
- **NEW, significant finding — list routing mismatch:** the BF2026 draft form `UnHUmS` routes new subscribers to list **`Y6Axmi`** ("Safety Sector Customer List"). But **neither welcome flow triggers off `Y6Axmi`** — both trigger off `TvB2sC` ("Email List") instead. **A subscriber signing up via the BF2026 form today would not enter any welcome flow at all** — not a broken coupon, a complete non-delivery of the whole welcome sequence. This needs fixing before the 10% offer (or anything else) can reach a BF2026 SS subscriber.

### SectorCare (SC) — now fully investigated for the first time

- **Coupon: one exists** (`V83Q783772`, described "valid for 1 year") **but has zero coupon-codes assigned** — the same "empty shell" pattern as RDD's `WELCOMEBACK`. Not usable as-is.
- **Welcome flow:** live "Welcome Series - SectorCare" (`RwnbpC`), 3 emails, triggered by list `TBZWeJ` ("SectorCare Subscribers") — **this matches the BF2026 draft form `RfCFgK`'s list routing exactly**, so no routing mismatch for SC (unlike SS). Subject lines don't mention a coupon — same "nothing to fix, something to build" situation as SS.
- Two other flows (`VIP Loyalty`, `Win-Back`) are unrelated draft/segment-triggered flows, not relevant to sign-up.

### RDD and Stack — unchanged since this morning's reports

No RDD or Stack credentials were touched today (per your instruction). Their status is exactly as described in `BF2026-Four-Brand-Forms-Readiness-Oct20.md` and `BF2026-Welcome-Coupon-Remediation-Plan-Oct20.md`: both have welcome flows that *promise* a coupon in copy (RDD: "$20 code" in two flows; Stack: "$20 welcome offer") but neither delivers a working one — RDD's `WELCOMEBACK` coupon has zero codes; Stack's `Stack_Welcome` coupon object is deleted entirely with only expired orphaned codes remaining.

### Updated four-brand snapshot

| Brand | Sign-up form (draft) | Correct list routing? | Coupon object exists? | Coupon has usable codes? | Welcome flow promises a code in copy? |
|---|---|---|---|---|---|
| RDD | `X4y8Br` | Yes (`SgePwp`) | Yes (`WELCOMEBACK`) | **No — 0 codes** | Yes, in 2 flows — unfulfilled |
| SS | `UnHUmS` | **No — routes to a list no flow listens to** | **No coupon exists at all** | N/A | No — flows don't mention one |
| SC | `RfCFgK` | Yes (`TBZWeJ`) | Yes (`V83Q783772`) | **No — 0 codes** | No — flow doesn't mention one |
| Stack | `QWqv5S` | Yes (`XRDgdY`) | **Deleted** (`Stack_Welcome` → 404) | **No — codes expired 3 months ago** | Yes, in 1 flow — unfulfilled |

**Every single brand currently fails the "new subscriber actually receives a usable 10% coupon" requirement — for four different underlying reasons.** None is a quick fix; none should be rushed without testing (per your explicit instructions).

---

## 9. Coupon delivery blockers (consolidated, all four brands)

1. **RDD:** coupon exists but empty (0 codes); two competing welcome flows both reference a $20 offer, neither delivers it in the email body.
2. **SS:** no coupon object exists at all; **and** the BF2026 form's list doesn't feed into any welcome flow — a structural routing bug independent of the coupon question.
3. **SC:** coupon exists but empty (0 codes); welcome flow routing is correct, so this is the simplest of the four to fix once a populated coupon exists.
4. **Stack:** coupon object itself has been deleted (likely via a Shopify-side discount deletion propagating through Klaviyo's Shopify-discount sync — unconfirmed, needs Shopify Admin access); remaining codes are expired.

All four need the same missing piece from §4 of the remediation plan: an actual 10%, one-use-per-person, non-stacking promotion configured on the commerce platform (BigCommerce ×3, Shopify ×1) and synced/created as a real Klaviyo coupon with a populated code pool — which remains **BLOCKED** on this end for the same reason as before: no BigCommerce promotions or Shopify Admin API access exists in this project.

---

## 10. Prioritized next steps before 27 October

1. **SS list-routing fix (new, found today) — HIGH, independent of the coupon work.** Either change the BF2026 form `UnHUmS` to route to `TvB2sC` instead of `Y6Axmi`, or add `Y6Axmi` as a second trigger list on the SS welcome flow. This needs a decision (which list is actually meant to be the "real" one going forward) before either form is published. **Not done — awaiting your direction.**
2. **Commerce-platform access (still the real blocker) — BLOCKING.** Someone with BigCommerce Store Control Panel access (RDD/SS/SC) and Shopify Admin access (Stack) needs to create the four 10% discounts with one-use-per-customer and no-combine settings. Nothing further I can verify from here without that access or equivalent API credentials added to this project.
3. **RDD $20→10% decision** — still open (see remediation plan §2.6), now also needs to account for which of RDD's two welcome flows becomes the live one.
4. **Build SS's welcome-coupon mechanism from scratch** once the list-routing fix (step 1) and the SS 10% discount (step 2) exist — SS has no prior broken promise to repair, just a new one to build correctly from day one.
5. **Populate SC's existing coupon (`V83Q783772`) with real codes** once the SC 10% discount exists, and wire the `{% coupon_code %}` tag into `RwnbpC`'s first email — simplest of the four once the discount itself is live.
6. **Repeat the Stack repair plan (§1 of the remediation report)** once Shopify Admin access confirms whether the original discount can be restored or needs replacing.
7. **Run the full test sequence (§5 of the remediation plan)** for all four brands using internal test addresses — no real customers — before any flow goes live.
8. **Only after testing:** your explicit sign-off to flip each flow live, update each popup's copy to 10%, and publish each of the four draft forms.

Nothing in this report authorizes any of the above — every item still needs your go-ahead, most of them also need access this project doesn't have (BigCommerce promotions, Shopify Admin).

---

_Report generated 20 October 2026. Credential migration: two `.env` value swaps (git-ignored) + two `.env.example` documentation additions. All other actions were read-only Klaviyo API GET calls. No form published, no flow modified, no coupon created or activated, no storefront setting changed. `npm test` re-run after the `.env` changes: 593/593 passing._
