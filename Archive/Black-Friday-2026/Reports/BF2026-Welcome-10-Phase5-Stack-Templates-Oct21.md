# BF2026 Welcome 10% — Phase 5: Stack Onboarding & Klaviyo Saved Templates (21 October 2026)

**Builds on:** Phase 3 and Phase 4 reports (same day). RDD/SS/SC audits not repeated.
**Status:** 3 new Klaviyo saved templates created (RDD, SS, SC) + 1 new local Stack HTML draft.
No live flow edited, no coupon created/modified, no form published, no existing $20 popup
disabled (per your explicit instruction to turn those off yourself on 27 Oct).

---

## 1. STACK API Configuration — Verified

A new key was provided via `STACK Flows Automation.txt`, pasted directly in chat. **It was never
echoed, logged, or printed anywhere in this session** — I compared it programmatically against the
existing stored key (no match: different key, same account) and saved it as a new variable rather
than overwriting the existing one, mirroring this project's established SS/SC pattern of separate
`_KLAVIYO_API_KEY` and `_FORMS_API_KEY` credentials per brand:

- Added to `Brands/Stack/.env` (git-ignored) as `STACK_FLOWS_API_KEY`.
- Existing `STACK_KLAVIYO_API_KEY` (provided 20 Oct) left untouched.

**Verification (read-only):**
- `GET /api/accounts/` → account ID `ShUAV3`, organization name "Stack" — **confirmed correct
  account before anything else was attempted.**
- Scope check: forms read ✅, flows read ✅, templates read ✅, templates write ✅ (used to create
  nothing until the draft content was ready — see §4).
- No scope failures encountered. Stack's new key has everything needed for this phase.

---

## 2. RDD / SS / SC — Reused Existing Drafts, Not Recreated

Per your instruction, the three HTML files from Phase 4 were used as-is:
- `Brands/RDD/Campaigns/Automation/Draft/RDD-WelcomeFlow-Email1-Welcome10pct-draft-v1.html`
- `Brands/SS/Campaigns/Automation/Draft/SS-WelcomeFlow-Email1-Welcome10pct-draft-v1.html`
- `Brands/SC/Campaigns/Automation/Draft/SC-WelcomeFlow-Email1-Welcome10pct-draft-v1.html`

No changes made to any of these files this phase.

---

## 3. STACK Welcome Flow Email #1 — New Local Draft

**Actual first-sent email identified:** flow `T6dVD8`, flow-action `107692765`, template `XDQWkM`,
subject *"Welcome to Stack — let's elevate your game."* (Not the A/B variants, not the later-stage
emails — this one fires first for every new subscriber.)

**Saved to:** `Brands/Stack/Campaigns/Automation/Draft/STACK-WelcomeFlow-Email1-Welcome10pct-draft-v1.html`

The brand folder is `Brands/Stack/` (title case, matching this project's existing structure — not
`Brands/STACK/` as your prompt suggested). I followed the established convention and am reporting
the actual final path here, as instructed.

