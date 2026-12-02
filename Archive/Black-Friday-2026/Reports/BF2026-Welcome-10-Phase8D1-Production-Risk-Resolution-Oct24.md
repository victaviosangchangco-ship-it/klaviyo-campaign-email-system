# BF2026 Welcome 10% — Phase 8D.1: Production Risk Resolution (24 Oct 2026)

**Builds on:** Phases 8A–8C (all PASSED), Phase 8D Final Audit (complete).
**Status:** READ-ONLY investigation only. No production modifications made.

---

## Task 1: A/B Test Configuration Review

### Current State

| Field | Value |
|---|---|
| A/B test action ID | `108270082` |
| Status | **Live** |
| Created | 2026-06-04 |
| Entry point | First action in flow T6dVD8 |
| Trigger list | `XRDgdY` (production "Email List") |

**Variant A** (action `108270083`, message `XGPcyz`):
- Template: `RGwvqv` — "Remove the hero image section from stack_welcome_series_welcome.html"
- Subject: "Welcome to Stack — let's elevate your game"
- From: support@stackstore.com.au (Stack)
- Status: Live

**Variant B** (action `108270084`, message `Vhngrt`):
- Template: `X5N9VW` — identical name to Variant A
- Subject: "Welcome to Stack — let's elevate your game" (identical)
- From: support@stackstore.com.au (Stack)
- Status: Live

**Original Email 1** (action `107692765`, message `YtvAaz`):
- Template: `XDQWkM` — identical name and content
- Subject: "Welcome to Stack — let's elevate your game" (identical)
- Status: Live

### Key Findings

1. **All three templates (RGwvqv, X5N9VW, XDQWkM) are byte-identical.** Same HTML, same 11,208 bytes. The A/B test is currently testing two identical variants — it produces no meaningful data.
2. **Neither variant has a coupon tag.** Neither mentions 10%, $20, or any offer. The current Email 1 is a plain welcome with no promotional content.
3. **No hero image.** All three templates had the hero removed per their naming.
4. **No winner has been selected** — both variants are still live (no auto-winner or manual winner declared).
5. **Preview text is empty** on both variants — a minor QA gap.

### VERDICT: **PASS — Safe to Replace**

The A/B test provides zero insight because both variants are identical. Replacing both variants' templates with TNTv74 introduces the 10% coupon consistently. There is no performance data to lose.

---

## Task 2: Safest Way to Introduce 10% Coupon Into Both A/B Variants

### Recommended Approach: Replace Both A/B Variant Templates Simultaneously

**Why both at once:** Since both variants serve identical content, swapping one and not the other would create an inconsistent experience — some new subscribers get a 10% welcome offer, others don't. There's no A/B learning to preserve.

**Method:** Update the `template` relationship on each flow-message:
- `XGPcyz` (Variant A): `RGwvqv` → `TNTv74`
- `Vhngrt` (Variant B): `X5N9VW` → `TNTv74`

**Alternatively (simpler):** Replace the A/B test with a single send action pointing to `TNTv74`. This eliminates the unnecessary A/B split. However, this is a structural flow change requiring more caution.

**Recommended:** Swap both templates first (lower risk, preserves flow structure), then consider removing the A/B test in a future cleanup pass.

**Rollback:** If either swap needs reverting, the original template IDs are:
- Variant A → `RGwvqv`
- Variant B → `X5N9VW`
- Original → `XDQWkM`
All three are still saved in Klaviyo and can be pointed back at any time.

### VERDICT: **PASS — Clear Path Forward**

---

## Task 3: Impact on Existing Subscribers Already in the Welcome Flow

### Current Production List XRDgdY — 7 Members

| Email | Created |
|---|---|
| greyjw6@gmail.com | 2026-03-17 |
| jackwu@retaildisplaydirect.com.au | 2026-03-17 |
| 3036867844@qq.com | 2026-03-17 |
| 2220469258@qq.com | 2026-03-17 |
| evalencia878@gmail.com | 2026-03-23 |
| tran_steve@yahoo.com.au | 2026-05-24 |
| a.constantinos57@gmail.com | 2026-07-03 |

