# BF2026 — Four-Brand Sign-up Forms Readiness (20 October 2026, Stack onboarded)

**Author:** Victavios (via Claude Code)
**Supersedes for Stack only:** `BF2026-Forms-Audit-Oct20.md` (same day, earlier — written before the Stack Klaviyo key was supplied; that report's RDD/SS/SC findings still stand and are not repeated in full here).
**Authority:** Black Friday 2026 Playbook **v2.1** (`C:\Users\Win11\Downloads\Black Friday 2026 Playbook.pdf`, pp.5–6).
**Method:** Live read-only Klaviyo API calls (GET) for verification; two explicit, pre-authorized write actions for Stack only (listed in §3). No form was published or activated. No live form was modified. No coupon was created or activated.

---

## 1. Corrected four-brand readiness table

| Requirement | RDD | SS | SC | Stack |
|---|---|---|---|---|
| Klaviyo account identified | VERIFIED (`XAUdQX`) | VERIFIED (`T7SuPP`) | VERIFIED (`W2Ua5v`) | **VERIFIED** (`ShUAV3`, org name "Stack", site `stackstore.com.au`) |
| Sign-up pop-up exists, draft | VERIFIED — `X4y8Br` | VERIFIED — `UnHUmS` | VERIFIED — `RfCFgK` | **VERIFIED — newly created `QWqv5S`** |
| Routes to correct brand list | VERIFIED — `SgePwp` | VERIFIED — `Y6Axmi` | VERIFIED — `TBZWeJ` | **VERIFIED — `XRDgdY` ("Email List")** |
| Website has Klaviyo onsite script installed | VERIFIED (retaildisplaydirect.com.au) | VERIFIED (safetysector.com.au) | VERIFIED (sectorcare.com.au) | **VERIFIED (stackstore.com.au — company_id matches `ShUAV3` exactly)** |
| Form actually live/published on site | NO — draft | NO — draft | NO — draft | **NO — draft (as instructed, not published)** |
| 10% first-sub coupon exists and works | **NOT MET** — no 10% coupon; existing welcome mechanism broken (see §4) | NOT VERIFIED — scope gap | NOT VERIFIED — scope gap | **NOT MET** — existing welcome coupon is $20/$200 (not 10%) **and is currently broken** — the referenced Coupon object has been deleted and all its codes are expired (see §2) |
| One-use-per-person | Depends on coupon not yet built | NOT VERIFIED | NOT VERIFIED | N/A — no working 10% coupon exists yet to test |
| Non-stacking with EARLY/BF | Depends on coupon not yet built | NOT VERIFIED | NOT VERIFIED | N/A — same |
| Duplicate/conflicting forms | NO duplicates | NO duplicates (but see unused `TynF9K`) | NO duplicates | **NO duplicates** (disposable test form created and deleted during setup — see §3) |

---

## 2. Stack — account, list, form, flow, coupon verification

**Account identity — VERIFIED, not assumed.** `GET /accounts/` on the supplied key returns account id `ShUAV3`, organization name "Stack", website `https://stackstore.com.au/`, sender `support@stackstore.com.au`, same Padstow NSW address as RDD. I independently cross-checked this against the live site: `stackstore.com.au`'s onsite script is `static.klaviyo.com/onsite/js/ShUAV3/klaviyo.js?company_id=ShUAV3` — the company ID embedded in the live site matches the account the key authenticates to, exactly. **This supersedes the 16 Oct conclusion that "Stack has no Klaviyo integration" — that conclusion was wrong; Stack has its own standalone Klaviyo account separate from its Shopify storefront**, the same pattern as RDD/SS/SC (ecommerce platform + separate Klaviyo account).

**Lists — VERIFIED, 3 exist, no duplicates created:** `RiWLNF` (Text Messaging List), `UPbhuf` (Preview List), `XRDgdY` (Email List — the one used).

**Existing forms — VERIFIED empty.** Zero forms existed in the account before today. No suitable existing form to adapt — a new one was justified.

**Existing welcome flow — VERIFIED, and it is broken:**
- A live flow, "Welcome series" (`T6dVD8`), triggers off "Added to List" on `XRDgdY` — the same list the new BF2026 form routes into.
- It contains an A/B test, then two emails: one general ("Our most popular gear — picked for you"), then one named **"Your $20 welcome offer is expiring soon"** whose body includes the merge tag `{% coupon_code 'Stack_Welcome' %}` — i.e. this flow is *supposed* to deliver a real, working $20-off-$200+ coupon.
- I queried the coupon directly: **`GET /coupons/Stack_Welcome/` returns 404 — the coupon object has been deleted.** The coupon-codes pool still has 11 codes referencing `Stack_Welcome`, but they are either `VERSION_NOT_ACTIVE` or already `ASSIGNED_TO_PROFILE`, and **all expire `2026-07-25` — three months ago.**
- **Net effect: today, a new Stack subscriber going through this live flow would hit a dead merge tag for an expired, deleted coupon.** This is a pre-existing, currently-live production defect, independent of BF2026, and it means Stack's existing welcome-offer mechanism needs a fix regardless of the BF 10% requirement.

**No existing coupon objects at all** (`GET /coupons/` returns empty — `Stack_Welcome` only exists as orphaned coupon-code records, not as a current coupon).

---

## 3. Stack — form created (draft only)

**Form ID: `QWqv5S`** — `BF2026 | Sign-up & Welcome Offer | Stack`

| Property | Value |
|---|---|
| Status | **draft** (confirmed via independent GET after creation — not published, not live) |
| Type | Popup |
| Background | `#FFFFFF` (white) |
| Accent color | `#108474` — verified by scraping the live `stackstore.com.au` stylesheet (13 occurrences, clearly the primary brand teal); secondary gold `#FFC832` also present on-site but not used in this draft |
| Headline | "JOIN STACK & SAVE 10%" |
| Intro | "Sign up for updates and receive 10% off your first eligible order." |
| CTA | "GET MY 10% OFF" |
| Email field | "Enter your email address" |
| Consent | Links to `https://stackstore.com.au/policies/privacy-policy` — verified HTTP 200 before use |
| List routing | `XRDgdY` (Email List) |
| Trigger | `unidentified_profiles` + 5-second delay (same pattern as RDD/SS/SC) |
| Thank-you step | "You're in! Keep an eye on your inbox for your welcome offer and the latest from Stack." |

**I did not use the real Stack logo graphic** — I confirmed one exists (an SVG served from Shopify's CDN) but did not embed it, since fetching/re-hosting a third party's logo asset without an established upload pipeline for this brand felt like scope creep beyond a draft; text-only branding is used instead. Flag this if you want the logo added before publishing.

**Housekeeping, for transparency:** getting the Forms write API to accept the payload took two throwaway attempts — I created one disposable probe form (`Y38LKv`, named "PROBE - delete me", never any real content) purely to diagnose the API's exact schema requirements, then **deleted it immediately** (confirmed `204` on delete) before creating the real form. The Stack account currently contains exactly one form: `QWqv5S`.

**Per the instruction "If the 10% coupon is not yet configured, do not publish an unverified customer-facing offer":** this form is a draft and is not visible to any site visitor, so nothing has been promised to a real customer. But the copy itself (10%) is **not yet backed by a working coupon** — see §2 and §5. Do not publish this form until that's fixed.

---

## 4. RDD — $20 → 10% migration plan (not executed, no approval sought yet)

Current state (unchanged from this morning's audit): the **live** popup `VVNF2R` ("G | Sign-up Form") promises "$20 off your first order of $200+" and routes to list `SgePwp`. The connected live flow (`RK7XtN`, "Welcome Series Flow") has **zero** discount/coupon content in any of its 4 emails — its first template's own build-history comment says *"no discount — explicit flow requirement."* So the $20 promise is currently unfulfilled in production, independent of BF2026.

**Proposed migration (for your approval — nothing below has been done):**

1. **Clarify intent first:** is the $20/$200 offer meant to be retired in favour of 10%, or coexist as a separate "spend $200+" tier on top of a flat 10%? The Playbook only specifies a flat 10% first-subscription coupon — it says nothing about retiring an existing threshold offer. Recommend asking Bruce/you directly rather than assuming.
2. **Create the real coupon first.** A `WELCOMEBACK`-style coupon object already exists in the RDD account but isn't referenced anywhere — recommend creating a dedicated `RDD_WELCOME10` coupon (10%, one-use-per-profile via Klaviyo's coupon-code assignment, non-combinable — the non-stacking rule is enforced at the BigCommerce promotion level, not inside Klaviyo, so that configuration needs to happen in BigCommerce too).
3. **Add a `{% coupon_code '...' %}` block to an email in the live Welcome Series Flow (`RK7XtN`)** — likely email #1 (`RUMS4R`), the natural "deliver the promised code" moment — or a new dedicated flow email, whichever you prefer.
4. **Update the live popup's copy** (`VVNF2R`) from "$20 off your first order of $200+" to the new 10% wording, consistent with Bruce's "JOIN & SAVE 10%" direction used for the other three brands' forms.
5. **Sequence:** steps 2–3 (coupon + flow) must be live and tested *before* step 4 (popup copy change) goes live, so the popup never again promises something the flow doesn't deliver.
6. **None of this is done.** Per your explicit rule, I have not modified the live `VVNF2R` form or the live `RK7XtN` flow. This is a plan for your sign-off.

---

## 5. Coupon verification status — all four brands

| Brand | Coupon exists? | Percentage | One-use-per-person | Non-stacking | Status |
|---|---|---|---|---|---|
| RDD | `WELCOMEBACK` exists but is orphaned (not referenced by any form or flow) | Unknown (value lives in BigCommerce, not visible via this coupon object) | Not verified | Not verified | **NOT MET** |
| SS | Unknown — `coupons:read` blocked on the forms key | — | — | — | **NOT VERIFIED** |
| SC | Unknown — `coupons:read` blocked on the forms key | — | — | — | **NOT VERIFIED** |
| Stack | `Stack_Welcome` coupon **object deleted**; all codes expired 25 Jul 2026 | Was $20/$200 (not 10%) | Was presumably yes (coupon-codes are 1:1 with profiles) but moot — expired | Unknown | **NOT MET / BROKEN** |

No coupon was created, modified, or activated by me for any brand today.

---

## 6. Documentation updated

`Black-Friday-2026/CLAUDE.md` §1 and §3 (Stacking rules) updated to reflect Playbook v2.1: the first-subscription 10% coupon **cannot** stack with the BF code, the EARLY code, or (by the "any other offer" wording) the auto site discount — correcting the v1.0-derived table that said the opposite. Rest of the file left untouched.

---

## 7. Exact remaining blockers

1. **RDD + Stack welcome-coupon mechanisms are both currently broken in production**, independent of BF2026 (RDD: no coupon wired to the flow at all; Stack: coupon object deleted, codes expired). Needs a decision and a fix before either brand's 10% offer can go live.
2. **SS/SC forms keys lack `flows:read` + `coupons:read`** — their welcome-coupon status remains NOT VERIFIED. Needs a key scope upgrade (Klaviyo UI) or manual UI check.
3. **No brand yet has a working, BigCommerce/Shopify-side 10% coupon with one-use-per-person and non-stacking enforced** — Klaviyo's coupon-code object only tracks assignment; the discount rule itself (percentage, combinability) is configured on the commerce platform (BigCommerce for RDD/SS/SC, Shopify for Stack), which I have no access to verify from here.
4. **RDD's unused `$20` copy vs. the new `10%` direction** needs your decision per §4 before any copy or flow change is made.
5. **SS's unused `G | 10% Discount Offer Form` (`TynF9K`)** — still unpublished since Dec 2025 — may be reusable once SS coupon status is confirmed.
6. **Stack logo** not embedded in the new draft form (text-only branding used) — flag if needed before publishing.

---

## 8. Prioritized checklist before 27 October

1. **BLOCKING — decide and fix the RDD and Stack welcome-coupon mechanisms** (owners: you + Bruce for the decision, Victavios for the Klaviyo-side build once decided).
2. **HIGH — SS/SC key scope upgrade**, then re-run the same coupon/flow verification done here for RDD and Stack.
3. **HIGH — create the actual 10% coupons** on each commerce platform (BigCommerce × 3, Shopify × 1) with one-use-per-person and non-stacking enforced, before any popup copy promises 10%.
4. **MEDIUM — RDD $20→10% decision** (§4) — retire, replace, or keep alongside the new 10% offer.
5. **MEDIUM — get Bruce's visual approval** on all four draft forms (RDD `X4y8Br`, SS `UnHUmS`, SC `RfCFgK`, Stack `QWqv5S`) in the Klaviyo editor.
6. **LOW — Stack logo** into the draft popup, if wanted.
7. Nothing above authorizes publishing — every form stays in draft until you say otherwise.

---

_Report generated 20 October 2026. One new Klaviyo write action taken: creation of Stack draft form `QWqv5S` (plus a disposable probe form created and deleted in the same session for schema diagnosis). No live form was modified, no form was published, no coupon was created or activated, for any brand._