**E-commerce platform — VERIFIED, not assumed:** a public, read-only HTTP check against
`stackstore.com.au` (the domain in the live template's own CTA links) returned hard Shopify
evidence: `_shopify_essential`/`_shopify_analytics`/`_shopify_marketing` cookies, `cdn.shopify.com`
preconnect links, `shopify-complexity-score` response headers, and `/cdn/shop/t/4/` theme asset
paths. **This resolves the previously-open "Shopify vs BigCommerce" question for Stack with
concrete evidence**, not a carried-over assumption.

**Coupon handling — no code invented:** zero Klaviyo coupon objects exist in Stack's account
(re-confirmed this phase). The draft uses a visually distinct, unmistakable internal placeholder —
`[[STACK-COUPON-PENDING]]` — in a red-dashed box with an explicit "INTERNAL PLACEHOLDER — not a
working code" label beneath it. This can never be mistaken for a real code if the file is opened
without context.

**$20/expired-coupon issue flagged, not fixed:** the broken `{% coupon_code 'Stack_Welcome' %}`
reference lives only in a *different*, later email — flow-action `108386236`, *"Your $20 welcome
offer is expiring soon"* (re-confirmed 404 on the underlying coupon). This draft does not touch
that email. It still needs its own separate fix once a real Shopify discount exists.

---

## 4. Klaviyo Saved Templates Created

**Name-collision check performed first, per your instruction** — searched all four accounts for
any existing template containing "Welcome 10%" or "Welcome 10". Zero matches found anywhere, so
nothing was at risk of being duplicated.

| Brand | Template name | Template ID | Account (independently verified) | Link |
|---|---|---|---|---|
| RDD | `RDD \| Welcome 10% \| Email 1 \| DRAFT` | `UTCA6G` | `XAUdQX` (via connected MCP tool) | https://www.klaviyo.com/email-editor/UTCA6G/edit |
| SS | `SS \| Welcome 10% \| Email 1 \| DRAFT` | `XhDL7D` | `T7SuPP` (created + re-verified with SS's own key only) | https://www.klaviyo.com/email-editor/XhDL7D/edit |
| SC | `SC \| Welcome 10% \| Email 1 \| DRAFT` | `VfVmBk` | `W2Ua5v` (created + re-verified with SC's own key only) | https://www.klaviyo.com/email-editor/VfVmBk/edit |
| Stack | *(not created — see below)* | — | — | — |

Each creation was followed by an **independent fresh `GET` using only that brand's own
credential** (not trusting the write response alone) — all three confirmed to exist, under the
correct name, in the correct account. No cross-brand credential was used for any call.

**Stack template: correctly not created.** Per your explicit branch instruction — no valid 10%
coupon exists yet, so no template containing the `[[STACK-COUPON-PENDING]]` placeholder was
uploaded. The Stack draft stays local-only (§3) until a real discount exists.

**No template was attached to any flow, published, or otherwise made live.** These are standalone
saved templates sitting in each account's template library for your visual review.

---

## 5. API Errors or Missing Scopes

None. Every read and write call this phase succeeded on the first attempt, using the correct
brand-scoped credential each time.

---

## 6. Outstanding Stack Coupon and Flow Blockers

- No Shopify discount code exists for Stack at all — this needs to be created manually in Shopify
  Admin (platform now confirmed, so this is actionable).
- No Klaviyo coupon object exists to pair with it once created.
- The flow's 5th email still has the dead `Stack_Welcome` reference and "$20" wording — a separate
  fix, sequenced after the above two exist.
- The new Email #1 draft (§3) cannot become a real saved template or touch the live flow until a
  genuine coupon replaces the placeholder.

---

## 7. Four-Brand Template Readiness Status

| Brand | Local HTML draft | Saved Klaviyo template | Coupon ready | Blocking issue |
|---|---|---|---|---|
| RDD | ✅ (reused) | ✅ `UTCA6G` | ✅ `RDDWELCOME10` | Still needs your decision on overriding the "no discount" design rule, and a checkout test |
| SS | ✅ (reused) | ✅ `XhDL7D` | ✅ `SSWELCOME10` | Checkout test still pending (per your note) |
| SC | ✅ (reused) | ✅ `VfVmBk` | ✅ `SSWELCOME10` (shared) | Checkout already passed; still needs your decision on overriding its "no discount" rule, and the wheelchair-content flag from Phase 4 |
| Stack | ✅ (new, §3) | ❌ withheld, correctly | ❌ none | Needs a real Shopify discount before anything here can move further |

---

## 8. Exact Next Steps Before October 27

1. You review all three new saved templates visually in each Klaviyo account (links in §4) and the
   Stack local HTML draft.
2. You make the design-rule override decisions (RDD, SC) and the SC wheelchair-content call
   flagged in Phase 4 — still outstanding.
3. You run the RDD and SS checkout tests (SC's already passed).
4. **You manually turn off the RDD and SS $20 popups on 27 Oct**, as you specified — not done here.
5. Once approved, I attach the correct template to each brand's live Welcome Series flow message —
   a live-flow edit, done one brand at a time with separate explicit approval each.
6. Stack: someone creates a real 10% Shopify discount, then I can replace the placeholder and
   prepare (not yet publish) a real Stack template.

**Stopping here, as instructed.** Three saved templates created for visual review; nothing live
touched; no existing popup disabled; no coupon created or modified; credentials never exposed.