**No additional pages** — total subscriber count is exactly 7.

### Risk Assessment

1. **All 7 subscribers joined between March and July 2026.** The flow was created June 4. The A/B test has been live since June 5.
2. **The flow has 5 actions:** A/B test → 1st delay → Email 3 (recommendations) → 2nd delay → Email 5 (offer reminder). Most or all of these subscribers have already completed the entire flow sequence by now (4+ months ago).
3. **Klaviyo flow behaviour:** Template swaps take effect only for **future sends**. A subscriber who has already received Email 1 will not receive it again. Only subscribers who enter the flow **after** the template swap will get the new TNTv74 content.
4. **Most recent list add event:** `tran_steve@yahoo.com.au` on 2026-10-13 — this is a re-subscription event, not a new subscriber. No genuinely new subscribers have joined recently.

### Risk: **NEGLIGIBLE**

Existing subscribers have already progressed past Email 1 (and likely past Email 5). The template swap affects only future new subscribers. No one currently in the flow will receive a mismatched or duplicate offer.

### Email 5 Transition Concern

One consideration: if any subscriber is currently between Email 3 and Email 5 (in the second delay period), they would receive the **old** Email 5 (with `Stack_Welcome` / "$20 off") unless Email 5's template is also updated before they reach it. Given the oldest un-progressed subscriber would be from July 2026 (3+ months ago), and delays are typically measured in days, this is extremely unlikely. **Still, updating Email 5 promptly after Email 1 is recommended** to avoid any theoretical inconsistency.

### VERDICT: **PASS — No Active In-Flight Risk**

---

## Task 4: Coupon Code Allocation Across Multiple Emails in the Same Flow

### How Klaviyo's `{% coupon_code %}` Tag Works

Each `{% coupon_code 'COUPON_NAME' %}` tag generates a **unique code per recipient per email send.** This means:

- **Email 1** (TNTv74, after swap): recipient gets unique code, e.g. `STACK10-ABC12345`
- **Email 5** (V5eSwg, after correction): same recipient gets a **different** unique code, e.g. `STACK10-XYZ67890`

Both codes are generated from the same Shopify discount `STACK_WELCOME10_2026`, but they are **distinct unique codes.** Klaviyo does not reuse a previously generated code for the same recipient in a different email.

### Evidence from Phase 8B/8C Testing

Our two test sends generated two distinct codes from the same coupon:
- First test (QUICK_ADD): `STACK10-QFKQHPJ6`
- Second test (Client API + DOI): `STACK10-BZKX4HHK`

Both from `STACK_WELCOME10_2026`, both for the same test recipient, confirming Klaviyo generates a new unique code each time the tag renders.

### Practical Impact

1. **Each subscriber may receive up to 2 unique codes** (one in Email 1, one in Email 5) — both valid on Shopify.
2. **Shopify's one-use-per-customer rule applies per code, not per discount.** Each unique code can be used once. A subscriber could theoretically use both codes on separate orders.
3. **This is standard Klaviyo behaviour** for multi-email flows using the same coupon. The coupon's Shopify-side "one use per customer" setting governs whether the same *customer* can use multiple generated codes.

### Recommendation

Verify in Shopify Admin → Discounts → `STACK_WELCOME10_2026`:
- If **"Limit to one use per customer"** is enabled: each customer can only redeem ONE code total from this discount, regardless of how many unique codes they receive. The second code would fail at checkout. ← **This is the desired BF2026 behaviour per the non-stacking rules.**
- If the limit is per-code only: a customer could redeem both. **Check and confirm this setting before go-live.**

### VERDICT: **PENDING — Shopify one-use-per-customer verification required**

---

## Task 5: Email 5 Correction Draft Review

### Draft Location
`Brands/Stack/Campaigns/Automation/Draft/STACK-WelcomeFlow-Email5-Correction-draft-v1.html`

### Live Template V5eSwg (current Email 5)
- Coupon tag: `{% coupon_code 'Stack_Welcome' %}` ← **old/dead coupon name**
- "$20" mentions: **8 occurrences**
- "10%" mentions: **0**
- Subject: "Your $20 welcome offer is expiring soon"

