# BF2026 — Four-Brand 10% Welcome Coupon: Implementation-Ready Plan (20 October 2026)

**Author:** Victavios (via Claude Code)
**Builds on, does not repeat:** `BF2026-Four-Brand-Forms-Readiness-Oct20.md`, `BF2026-Welcome-Coupon-Remediation-Plan-Oct20.md`, `BF2026-API-Migration-and-Script-Repair-Oct20.md`, `BF2026-SS-Routing-Fix-Applied-Oct20.md`.
**Authority:** Black Friday 2026 Playbook **v2.1**.
**Today's actions:** read-only Klaviyo + BigCommerce API calls (GET only), one documentation correction (`Coupon-QA/coupon-qa-matrix.md` T4, same v1.0→v2.1 fix already applied to `CLAUDE.md`), and this plan. **No form published, no flow edited, no coupon created/activated, no storefront setting changed.**

---

## 1. Ecommerce access — tested, not assumed

Per your instruction, I checked what the project already has **and empirically tested it** rather than declaring it insufficient from memory.

| | RDD | SS/SC (shared store) | Stack |
|---|---|---|---|
| BigCommerce credentials present? | Yes — `Brands/RDD/.env` (`API PATH`, `ACCESS TOKEN`) | Yes — `Brands/_shared/.env` (same two keys, shared store `498h0egvgn`) | N/A (Shopify) |
| Store hash | `ugqmr0qfvf` | `498h0egvgn` | — |
| **Live test: `GET /v3/promotions` using the existing, already-working token** | **403 Forbidden** | **403 Forbidden** | — |
| Scope these tokens actually have (confirmed by prior, successful product-catalog calls) | Products: read-only only | Products: read-only only | — |
| Existing coupon/promotion management code in this repo? | None found (re-confirmed) | None found | None |
| Shopify credentials anywhere in the project? | — | — | **None found anywhere** — searched every `.env`, `.env.example`, and all `.js`/`.json` for any "shopify" reference; zero hits. `Brands/Stack/.env` holds only the Klaviyo key added two sessions ago. |

**Conclusion, now evidence-based rather than assumed:** the existing BigCommerce tokens for RDD and the shared SS/SC store are real and working for catalog reads, but **do not** carry Marketing/Promotions scope — confirmed by a live 403 on the actual Promotions endpoint, not inferred from a comment in a `.env.example` file. Stack has no Shopify access of any kind in this project.

**Exact minimum permissions needed, precisely named:**

| Platform | Scope needed | Where to grant it |
|---|---|---|
| BigCommerce (RDD) | **Marketing** scope, at least "Modify" (to create the promotion) or "Read-only" (to verify one someone else created) | BigCommerce dashboard → Settings → API Accounts → edit/create the token used in `Brands/RDD/.env` |
| BigCommerce (shared SS/SC store) | Same **Marketing** scope on the token in `Brands/_shared/.env` | Same, on the `498h0egvgn` store's API account |
| Shopify (Stack) | A Shopify Admin API access token with `read_discounts` (verify) and `write_discounts` (create/edit) scopes | Shopify Admin → Settings → Apps and sales channels → Develop apps (or an existing private app) for `stackstore.com.au` |

I have not requested, created, or attempted to use any such elevated credential — this table is the exact ask for whoever manages each platform's API accounts.

---

## 2. Brand-specific coupon fixes — implementation-ready, not yet applied

### RDD

**Current state (from prior reports, not re-investigated):** coupon `WELCOMEBACK` exists but has 0 codes; live flow `RK7XtN` and draft flow `Tc2jUU` both promise a code in copy, neither delivers one in the template body; live popup `VVNF2R` promises "$20 off your first order of $200+".

**Safe migration plan (build in the already-draft `Tc2jUU`, never touch the live flow first):**

