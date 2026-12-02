# BF2026 Welcome 10% — Phase 6B: Stack Coupon Integration Complete (21 October 2026)

**Builds on:** Phase 6A (same day blocker, now resolved with your dashboard evidence). **Status:**
local draft updated, new saved template created, nothing live touched.

---

## 1. Blocker Reconciled

Your dashboard evidence (Content → Coupons → Shopify Coupons → Create Shopify Coupon) explains the
Phase 6A API gap precisely: `STACK_WELCOME10_2026` is a **native Shopify Coupon** object, a
different Klaviyo subsystem from the generic platform-agnostic Coupon API (`/api/coupons/`) used
for RDD/SS/SC. That's exactly why it was invisible to the checks I ran — not because it's absent,
but because it lives in a different object model that isn't exposed through that endpoint. Per your
instruction, I've stopped treating the generic API as authoritative for this feature.

I independently verified the tag syntax against Klaviyo's own help article
(https://help.klaviyo.com/hc/en-us/articles/115006155388) rather than taking it only on your word:
confirmed `{% coupon_code 'CouponName' %}`, single quotes, exact case-sensitive name match required.

---

## 2. New Local Draft — v2 created, v1 preserved

| | Path |
|---|---|
| Original (untouched) | `Brands/Stack/Campaigns/Automation/Draft/STACK-WelcomeFlow-Email1-Welcome10pct-draft-v1.html` |
| **New** | `Brands/Stack/Campaigns/Automation/Draft/STACK-WelcomeFlow-Email1-Welcome10pct-draft-v2.html` |

**Changes in v2:**
1. `[[STACK-COUPON-PENDING]]` replaced with `{% coupon_code 'STACK_WELCOME10_2026' %}`.
2. Hero banner added using your exact URL — verified live (HTTP 200, PNG) and verified as a genuine
   1043×521 image (2.00:1 ratio), rendered at 600×300 with aspect lock (`width:100%;height:auto`),
   wrapped in a homepage link, matching the hero pattern already used for RDD/SS/SC. Worth noting:
   this specific email previously had its hero deliberately removed (the live template's own
   internal name literally reads "Remove the hero image section ... Keep everything else" from a
   prior edit) — so this reinstates a slot rather than fighting an existing rule.
3. Coupon box styling changed from placeholder red to brand green, since it's now a real tag, not
   a warning.
4. Disclosure line updated to include the actual 30-day expiry from your coupon settings, alongside
   the existing one-use/non-stacking wording.

---

## 3. HTML Compatibility, Responsiveness, Coupon Rendering — Verified

| Check | Result |
|---|---|
| Tag balance | 7 open / 7 close `<table>` — balanced |
| Responsive classes | Hero and coupon block both use the template's existing `.mp` mobile-padding class and fluid `width:100%;height:auto` image pattern — consistent with the rest of the email, no new breakpoints needed |
| Coupon tag accepted by Klaviyo | **Yes** — the template was actually created via Klaviyo's template-creation API with this exact HTML; no validation error was raised on the tag syntax (see §4) |
| Leftover placeholder check | Confirmed zero — the only remaining mention of `[[STACK-COUPON-PENDING]]` is in v2's own documentation comment describing what changed, not a live block |
| v1 preservation | Confirmed untouched — still contains the original placeholder |

---

## 4. Saved Template Created

| Field | Value |
|---|---|
| Name | `STACK \| Welcome 10% \| Email 1 \| DRAFT` |
| Template ID | **`TNTv74`** |
| Editor link | https://www.klaviyo.com/email-editor/TNTv74/edit |
| Account verified | `ShUAV3` — confirmed via an independent fresh `GET` using only Stack's own key, content-checked to contain both the coupon tag and the hero banner URL |
| Source file | `Brands/Stack/Campaigns/Automation/Draft/STACK-WelcomeFlow-Email1-Welcome10pct-draft-v2.html` |

No validation error was returned by Klaviyo when this template was created — the coupon tag syntax
was accepted. Per your condition #6, since no error occurred, the template was created as
instructed.

**One caveat the API creation step cannot tell us:** creating a *template* object doesn't run it
through Klaviyo's flow-message preview renderer, which is the only place that would actually
resolve `{% coupon_code %}` against a live profile and show a real generated code. That resolution
can only be confirmed by opening this template inside a flow message's preview/test-send in the
Klaviyo UI — recommend doing that as your first visual-review step.

---

## 5. Generating / Verifying Codes & Safe Test Procedure

**On the "0/0" count:** per Klaviyo's own documentation, this is likely normal, not broken — flow-
attached Shopify unique coupons generate codes on demand as subscribers reach that step (unlike
campaigns, which require codes pre-generated for every expected recipient). But this is not yet
confirmed with a real trigger, so don't treat it as checkout-ready until tested.

**Safe test procedure (no real order, no customer-facing send):**
1. In Klaviyo, open flow `T6dVD8` in the UI (view only, don't publish any change here).
2. Use Klaviyo's **"Send test email"** feature on the new template/message content (sends only to
   an email address you specify, e.g. your own) — this does **not** trigger the live flow or notify
   a real subscriber.
3. Check whether the test email renders an actual generated code in place of the `{% coupon_code %}`
   tag, or shows a blank/error. This is the first real signal on whether 0/0 was a transient initial
   state or an active problem.
4. Separately, in Shopify Admin → Discounts, confirm a corresponding price rule now exists with at
   least one generated code after the test send (if Klaviyo's test-send actually allocates one) —
   this cross-checks the Shopify side independently of Klaviyo's own UI.
5. **To test checkout without a real purchase:** add a product to cart on `stackstore.com.au`,
   proceed to the checkout step where the discount code field appears, enter the generated test
   code, and confirm the 10% discount applies correctly to the order total — then **abandon the
   cart before payment** (close the tab / don't enter payment details). This validates the discount
   math and one-use restriction without placing or paying for an order.
6. What to validate specifically: (a) a code actually renders, not a blank tag; (b) the code applies
   exactly 10% off; (c) attempting to reuse the same code in a second cart is rejected (one-use); (d)
   attempting to combine it with any other active discount code is rejected (non-stacking).

---

## 6. Broken `$20` Email — Remediation Plan (not executed)

**Affected message:** flow-action `108386236`, flow-message `V5eSwg`, subject *"Your $20 welcome
offer is expiring soon"* — the 5th email in flow `T6dVD8`. Confirmed again this phase: this is the
only message anywhere in the flow referencing the dead `Stack_Welcome` coupon; Email #1 and the two
A/B variants don't reference any coupon.

**What needs to change:**
1. Replace `{% coupon_code 'Stack_Welcome' %}` with `{% coupon_code 'STACK_WELCOME10_2026' %}` —
   same coupon now used in Email #1, so the offer is consistent across the whole flow rather than
   two different, conflicting promises.
2. Update the subject line and any body copy referencing "$20" to "10%" to match.
3. Since this is email #5 (much later in the sequence than Email #1), consider whether it's still
   needed once Email #1 already carries the real offer — a judgment call for you, not something I'm
   deciding.

**Safest correction path:** this is a live-flow edit, explicitly out of scope for this phase per
your restrictions. Recommend doing it as its own separate, explicitly-approved step once Email #1's
coupon has been real-world tested (§5) and confirmed working — fixing two things at once makes it
harder to isolate which change caused which result if something goes wrong.

---

## 7. Outstanding Blockers

1. **Real-world test not yet run** (§5) — the coupon's actual checkout behavior is unverified.
2. **Email #5's $20/broken-coupon issue** — flagged, plan ready, not executed.
3. Your visual review of the new saved template (`TNTv74`) and the v2 local draft.
4. Your decision on whether/when to attach this template to the live flow — a separate, explicitly-
   approved step, not done here.

**Nothing live was touched.** The existing flow `T6dVD8` is unmodified, no signup form was
published, no discount was created or changed (the coupon already existed from your dashboard
action), no customer email was sent, and RDD/SS/SC were not touched.
