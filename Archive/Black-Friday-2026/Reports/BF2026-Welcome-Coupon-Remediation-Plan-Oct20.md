# BF2026 — Welcome Coupon Remediation Plan (20 October 2026)

**Author:** Victavios (via Claude Code)
**Builds on:** `BF2026-Forms-Audit-Oct20.md` and `BF2026-Four-Brand-Forms-Readiness-Oct20.md` (same day, not overwritten).
**Authority:** Black Friday 2026 Playbook v2.1, pp.5–6.
**Nature of this document:** investigation + plan only. No live flow was edited, no coupon was created or activated, no storefront setting was changed, and no form was published. The only actions taken today were read-only Klaviyo API calls (GET).

---

## 1. Stack — `Stack_Welcome` repair options

**What I found (recap + new detail):** the live "Welcome series" flow (`T6dVD8`) references `{% coupon_code 'Stack_Welcome' %}` in its second email. `GET /coupons/Stack_Welcome/` returns 404 (the Coupon object itself is gone). The `coupon-codes` endpoint still returns 11 orphaned codes tied to that deleted coupon id, all expiring `2026-07-25` (already 3 months past).

**Working hypothesis on *why* it's deleted — needs Shopify-side confirmation, not assumed as fact:** Klaviyo has a native Shopify-Discounts integration where a Shopify discount code can sync into Klaviyo as a Coupon object automatically. The naming (`Stack_Welcome`), the 14-day expiry pattern visible in the template copy ("Expires In 14 Days"), and a clean 404 (not an error, not a permissions issue) are all consistent with: **the underlying Shopify discount was deleted or deactivated on the Shopify side, and Klaviyo's sync then removed or orphaned the linked Coupon object.** I cannot confirm this — I have no Shopify Admin API credentials in this project, and no Shopify integration module exists in this codebase (`platform/integrations/` has BigCommerce, Lark, and Klaviyo only — nothing for Shopify).

**Two repair paths, both equally safe from the Klaviyo side, differing in Shopify-side work:**

| Path | Klaviyo-side work | Shopify-side work | Risk |
|---|---|---|---|
| **A — Restore** | None, if the Shopify discount still exists and just needs re-syncing/re-enabling | Find the original Shopify discount (likely named/coded `Stack_Welcome` or similar) in Shopify Admin → Discounts; if present but inactive, reactivate it; if deleted, it cannot be "restored" — Shopify permanently deletes discount records | Low effort **if** the Shopify record still exists |
| **B — Replace** | Create a brand-new Klaviyo coupon (e.g. `Stack_Welcome10`) with a fresh code pool, update the flow's merge tag to the new coupon id | Create a brand-new Shopify discount: 10% off, one-use-per-customer, set to NOT combine with other discounts (Shopify's "Combinations" setting — order discounts/product discounts/shipping discounts, each toggled off against other codes) | Clean slate, no dependency on finding/restoring a deleted record — **this is the path I'd recommend**, since it also gets Stack to the Playbook-mandated 10% (the old offer was $20/$200, not 10%) in one move instead of two |

