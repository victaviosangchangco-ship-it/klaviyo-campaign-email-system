# BF2026 — SS BF2026 Form Routing Fix Applied (20 October 2026)

**Author:** Victavios (via Claude Code)
**Authorized by:** user approval, this conversation, scoped exactly to the change below.
**Account:** Safety Sector (`T7SuPP`)
**Form:** `UnHUmS` ("BF2026 | Black Friday Early Access | SS")

---

## What was changed

**Only the form's subscriber-destination `list_id`.** Nothing else.

| | Before | After |
|---|---|---|
| `list_id` | `Y6Axmi` ("Safety Sector Customer List") | **`TvB2sC`** ("Email List") |
| Form status (top-level) | `draft` | `draft` — **unchanged** |
| Version/popup status | `draft` | `draft` — **unchanged** |
| Background color | `#1c1c1e` | `#1c1c1e` — unchanged |
| Headline | "BLACK FRIDAY IS ON THE WAY" | unchanged |
| CTA label | "GET EARLY ACCESS" | unchanged |
| Thank-you step copy | "You're on the list!" | unchanged |
| Privacy policy link | safetysector.com.au/privacy-policy | unchanged |
| Trigger | `unidentified_profiles` + 5s delay | unchanged |
| Step count | 2 | unchanged |

## How it was done

1. **Pre-flight (read-only):** confirmed the form's top-level status was `draft` and every version was `draft` (not live) before touching anything; confirmed exactly one `list_id` occurrence in the current definition and that it was `Y6Axmi` as expected; re-confirmed `TvB2sC`'s identity ("Email List") via a separate `GET /lists/`. If any of these checks had failed, the script was written to abort with no write attempted — none of them did.
2. **The supported method:** Klaviyo's Forms API does not expose a way to patch a single nested field — the whole `definition.versions` structure must be read back and resubmitted via `PATCH /api/forms/{id}/`. So the fix was: GET the current full definition, replace the one string `"Y6Axmi"` with `"TvB2sC"` everywhere it appeared (it appeared exactly once, inside the button's `action.properties.list_id`), and PATCH that modified structure back — no field was reconstructed from scratch, so no content could drift.
3. **One technical wrinkle, noted for the record:** `PATCH /forms/` only accepts Klaviyo API revisions dated after 2026-07-15 (I had been using an older pinned revision for GETs, which Klaviyo accepts for reads but rejects for this write). I used `2026-10-15` for the PATCH call only, after confirming via a harmless empty-body probe PATCH that the revision was accepted before sending the real change.
4. **Independent read-back verification (separate GET call, after the PATCH):** confirmed `list_id` is now `TvB2sC` only (no trace of `Y6Axmi` remaining anywhere in the definition), confirmed the form is still `draft` at both the top level and the version level, and spot-checked that the headline, CTA, thank-you copy, consent/privacy link, background color, trigger config, and step count are all byte-identical to before.

## Requirement-by-requirement confirmation

1. **Form was in Draft before editing** — confirmed, both top-level and version-level.
2. **`TvB2sC` is the authoritative SS subscriber list** — confirmed again today (and in the prior report): it's what the live sign-up form, the live "Simple email signup" form, and both welcome flows already use.
3. **Only the `list_id` was updated**, via the only method the Klaviyo Forms API supports for this (full-definition PATCH with everything else passed through unchanged) — confirmed by the before/after diff above.
4. **Design, copy, consent, display rules, and all unrelated configuration preserved** — confirmed by direct comparison (see table above).
5. **Read-back verification performed** — a fresh, independent `GET` after the `PATCH`, not just trusting the `PATCH` response.
6. **Form remains unpublished** — confirmed `draft` at both levels, post-change.
7. **Welcome flow trigger checked against the new list** — both SS "Added to List" flows (`XJspfg`, live, and `Tuh78w`, draft) trigger from `TvB2sC`. **A new BF2026 SS subscriber will now actually enter the live Welcome Series flow**, which was not true before this fix.

## Strict restrictions — confirmed honored

- Form was **not published**.
- No other SS form or the live welcome flow's content was touched — only the one field on the one draft form.
- No coupon was created or activated.
- **RDD, SC, and Stack were not touched** — this session only authenticated against the SS account.
- Opt-in settings were not changed — `TvB2sC` was already single-opt-in before today; nothing about either list's opt-in configuration was modified.
- No customer email was sent.

---

## Remaining four-brand 10% welcome-coupon blockers (unchanged by this fix)

This fix solves SS's **routing** problem — subscribers now reach a welcome flow at all. It does **not** solve the **coupon** problem for any brand. As of right now:

| Brand | Routing | Coupon object | Usable codes | Welcome email delivers a code |
|---|---|---|---|---|
| RDD | OK | `WELCOMEBACK` exists | **No — 0 codes** | No — two flows promise one, neither's template body delivers it |
| SS | **Fixed today** | **None exist** | N/A | No — flows don't mention a coupon at all yet |
| SC | OK | `V83Q783772` exists | **No — 0 codes** | No — flow doesn't mention a coupon yet |
| Stack | OK | **Deleted** (`Stack_Welcome` → 404) | **No — expired 3 months ago** | Tag exists in template but points at a dead coupon |

**The actual critical-path blocker for all four brands is unchanged:** a real, verified 10% discount needs to exist on each commerce platform (BigCommerce ×3, Shopify ×1) with one-use-per-customer and non-stacking configured — and this project has no BigCommerce-promotions or Shopify-Admin access to create or verify that. Until that access is provided (or someone with it acts directly), none of the four brands can actually deliver a working 10% first-subscription coupon, regardless of how clean the Klaviyo-side routing and form work is.

---

_Report generated 20 October 2026. One write action taken: a single `list_id` field update on SS draft form `UnHUmS`, verified before and after. No other change made to any brand._
