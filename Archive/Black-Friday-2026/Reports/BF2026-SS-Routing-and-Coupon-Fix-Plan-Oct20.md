# BF2026 — SS Routing Fix + Four-Brand 10% Coupon Readiness Plan (20 October 2026)

**Author:** Victavios (via Claude Code)
**Builds on:** `BF2026-API-Migration-and-Script-Repair-Oct20.md` (same day, not overwritten).
**Authority:** Black Friday 2026 Playbook **v2.1**.
**Nature of today's actions:** read-only Klaviyo API calls (GET) only. **No list, flow, form, or coupon was changed. Nothing was published or activated.**

---

## PRIORITY 1 — SS subscriber routing investigation

### 1. Which list is the authoritative SS subscriber list?

**`TvB2sC` ("Email List") is the authoritative general-subscriber list.** Evidence, not assumption — I checked every form and flow in the SS account:

| Object | Routes to / triggers from |
|---|---|
| `RtNQjD` — **live** "G | Sign up Form" (the real, current production sign-up popup) | `TvB2sC` |
| `Vd88UG` — **live** "Simple email signup" | `TvB2sC` |
| `TynF9K` — draft "G \| 10% Discount Offer Form" (the unused pre-built 10% form noted in earlier reports) | `TvB2sC` |
| `R7nLAa` — draft "Cyber Monday Offer Form" | `TvB2sC` |
| `VFTZyT` — draft "Black Friday Offer Form \| Archive" | `TvB2sC` |
| `XJspfg` — **live** "Welcome Series" flow | triggers from `TvB2sC` |
| `Tuh78w` — draft "Welcome Series v2" flow | triggers from `TvB2sC` |
| `UnHUmS` — draft BF2026 form (the one in question) | **`Y6Axmi`** ← the only form in the entire account pointing here for a general sign-up purpose |
| `YqEKCY` — **live** "Back in Stock - Boutique" | `Y6Axmi` |

**`Y6Axmi` ("Safety Sector Customer List")** is used by exactly one other thing: the Back in Stock form — a narrow, transactional-intent list (people asking to be notified about a specific product), not a general marketing-signup list. Its name ("Customer List") and its isolation from every other sign-up mechanism both point the same way.

### 2. Which list does the existing live sign-up form use?

`RtNQjD` (the real, currently-live SS sign-up popup) → **`TvB2sC`**.

### 3. Which list triggers the current Welcome Series?

Both the live `XJspfg` and the draft `Tuh78w` → **`TvB2sC`**. Neither flow has any trigger on `Y6Axmi`.

### 4. Is changing the BF2026 form's destination the safest fix?

**Yes — this is the minimum, lowest-risk correction.** The alternative (adding `Y6Axmi` as a second trigger list on the live Welcome Series flow, or building a parallel flow for `Y6Axmi`) would mean editing a **live** flow or duplicating automation logic — both riskier and unnecessary, since `TvB2sC` already does exactly what's needed and every other SS sign-up surface already uses it. Repointing `UnHUmS` from `Y6Axmi` to `TvB2sC` is a **single-field change on a form that is still in draft** — it touches nothing live.

### 5. Consent, segmentation, and welcome-automation effects of switching

| Aspect | `Y6Axmi` (current, wrong) | `TvB2sC` (recommended) |
|---|---|---|
| Opt-in process | **double_opt_in** — subscriber must click a confirmation link before being fully subscribed | **single_opt_in** — subscriber is fully subscribed immediately on form submit |
| List purpose/name | "Safety Sector Customer List" — implies existing/actual customers | "Email List" — the general marketing list every other SS sign-up form feeds |
| Welcome flow coverage | **None** — a subscriber here never enters any automation today | Full coverage — enters the live "Welcome Series" immediately |
| Effect of switching | — | **A new BF2026 SS subscriber will, for the first time, actually enter the welcome flow and (once §2 below is built) receive the 10% coupon.** They'll be live/active immediately (single opt-in) rather than waiting on an email confirmation click, which matters for timing when you test the "new subscriber gets a coupon" flow in §5 of the remediation plan. |