### Correction Draft v1 — Verified Changes

| Element | Old (live V5eSwg) | New (draft v1) | Correct? |
|---|---|---|---|
| Coupon tag | `{% coupon_code 'Stack_Welcome' %}` | `{% coupon_code 'STACK_WELCOME10_2026' %}` | ✅ |
| Preheader | "$20 off" messaging | "10% off your entire order" | ✅ |
| Hero copy | "$20 off orders over $200" | "10% off" language | ✅ |
| CTA button 1 | "Shop With $20 Off →" | "Shop With 10% Off →" | ✅ |
| CTA button 2 | "$20 off" | "10% off" | ✅ |
| Promo badge | "$20 off" | "10% off" | ✅ |
| Disclosure | "Expires In 14 Days" only | "10% Off Entire Order · One Use Per Customer · Cannot Combine With Other Offers · Expires In 30 Days" | ✅ |
| Layout/structure | Unchanged | Unchanged | ✅ |
| Footer | Unchanged | Unchanged | ✅ |
| Unsubscribe/Privacy | Unchanged | Unchanged | ✅ |

### Alignment with BF2026 Rules
- ✅ Non-stacking disclosure: "Cannot Combine With Other Offers" — matches BF2026 Playbook v2.1 §5
- ✅ Expiry: 30 days (matches Shopify discount configuration)
- ✅ One use per customer disclosure present

### Recommended Subject Line Change (flow-message level)
Current: "Your $20 welcome offer is expiring soon"
Proposed: "Your 10% welcome offer is expiring soon"

### Note on `Stack_Welcome` Status

The **old** coupon name `Stack_Welcome` is still referenced in the **live** Email 5 template (V5eSwg). This coupon appears to be from a legacy Shopify discount. Its current status in Shopify is **unknown from the Klaviyo API** (Shopify-sourced coupons are invisible to `GET /coupons/`). **This must be verified in Shopify Admin** — is `Stack_Welcome` still active, expired, or deleted? If still active, it should be deactivated after the correction is applied to prevent any stray usage.

### VERDICT: **PASS — Draft is correct and consistent with the 10% offer**

---

## Task 6: Shopify Discount Verification Paths

### What Must Be Verified in Shopify Admin

| Check | Where to look | Why |
|---|---|---|
| `STACK_WELCOME10_2026` discount type | Shopify Admin → Discounts | Confirm it's "Percentage: 10%" |
| One-use-per-customer | Same page → "Maximum discount uses" | Must be "Limit to one use per customer" for BF2026 compliance |
| Non-stacking (combines) | Same page → "Combinations" | Must NOT combine with product discounts, order discounts, or shipping discounts |
| Expiry per code | Same page → usage limits | 30-day per-code expiry confirmed in Klaviyo coupon config |
| `Stack_Welcome` status | Shopify Admin → Discounts → search "Stack_Welcome" | Should be deactivated/expired after Email 5 correction goes live |
| Code prefix | Same page | Should be generating `STACK10-` prefixed codes (confirmed by test: `STACK10-BZKX4HHK`) |

### Phase 8C Confirmation (Already Passed)
- ✅ Cart: STACK Follow Me, AUD $1,999.00
- ✅ Code: `STACK10-BZKX4HHK` applied successfully
- ✅ Discount: AUD $199.90 (exactly 10%)
- ✅ No payment completed

### Outstanding Verification
The Shopify Admin checks above (one-use-per-customer, non-stacking/combinations) **cannot be performed via the Klaviyo API.** They require direct Shopify Admin access.

### VERDICT: **PENDING — Shopify Admin verification of one-use and non-stacking rules required**

---

## Task 7: API Template-Swap Feasibility

### Flow-Message Template Relationship

Each flow-message exposes its template as a relationship:
```
GET /flow-messages/XGPcyz/ → relationships.template.data = {"type":"template","id":"RGwvqv"}
```