**Exact repair procedure for Path B (recommended), once you approve it:**
1. In Shopify Admin → Discounts, create a new automatic-or-code discount: 10% off, "Limit to one use per customer" checked, combinations with product/order/shipping discounts all unchecked (so it can't stack with anything, including any future BF/EARLY equivalents on Stack — though per the Playbook, Stack gets no BF emails/codes at all, so this is mostly about not stacking with any other Shopify-side promo).
2. Confirm (in the Klaviyo UI, Shopify integration settings) that Klaviyo's Shopify-Discounts sync is enabled and picks up the new discount as a Coupon object.
3. `GET /coupons/` on the Stack account to confirm the new coupon object appears with a populated code pool.
4. Update the `{% coupon_code '...' %}` tag in the "Your $20 welcome offer is expiring soon" email template to the new coupon id, and rewrite that email's copy from "$20 off orders over $200" to "10% off your first order" (matches Bruce's "JOIN STACK & SAVE 10%" direction already used in the new sign-up form's copy).
5. Test per §5 below before touching the live flow for real.

**I have not done any of steps 1–4.** Step 1 needs someone with Shopify Admin access (not available to me here).

---

## 2. RDD — full delivery-mechanism verification + safest 10% transition

**New finding today, beyond the earlier audit:** RDD actually has **two** "Added to List" flows on list `SgePwp`, not one:

- **`RK7XtN` — "Welcome Series Flow" — LIVE.** 4 emails, zero coupon/discount content anywhere (confirmed from template source comments: *"no discount — explicit flow requirement"*).
- **`Tc2jUU` — "Welcome Series Flow v2 - New Logic" — DRAFT, created 27 Aug 2026, never activated.** Its 4 email **subject lines and preview text** promise a code — mostly "$20", but one subject line inconsistently says *"Why Businesses Buy From Us! (plus your 10% code)"* — a mix of $20 and 10% language within the same unfinished draft. **I opened the actual email body template (`YzhYsm`, email #1) and it contains no coupon code block, no discount mention of any kind** — just generic welcome copy and product-category buttons. So v2 has the same underlying defect as v1: the subject line promises a code, the body never delivers one.

**Conclusion: neither of RDD's two welcome flows currently has a working coupon-delivery mechanism.** The live popup (`VVNF2R`) promises "$20 off your first order of $200+"; the only coupon object in the account (`WELCOMEBACK`) has **zero coupon-codes** assigned to it — it's an empty shell, never populated.

**Safest transition path (plan only, not executed):**

1. **Do not patch the live flow (`RK7XtN`) directly first.** Build and fully test the fix in the already-draft `Tc2jUU` (zero customer risk while in draft), since it's structurally closer to what's needed (4-email cadence already built) and currently inert.
2. **Standardize `Tc2jUU`'s copy to 10% only** — fix the stray "10%" vs "$20" inconsistency by rewriting all four subject lines/previews to consistently say 10%, matching Bruce's mandated offer.
3. **Create a real `RDD_WELCOME10` coupon** (10%, one-use, non-stacking configured in BigCommerce — see §4) and add the actual `{% coupon_code %}` merge tag to the first email's body (`YzhYsm` or a new template), not just the subject line.
4. **Test thoroughly per §5** using `Tc2jUU` while it's still in draft (drafts can be tested via "Send Test" without going live).
5. **Only once tested:** turn `Tc2jUU` live and pause/archive `RK7XtN` in the same change (so a subscriber is never caught in both), and update the live popup `VVNF2R`'s copy from "$20/$200" to "10%" at the same time so the on-site promise matches what the flow now actually delivers.
6. **Decide first** whether the $20/$200 tier is retired or kept as a *separate* loyalty mechanic alongside the new 10% first-sub coupon — the Playbook only mandates the 10% offer; it doesn't say to remove an unrelated existing promotion. Flagging this as a decision for you/Bruce, not something I'll assume.

**Nothing in this section has been done.** `RK7XtN`, `Tc2jUU`, `VVNF2R`, and `WELCOMEBACK` are all untouched.

---

## 3. SS and SC — minimum additional API permissions needed

Both brands' dedicated forms keys (`SS_FORMS_API_KEY`, `SC_FORMS_API_KEY`) currently have `forms:read`, `forms:write`, `lists:read` only. Live 403 responses today named the exact missing scopes:

| Scope (Klaviyo UI name) | Needed for | Current state |
|---|---|---|
| **Flows: Read** | Listing/inspecting "Added to List" welcome flows, their actions, and email templates — exactly what let me find RDD's and Stack's broken mechanisms | Missing on both SS and SC keys |
| **Coupons: Read** | Checking whether a real coupon object exists, its code pool, and expiry — exactly what exposed Stack's deleted coupon and RDD's empty one | Missing on both SS and SC keys |
| **Accounts: Read** | Nice-to-have for identity cross-checks (not strictly required for the above) | Missing on both, but non-blocking |

**Exact ask for whoever manages the SS/SC Klaviyo UI:** edit the existing "SS Blackfriday Automation" / "SC Blackfriday Automation" keys (or the dedicated forms keys) to add Flows: Read and Coupons: Read, same pattern as the keys already work for Forms. No new key needs to be created — this is a scope edit on the existing one. Once added, I can repeat exactly the same investigation done for RDD and Stack today, with no further code changes needed on my end.

---

## 4. One-use-per-person and non-stacking — platform-level verification

**Important distinction, stated plainly:** Klaviyo's Coupon/coupon-code objects only track *assignment* (which code went to which profile) and *expiry*. They do **not** enforce usage limits or stacking rules at checkout — that enforcement happens entirely on the commerce platform:

- **BigCommerce (RDD, SS, SC):** promotions are configured via the Promotions API/UI with fields like `max_uses` (total redemptions) and `max_uses_per_customer` (the actual one-use-per-person lever), plus "Reward Exclusions"/combination rules to prevent stacking with other active promotions.
- **Shopify (Stack):** discounts have a "Limit to one use per customer" checkbox and a "Combinations" section (toggle whether the discount can combine with other product, order, or shipping discounts).

**Current access status: BLOCKED for verification from this project.** This codebase's `platform/integrations/` has adapters for BigCommerce (product catalog only — I grepped the whole platform for "coupon/promotion/discount" and found no BigCommerce promotions module), Lark, and Klaviyo. **There is no coupon/promotion-reading code for BigCommerce, and no Shopify integration at all.** I cannot verify or configure one-use-per-person or non-stacking restrictions from here. This needs either:
(a) direct Klaviyo MCP/API access is not the right tool — someone with BigCommerce Store Control Panel access (RDD/SS/SC) and Shopify Admin access (Stack) needs to configure and screenshot/confirm these settings, or
(b) if you want me to verify programmatically, I'd need BigCommerce API credentials with promotions read/write scope and a Shopify Admin API access token added to this project's `.env` setup (same pattern as the Klaviyo keys) — I can build the verification tooling once those exist, same as I did for Klaviyo today.

---

## 5. Step-by-step implementation + testing checklist (no real customers)

This is the sequence I'd follow once coupons are created and flows are rebuilt (§1–2), **for your approval before I touch anything live:**

1. **Build in draft/test only.** New coupon creation, flow edits, and template edits all happen in draft flows (`Tc2jUU` for RDD, a cloned/draft copy of `T6dVD8` for Stack, and whatever the SS/SC equivalents turn out to be once §3 is resolved) — never on a currently-live flow first.
2. **Controlled test subscription.** Use one or two dedicated internal test email addresses (yours or mine, clearly not real customer addresses) and actually subscribe them to the relevant list — this is the normal, safe way to trigger a Klaviyo flow end-to-end, and does not touch any real customer.
3. **Validate the email renders a real code.** Either via Klaviyo's "Send Test" on the draft flow's email, or via the `render_email_template` API with a test profile context — confirm the `{% coupon_code %}` tag resolves to an actual, non-expired code rather than rendering blank or erroring.
4. **Validate redemption mechanics without a real purchase:**
   - **BigCommerce (RDD/SS/SC):** apply the test code to a cart via the Storefront Cart API (add item, apply coupon, read back the calculated discount) and abandon the cart — never complete checkout. Confirm `max_uses_per_customer` rejects a second application of the same code to the same customer record.
   - **Shopify (Stack):** apply the test code via a cart permalink or Draft Order preview (both let you see the calculated discount without charging a card), and confirm a second use is rejected.
5. **Validate non-stacking.** In the same test cart, attempt to apply the 10% welcome code together with a second code (any other active discount, or a mocked EARLY/BF code once those exist) and confirm the platform rejects the combination rather than applying both.
6. **Record results in this project** (`Black-Friday-2026/Coupon-QA/`) before promoting anything to live — pass/fail per brand, per check.
7. **Only after all four brands pass:** turn the relevant draft flow live, update the matching sign-up popup's copy to match, and only then move the sign-up form itself from draft toward "ready to publish" (publishing itself still needs your separate go-ahead per the project's draft-only default).

---

## 6. Changes that require your explicit approval before I touch them

Everything that writes to a live system or changes customer-facing promises:

- Creating any new coupon object (Klaviyo-side) for any brand.
- Creating or editing any BigCommerce promotion or Shopify discount.
- Editing the content of any flow, draft or live (`RK7XtN`, `Tc2jUU`, `T6dVD8`, or SS/SC equivalents once found).
- Turning any draft flow live, or pausing/archiving a live flow.
- Changing the copy of any live sign-up popup (`VVNF2R`, `U3ei4Y`, SS's `RtNQjD`, SC's `TNqr7f`).
- Publishing any of the four BF2026 draft sign-up forms (`X4y8Br`, `UnHUmS`, `RfCFgK`, `QWqv5S`).
- The RDD "keep $20 alongside 10%, or retire it" decision (§2.6).
- Granting the SS/SC key scope changes (§3) — a Klaviyo UI action only you or whoever owns those accounts can do.
- Adding BigCommerce/Shopify API credentials to this project if you want programmatic verification instead of manual (§4).

I have not done any of the above. Everything today was read-only GET calls plus this planning document.

---

## 7. Exact next actions to reach 27 October

In order:

1. **You/Bruce decide:** RDD $20-vs-10% (§2.6), and whether Stack repair goes via Path A (restore) or Path B (replace — recommended) (§1).
2. **Shopify access:** someone with Shopify Admin for Stack checks whether the original `Stack_Welcome` discount still exists (informs which path is even possible) and, once decided, creates/reactivates the 10% discount with one-use + no-combine settings.
3. **BigCommerce access:** someone with BigCommerce Store Control Panel access for RDD/SS/SC creates the equivalent 10% promotions with `max_uses_per_customer: 1` and combination exclusions.
4. **Klaviyo UI scope edit:** add Flows: Read + Coupons: Read to the SS and SC keys (§3) — 5 minutes, unblocks the same investigation already done for RDD/Stack.
5. **Once 2–4 are done, tell me** and I'll: wire the real coupon codes into each brand's (draft) welcome flow, standardize RDD's `Tc2jUU` copy to 10%-only, and run the full test sequence in §5 using internal test addresses only — reporting pass/fail per brand before anything goes live.
6. **After tests pass:** your go-ahead to flip each flow live, update each live popup's copy, and finally publish each sign-up form — each a separate explicit approval, not a bundled one.

Given today is 20 October and the deadline is 27 October, steps 1–4 above (none of which I can do myself — they need Shopify/BigCommerce access and a product decision) are the actual critical path, not anything further I can investigate from inside this Klaviyo-only project.

---

_Report generated 20 October 2026. Read-only Klaviyo API calls only. No coupon created or activated, no flow edited, no form published, no storefront setting changed._