1. Standardize `Tc2jUU`'s four subject lines to 10%-only language (currently a mix of "$20" and one stray "10%").
2. Add the actual coupon-delivery merge content to email #1's template (`YzhYsm`) — currently pure generic welcome copy with zero coupon mention anywhere in the body. Proposed insertion point: directly under the "Hi {{ first_name }}" welcome paragraph.
3. Reuse `WELCOMEBACK` (its `assigner_configuration` — `ASSIGN_IF_EXPIRED`/`ALWAYS_ASSIGN` — is already sensibly built for a welcome-offer pool) — rename its description once terms are confirmed, and populate it with real codes once the BigCommerce 10% promotion exists.
4. Only after testing (§5): cut `Tc2jUU` live, pause `RK7XtN` in the same change, and update `VVNF2R`'s copy from "$20/$200" to "10%".

**Proposed (NOT applied) Klaviyo coupon-object update, ready to run once a BigCommerce promotion ID exists:**
```json
PATCH /api/coupons/WELCOMEBACK/
{
  "data": {
    "type": "coupon",
    "id": "WELCOMEBACK",
    "attributes": {
      "description": "RDD 10% first-subscription welcome offer — one use per profile, non-stacking (Playbook v2.1)"
    }
  }
}
```
**Proposed email-body insertion (into template `YzhYsm`), exact tag:**
```html
<p>As a welcome gift, here's 10% off your first order:</p>
{% coupon_code 'WELCOMEBACK' %}
```

### Safety Sector (SS)

**Current state:** routing now fixed (`UnHUmS` → `TvB2sC`, same list as the live "Welcome Series" `XJspfg`). Zero coupon objects exist in the account. Neither welcome flow (`XJspfg` live, `Tuh78w` draft) mentions a coupon anywhere — a clean build, not a repair.

**Plan:** build in the draft `Tuh78w` first.

1. Create a new Klaviyo coupon object (`SS_WELCOME10`) — proposed config below, modelled on RDD/SC's existing shell shape since that pattern is already proven to work in this org.
2. Add the `{% coupon_code %}` tag + 10% copy into `Tuh78w`'s first email template (`SRg4vT`) or its fourth/CTA email (`Yx3Jgp`, "Ready To Get Your Site Sorted?") — recommend email #1 for consistency with RDD/Stack's existing pattern of promising the offer immediately, but flagging the CTA-email alternative since SS's tone is meant to be less hard-sell (per the Playbook's "Light... business tone, no hard-sell" brand rule) — a gentler, later placement may suit SS's voice better. **This choice needs your call, not mine.**
3. Test (§5), then cut `Tuh78w` live and pause `XJspfg` in the same change.

**Proposed (NOT applied) new coupon object:**
```json
POST /api/coupons/
{
  "data": {
    "type": "coupon",
    "id": "SS_WELCOME10",
    "attributes": {
      "external_id": "SS_WELCOME10",
      "description": "SS 10% first-subscription welcome offer — one use per profile, non-stacking (Playbook v2.1)",
      "monitor_configuration": { "low_balance_threshold": "500" },
      "assigner_configuration": { "used": "ASSIGN_IF_EXPIRED", "unused_expired": "ALWAYS_ASSIGN" }
    }
  }
}
```

### SectorCare (SC)

**Current state:** routing already correct (`RfCFgK` → `TBZWeJ`, matches live "Welcome Series - SectorCare" `RwnbpC`). Coupon `V83Q783772` exists ("valid for 1 year") but has 0 codes — same reusable-shell pattern as RDD's `WELCOMEBACK` (identical `monitor_configuration`/`assigner_configuration`, strongly suggesting both were built from the same unfinished template).

**Plan — simplest of the four, since routing and the shell both already exist:**

1. Reuse `V83Q783772` — rename description, populate with real codes once the BigCommerce promotion exists.
2. Add the `{% coupon_code %}` tag into `RwnbpC`'s emails — recommend the third/final email (`Wqp8Rk`, "Find the Right Mobility Solution for You" — the natural product-discovery → purchase moment), consistent with SC's "gentle, no pressure" brand voice (a code offered after trust-building copy, not immediately).
3. Test (§5), then this is a content-only edit to an existing live flow — **no flow needs to be swapped**, since SC (unlike RDD/SS) only has one welcome flow, so this edit happens on the live flow itself once tested, which needs explicit approval given it touches a live flow directly.