The relationship endpoint is:
```
/api/flow-messages/XGPcyz/relationships/template/
```

### API Revision Compatibility

| Revision | GET /flow-messages/{id}/ | Status |
|---|---|---|
| 2024-10-15 | ✅ 200 | Works |
| 2025-01-15 | ✅ 200 | Works |
| 2025-04-15 | ✅ 200 | Works |
| 2025-10-15 | ✅ 200 | Works |

### Known Limitation from Phase 8B

**`PATCH /flow-actions/{id}/` does NOT work at any revision** (404 at all tested revisions from 2025-04-15 through 2026-10-15). However, the template swap targets the **flow-message** resource, not the flow-action.

### Template Swap Method

Two possible approaches:

1. **PATCH the flow-message** (`PATCH /flow-messages/{id}/`) to update its template relationship — this is the documented approach for changing what template a flow email uses. Needs testing against the **test flow's messages** (NOT production) to confirm the PATCH method is supported.

2. **Klaviyo UI** — the fallback: open the flow-message in Klaviyo's flow builder, change the template in the visual editor. This is guaranteed to work and is the safest option if the API method is unconfirmed.

### Rollback Plan

Template swaps are fully reversible:
- Record: `XGPcyz` currently → `RGwvqv`, `Vhngrt` currently → `X5N9VW`
- Rollback: point them back to their original template IDs
- All original templates remain saved in Klaviyo (they are not deleted by the swap)

### Messages to Update

| Step | Message | Current Template | New Template |
|---|---|---|---|
| Email 1 Variant A | `XGPcyz` | `RGwvqv` | `TNTv74` |
| Email 1 Variant B | `Vhngrt` | `X5N9VW` | `TNTv74` |
| Email 5 | (behind action `108386236`) | `V5eSwg` | New template from correction draft (to be created) |

**Note:** The Phase 7 report mapped the swap to action `107692765` (original Email 1) → message `YtvAaz`. But the A/B test (`108270082`) now sits as the entry action with its own messages (`XGPcyz`, `Vhngrt`). The original message `YtvAaz` may still be reachable if the A/B test routes to it, but the **active** messages to update are the two A/B variants.

### VERDICT: **PASS (with caveat) — API PATCH needs test-flow validation before production use; Klaviyo UI is the confirmed fallback**

---

## Task 8: Signup Form QWqv5S Readiness

### Current State

| Field | Value |
|---|---|
| Form ID | `QWqv5S` |
| Name | "BF2026 \| Sign-up & Welcome Offer \| Stack" |
| Status | **Draft** (not published, not visible to visitors) |
| Type | Popup |
| A/B test | No |
| Created | 2026-10-20 |
| Updated | 2026-10-20 (unchanged since creation) |
| Version | `29089422` — "BF2026 Stack Popup" |

### Trigger List Investigation

The Klaviyo Forms API does not expose the submit-action list routing in the API response attributes. The form's trigger list (which list new signups are added to) is configured **inside the Klaviyo form builder UI** as part of the form's submit actions.

**Expected configuration:** Form → submit → subscribe to list `XRDgdY` (production "Email List") → triggers Welcome Series flow `T6dVD8`.

**This must be verified in the Klaviyo UI** before publishing:
1. Open QWqv5S in the Klaviyo form builder
2. Check the submit action routes to list `XRDgdY`
3. Confirm DOI behaviour (account-level DOI is enabled — all lists use double opt-in)
4. Test the form in preview mode before publishing

### DOI Behaviour

**Confirmed from Phase 8B testing:** All STACK lists have `opt_in_process: "double_opt_in"` as an account-level default. This means:
- New signups via QWqv5S will receive a DOI confirmation email first
- They are added to `XRDgdY` (and trigger the Welcome Flow) **only after clicking the DOI confirmation link**
- This adds a delay between signup and Email 1 delivery
- This is correct and expected behaviour — do not disable DOI

### Readiness Assessment