**One cross-brand nuance worth flagging, not a reason to reconsider:** RDD's equivalent list (`SgePwp`) and SC's (`TBZWeJ`) are both **double_opt_in**, unlike SS's `TvB2sC` (single_opt_in). So SS's general list behaves differently from its sibling brands on confirmation requirements — that's a pre-existing SS-specific choice, not something this fix changes or should change; I'm noting it only so the difference in "when does the welcome email actually fire" between SS and the other two brands doesn't surprise anyone during testing.

### Recommendation

**Change `UnHUmS`'s button action `list_id` from `Y6Axmi` to `TvB2sC`.** This is a one-line change to a draft form, requires no flow edit, and brings SS in line with how every other sign-up surface in its own account already works. **Not done — awaiting your approval**, per your instruction not to change any list or live flow yet.

---

## PRIORITY 2 — Four-brand 10% coupon readiness: reuse vs. replace

I checked whether the existing Klaviyo coupon shells can be reused instead of building from scratch.

### RDD (`WELCOMEBACK`) and SC (`V83Q783772`) — likely reusable shells, not dead ends

Both coupon objects are **structurally identical**: same description ("valid for 1 year"), same `monitor_configuration` (`low_balance_threshold: 500`), same `assigner_configuration` (`used: ASSIGN_IF_EXPIRED`, `unused_expired: ALWAYS_ASSIGN`). That's not a coincidence — it strongly indicates both were created from the same template/process at some earlier point, intending to be populated with real codes later, and that population step was simply never completed. **This means the Klaviyo-side scaffolding already exists and is sensibly configured** (auto-reassign on expiry, low-balance monitoring) — what's missing for both is purely the **code pool** and a link to a real, verified commerce-platform discount rule. Recommendation: **reuse these two coupon objects** (rename `description` to reflect "10% first-subscription offer" once terms are confirmed) rather than deleting and recreating them.

### SS — nothing to reuse

Zero coupon objects exist in the SS account at all. There's no shell, no history, nothing partially built. This one is a clean build from scratch — not a repair.

### Stack — the shell itself is gone

`Stack_Welcome` is a 404; the object was deleted, not just emptied (unlike RDD/SC). There is nothing to reuse at the Klaviyo coupon-object level. As noted in the remediation plan, the most likely cause is a Shopify-side discount deletion propagating through Klaviyo's Shopify-discount sync — **that hypothesis still needs Shopify Admin confirmation**, which this project doesn't have access to. Until someone checks Shopify Admin → Discounts for a `Stack_Welcome`-named record, I can't tell you whether "restore" is even on the table; **recreating fresh is the safer assumption to plan around.**

### Can I verify the underlying BigCommerce/Shopify discount configuration itself?

**No — still blocked, as in every prior report.** This codebase has no BigCommerce promotions module and no Shopify integration at all (I re-confirmed this when I checked `platform/integrations/`). I cannot see whether a real "10% off, one-time, no-combine" promotion already exists on any of the four storefronts, or needs to be created fresh. **Do not treat my RDD/SC "likely reusable shell" finding as proof a working BigCommerce promotion already exists** — it only tells you the Klaviyo-side object is reusable; the actual discount rule and its terms (percentage, usage cap, combination rules) can only be confirmed by someone with BigCommerce/Shopify access.

---

## PRIORITY 3 — Per-brand implementation checklist (Klaviyo vs. BigCommerce/Shopify)