**Proposed (NOT applied) coupon update:**
```json
PATCH /api/coupons/V83Q783772/
{
  "data": {
    "type": "coupon",
    "id": "V83Q783772",
    "attributes": {
      "description": "SC 10% first-subscription welcome offer — one use per profile, non-stacking (Playbook v2.1)"
    }
  }
}
```

### Stack

**Current state:** draft form `QWqv5S` → list `XRDgdY`, correctly routed. Live flow `T6dVD8` already contains `{% coupon_code 'Stack_Welcome' %}` in its second email — but the `Stack_Welcome` coupon object is deleted (404) and all its codes expired 25 Jul 2026.

**Plan — replace, not restore (per the remediation plan's recommendation, repeated here for completeness):**

1. Confirm with whoever has Shopify Admin access whether the original Shopify discount still exists (informs whether "restore" is even possible) — **still unconfirmed**.
2. Create a new Shopify discount: 10% off, one-use-per-customer, no combinations.
3. Create a **new** Klaviyo coupon object (`Stack_Welcome10`, not reusing the dead `Stack_Welcome` id) once Klaviyo's Shopify-Discounts sync picks up the new discount.
4. Update the merge tag in the existing template from `{% coupon_code 'Stack_Welcome' %}` to `{% coupon_code 'Stack_Welcome10' %}`, and rewrite that email's "$20 off orders over $200" copy to "10% off your first order."
5. This is a content edit to an **existing live flow** (`T6dVD8`) — needs explicit approval, same as SC's case.

**Proposed (NOT applied) coupon object, mirroring the structure Klaviyo's Shopify sync would create:**
```json
POST /api/coupons/
{
  "data": {
    "type": "coupon",
    "id": "Stack_Welcome10",
    "attributes": {
      "external_id": "Stack_Welcome10",
      "description": "Stack 10% first-subscription welcome offer — one use per profile, non-stacking (Playbook v2.1)"
    }
  }
}
```

---

## 3. Four-brand summary table

| | RDD | SS | SC | Stack |
|---|---|---|---|---|
| List/flow routing | OK | **Fixed 20 Oct** | OK | OK |
| Reusable Klaviyo coupon shell | **Yes** (`WELCOMEBACK`) | No — build new | **Yes** (`V83Q783772`) | No — old one deleted, build new |
| Flow to edit | Build in draft `Tc2jUU`, then swap live | Build in draft `Tuh78w`, then swap live | Edit live `RwnbpC` directly (only one flow exists) | Edit live `T6dVD8` directly (only one flow exists) |
| BigCommerce/Shopify discount | **Blocked** — needs Marketing scope | **Blocked** — needs Marketing scope (shared store) | **Blocked** — needs Marketing scope (shared store) | **Blocked** — needs Shopify Admin access entirely |
| Risk level of the Klaviyo-side work once unblocked | Low (shell + draft flow already exist) | Medium (everything built from scratch) | Low (shell exists; only a live-flow edit, which is its own small risk) | Medium (shell deleted; live-flow edit) |

---

## 4. Controlled test plan per brand (no real customers)

Same structure for all four, adapted per brand's specifics:

1. **Subscribe a dedicated internal test address** to the correct list (`SgePwp`/`TvB2sC`/`TBZWeJ`/`XRDgdY`) — confirms list subscription and triggers the (draft, for testing) welcome flow.
2. **Confirm the welcome flow fires** and the test inbox receives the email with a rendered `{% coupon_code %}` value (not blank, not an error) — use Klaviyo's "Send Test" on the draft/edited flow message, or `render_email_template` with a test profile context.
3. **Redemption check without a real purchase:**
   - BigCommerce (RDD/SS/SC): apply the code via the Storefront Cart API to a test cart, confirm the 10% calculates correctly, abandon the cart.
   - Shopify (Stack): apply via a cart permalink or Draft Order preview, confirm 10% calculates, never charge.
4. **One-use-per-person check:** attempt the same code a second time against the same test customer record; confirm rejection.
5. **Non-stacking check:** attempt the 10% code together with any other active code (a mock EARLY/BF code, or any existing promo) in the same test cart; confirm the platform rejects combining them.
6. **Desktop/mobile appearance:** preview the (still-draft) sign-up form and the welcome email in Klaviyo's built-in previewer at both breakpoints.
7. Record pass/fail in `Black-Friday-2026/Coupon-QA/coupon-qa-matrix.md` (the T4 section there is now corrected to the v2.1 non-stacking rule) before anything is promoted to live.

**What's runnable right now vs. blocked:**

| Test | Runnable today? |
|---|---|
| Form submission, list subscription, flow triggering | **Yes** — pure Klaviyo, once the drafts are built |
| Coupon code renders in the test email | **Yes**, once a real code exists in the Klaviyo coupon pool — which itself needs step 3 (the platform discount) to generate codes from |
| Redemption, one-use, non-stacking | **Blocked** until BigCommerce Marketing scope / Shopify Admin access exists |
| Desktop/mobile appearance | **Yes** — can be done today on the forms already created |

---

## 5. Changes requiring your approval before implementation

1. Editing `Tc2jUU` (RDD draft) and `Tuh78w` (SS draft) — safe (both inert), but still a content change you should sign off on.
2. Editing `RwnbpC` (SC) and `T6dVD8` (Stack) — these are **live** flows; editing their content needs explicit approval even though the edit itself (adding/fixing a merge tag) is narrow.
3. Any `PATCH`/`POST` to a Klaviyo coupon object (all four brands) — all four JSON bodies above are drafted, none sent.
4. Requesting Marketing/Promotions scope on the BigCommerce tokens, and a Shopify Admin API token for Stack.
5. Creating the actual BigCommerce promotions / Shopify discount, once access exists.
6. Deciding SS's coupon placement (email #1 vs. the CTA email) and RDD's $20-vs-10% coexistence question (still open from the remediation plan).
7. Cutting any draft flow live, or pausing a live one.
8. Publishing any of the four sign-up forms.

Nothing above has been done. Today's work was read-only verification (including the two live 403 probes against BigCommerce, which touched nothing and changed nothing) plus this plan.

---

## 6. Recommended implementation order to meet 27 October

1. **Today/tomorrow — get platform access.** Request BigCommerce Marketing scope (RDD + shared SS/SC token) and a Shopify Admin token for Stack. This is the one item that gates everything else and has no Klaviyo-side workaround.
2. **In parallel — decide the two open calls:** RDD $20-vs-10% coexistence, SS coupon-email placement.
3. **Once platform access exists:** create the four 10% discounts (one-use, non-stacking configured at the platform level) — by whoever holds that access, verified against the exact scope table in §1.
4. **Then, in Klaviyo (my side):** populate the coupon pools, wire the merge tags into RDD's and SS's draft flows and SC's and Stack's live flows, using the exact payloads in §2.
5. **Run the full test plan (§4)** for all four brands with internal test addresses.
6. **Only after all four pass:** your sign-off to cut RDD/SS's draft flows live (pausing the old ones), update all four popups' copy to 10%, and publish all four sign-up forms.

Given today is 20 October and the deadline is 27 October, **step 1 is the actual critical path** — everything downstream of it can move quickly once it's unblocked, but nothing meaningful can go live before it.

---

_Report generated 20 October 2026. Read-only Klaviyo and BigCommerce API calls only (including two live Promotions-endpoint probes that returned 403 and changed nothing). One documentation correction (`Coupon-QA/coupon-qa-matrix.md` T4, v1.0→v2.1). No coupon created or activated, no flow edited, no form published, no storefront setting changed._