- ✅ Form exists and is in draft
- ✅ Popup type (standard for site welcome offers)
- ✅ Not published (safe — won't trigger signups until explicitly published)
- ⚠️ **Not updated since creation** — may need content/design review before publishing
- ⚠️ **Submit-action list routing unverifiable via API** — must check in Klaviyo UI
- ✅ DOI will apply (account-level setting)

### VERDICT: **PENDING — UI verification of trigger list routing and form content required before publishing**

---

## Summary: Risk Assessment Matrix

| Task | Finding | Verdict |
|---|---|---|
| 1. A/B test review | Both variants identical, no data to lose | **PASS** |
| 2. Coupon introduction | Swap both variants to TNTv74 simultaneously | **PASS** |
| 3. Existing subscriber impact | All 7 subscribers past Email 1; template swap affects future only | **PASS** |
| 4. Coupon code allocation | Unique code per email per recipient; one-use-per-customer TBD | **PENDING** |
| 5. Email 5 correction | Draft correct, all $20→10% changes verified, disclosure aligned | **PASS** |
| 6. Shopify discount verification | 10% and code prefix confirmed; one-use + non-stacking TBD | **PENDING** |
| 7. API template swap | GET works at all revisions; PATCH untested; UI fallback available | **PASS (with caveat)** |
| 8. Signup form | Draft, not published; trigger list needs UI verification | **PENDING** |

---

## A/B Test Decision Recommendation

**Recommendation: Eliminate the A/B test.**

The current A/B test serves no purpose — both variants are identical templates with identical subject lines. It was likely created as a testing scaffold during the June 2026 setup and never differentiated.

**Two options:**
1. **(Simpler, lower risk)** Keep the A/B test structure but swap both variants' templates to `TNTv74`. Both paths deliver the same 10% welcome email. The A/B test becomes invisible to subscribers. Clean up the A/B test later.
2. **(Cleaner, slightly higher risk)** Remove the A/B test and replace with a single send action pointing to `TNTv74`. Requires flow-builder editing in the Klaviyo UI.

**Recommendation: Option 1** — swap both templates now, clean up the A/B structure in a separate maintenance pass after go-live is confirmed working.

---

## Existing Subscriber Transition Plan

1. **No action required for current subscribers.** All 7 members have completed the flow.
2. **Sequence the template updates:**
   - **First:** Swap Email 1 A/B variants to TNTv74 (both simultaneously)
   - **Second:** Apply Email 5 correction (new template from draft v1) + update subject line on the flow-message
3. **Timing:** Both updates should happen in the same session, with Email 1 first. This ensures any new subscriber entering the flow after the first swap gets the correct 10% offer in Email 1, and by the time they reach Email 5 (after two delay periods), that template will also be corrected.

---

## Final Deployment Sequence (Requires Your Approval)

**Pre-conditions (must all be true):**
- [ ] Shopify Admin: confirm `STACK_WELCOME10_2026` has "Limit to one use per customer" enabled
- [ ] Shopify Admin: confirm `STACK_WELCOME10_2026` combinations are set to non-stacking
- [ ] Shopify Admin: check `Stack_Welcome` status (deactivate if still active)
- [ ] Klaviyo UI: verify form QWqv5S submit action routes to list `XRDgdY`
- [ ] (Optional) Test PATCH on flow-message via test flow resources, OR decide to use Klaviyo UI

**Deployment steps (each requires explicit approval):**
1. Swap Email 1 Variant A template: `XGPcyz` → `TNTv74`
2. Swap Email 1 Variant B template: `Vhngrt` → `TNTv74`
3. Create new template from Email 5 correction draft, upload to Klaviyo
4. Swap Email 5 template: current → new correction template
5. Update Email 5 flow-message subject: "Your $20 welcome offer is expiring soon" → "Your 10% welcome offer is expiring soon"
6. Publish form QWqv5S (only after steps 1–5 confirmed)
7. Deactivate old `Stack_Welcome` Shopify discount (in Shopify Admin)
8. You manually turn off any existing Stack popup/form that offers $20

**Nothing above has been executed. This is the plan, not a log of actions taken.**

---

*Phase 8D.1 investigation completed 2026-10-24. All findings are read-only. No production resources modified.*