| Step | RDD | SS | SC | Stack | Done via |
|---|---|---|---|---|---|
| **Form → list routing** | Already correct (`X4y8Br` → `SgePwp`) | **Needs fix**: `UnHUmS` → change `Y6Axmi` to `TvB2sC` | Already correct (`RfCFgK` → `TBZWeJ`) | Already correct (`QWqv5S` → `XRDgdY`) | **Klaviyo** |
| **Welcome flow trigger matches the form's list** | Yes (`RK7XtN`/`Tc2jUU` both on `SgePwp`) | Yes, once the fix above is applied (`XJspfg`/`Tuh78w` on `TvB2sC`) | Yes (`RwnbpC` on `TBZWeJ`) | Yes (`T6dVD8` on `XRDgdY`) | **Klaviyo** |
| **Coupon object exists (Klaviyo side)** | Yes, reusable (`WELCOMEBACK`) | **Must create new** | Yes, reusable (`V83Q783772`) | **Must recreate** (old one deleted) | **Klaviyo**, but see next row |
| **Underlying 10% discount rule (platform side)** | **Unverified — needs BigCommerce access** | **Unverified — needs BigCommerce access** | **Unverified — needs BigCommerce access** | **Unverified — needs Shopify access** | **BigCommerce / Shopify — BLOCKED here** |
| **Coupon code pool populated + synced into the Klaviyo coupon object** | Pending the discount rule above | Pending both the new coupon object and the discount rule | Pending the discount rule above | Pending both the new coupon object and the discount rule | **Depends on platform step above**, then **Klaviyo** |
| **Coupon delivery wired into the welcome email** (`{% coupon_code %}` tag in the actual template body, not just the subject line) | Not done — both flows' subject lines promise a code the body never delivers | Not started — flow doesn't mention a code anywhere yet | Not done — flow doesn't mention a code anywhere yet | Not done — tag exists but points at a dead coupon | **Klaviyo** |
| **One-use-per-person restriction** | **Unverified — BigCommerce** (`max_uses_per_customer`) | **Unverified — BigCommerce** | **Unverified — BigCommerce** | **Unverified — Shopify** ("Limit to one use per customer") | **BigCommerce / Shopify — BLOCKED here** |
| **Non-stacking with EARLY/BF codes** | **Unverified — BigCommerce** combination/exclusion rules | **Unverified — BigCommerce** | **Unverified — BigCommerce** | N/A — Stack gets no EARLY/BF codes per the Playbook, but should still not combine with any other Stack-side discount — **Unverified — Shopify** | **BigCommerce / Shopify — BLOCKED here** |
| **Controlled testing** (internal test address, cart-API/draft-order redemption check, no real customers) | Not started | Not started | Not started | Not started | **Klaviyo + BigCommerce/Shopify**, once the above exist |
| **Publishing readiness** (form live, flow live, popup copy matches the real offer) | Blocked on all of the above | Blocked on all of the above (plus the routing fix) | Blocked on all of the above | Blocked on all of the above | — |

**Summary of what's actually achievable from inside this project right now, with no further access:**
1. The SS routing fix (Priority 1) — a Klaviyo-only change.
2. Deciding RDD's $20-vs-10%-flow question (already flagged in the remediation plan).
3. Drafting (not activating) the exact coupon objects, email copy, and `{% coupon_code %}` wiring for all four brands, ready to go live the moment real discount codes exist.

**Everything else is genuinely gated on BigCommerce and Shopify access this project does not have** — that has been true in every report today and remains the actual critical path to 27 October.

---

## Exact changes requiring your approval before implementation

1. **SS: repoint `UnHUmS`'s list from `Y6Axmi` to `TvB2sC`** (Priority 1 recommendation) — a draft-form edit, no live system touched, but still a change you should explicitly approve.
2. **Any coupon object creation or edit** — reusing `WELCOMEBACK`/`V83Q783772` (renaming/repurposing them) or creating new ones for SS and Stack.
3. **Any BigCommerce promotion or Shopify discount creation/edit** — needs someone with that access; I can't do this from here regardless of approval.
4. **Any welcome-flow content edit** (adding the real `{% coupon_code %}` tag, rewriting subject lines) — for any of the four flows, live or draft.
5. **Turning any draft flow live, or pausing a live one.**
6. **Any popup copy change** on a live form (RDD's `VVNF2R`, SS's `RtNQjD`, SC's `TNqr7f`).
7. **Publishing any of the four BF2026 draft forms.**

Nothing above has been done. Today's work was entirely read-only investigation plus this plan.

---

_Report generated 20 October 2026. Read-only Klaviyo API calls only. No list, flow, form, or coupon was changed. Nothing published or activated._
