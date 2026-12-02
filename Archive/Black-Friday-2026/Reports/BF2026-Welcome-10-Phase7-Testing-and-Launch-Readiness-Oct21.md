# BF2026 Welcome 10% — Phase 7: Controlled Testing & October 27 Launch Readiness (21 Oct 2026)

**Builds on:** Phases 3–6B (same day). No prior audits repeated, no templates recreated.
**Status:** read-only verification + local draft preparation only. No live flow edited, no form
published, no email sent, no discount modified, no RDD/SS popup touched, no Stack BF asset created.

---

## 1. Fresh Verification of All Four Saved Templates

Re-fetched live from each brand's own Klaviyo account (not reused from memory) and checked
programmatically:

| Check | RDD `UTCA6G` | SS `XhDL7D` | SC `VfVmBk` | STACK `TNTv74` |
|---|---|---|---|---|
| Correct account (fetch succeeded only via that brand's own key) | ✅ | ✅ | ✅ | ✅ |
| Correct coupon reference present | ✅ `RDDWELCOME10` | ✅ `SSWELCOME10` | ✅ `SSWELCOME10` | ✅ `{% coupon_code 'STACK_WELCOME10_2026' %}` |
| Hero banner URL live (fresh HTTP check, just now) | ✅ 200 | ✅ 200 | ✅ 200 | ✅ 200 |
| Mobile `@media` rules present | ✅ | ✅ | ✅ | ✅ |
| CTA links to correct storefront | ✅ | ✅ | ✅ | ✅ |
| Unsubscribe + Privacy Policy present | ✅ | ✅ | ✅ | ✅ |
| Outdated/conflicting "$20" copy | None found | None found | None found | None found (confirmed absent from Email #1 — Email #5 is separate, see §5) |
| HTML tag balance | ✅ | ✅ | ✅ | ✅ |

All four pass. No outdated or conflicting promotional copy found in any of the four Email #1
templates.

---

## 2. STACK `TNTv74` — Controlled Test-Send Procedure (not executed, awaiting your approval)

1. Open the flow `T6dVD8` in the Klaviyo UI (view only — do not attach or publish anything).
2. Use Klaviyo's **"Send test email"** feature, pointed only at an address you control. This does
   **not** trigger the live flow or notify a real subscriber.
3. Inspect the received test email: does `{% coupon_code 'STACK_WELCOME10_2026' %}` render an
   actual alphanumeric code, or does it come through blank/as literal text?
4. Cross-check Shopify Admin → Discounts for that same coupon: confirm whether a generated code
   now exists there matching what the test email showed (this independently confirms the Shopify
   side, not just Klaviyo's rendering).
5. **Do not send this test without your explicit go-ahead first** — this is the one action in this
   phase that would actually leave your inbox, even though it's not customer-facing.

---

## 3. End-to-End Test Matrix (all brands)

| Step | RDD | SS | SC | Stack |
|---|---|---|---|---|
| 1. Website signup form submission | NOT TESTED — `UXHR2s` still draft | NOT TESTED — `WuQdnA` still draft | NOT TESTED — `XAd3Xq` still draft | NOT TESTED — `QWqv5S` still draft |
| 2. Correct list subscription | Verifiable only after (1) — form already confirmed routed to `SgePwp` | Routed to `TvB2sC`, confirmed | Routed to `TBZWeJ`, confirmed | Routed to `XRDgdY`, confirmed matches flow trigger |
| 3. Existing Welcome Flow triggers | `RK7XtN` live, untested end-to-end | `XJspfg` live, untested end-to-end | `RwnbpC` live, untested end-to-end | `T6dVD8` live, untested end-to-end |
| 4. Email #1 delivery | Template built, **not yet attached to the live flow message** — see §4 | Same | Same | Same |
| 5. Coupon display | Static code, renders as plain text — no dynamic-resolution risk | Same | Same | Dynamic tag — needs the test in §2 to confirm real resolution |
| 6. Checkout application | NOT TESTED (flagged open in earlier phases) | NOT TESTED (flagged open in earlier phases) | **PASSED** ($13.30 → $11.97, from your earlier report) | NOT TESTED |
| 7. One-use / non-stacking | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED |

**Nothing in this matrix was executed this phase** — it's the checklist, not the result.

---

## 4. Safe Integration Plan — Mapping Templates to Existing Flows (not executed)

**The non-duplicating way to do this:** each brand's Welcome Series flow already has an existing
Email #1 flow-message with its own `template_id`. The correct action is a **single relationship
update** on that existing flow-message — pointing its `template` relationship at the new saved
template ID — not creating a new flow, new flow-message, or new flow-action. This is a one-field
change per brand:

| Brand | Existing flow-message to update | Current template | New template |
|---|---|---|---|
| RDD | `XV6zcV` (flow `RK7XtN`) | `RUMS4R` | `UTCA6G` |
| SS | `STywZ4` (flow `XJspfg`) | `UFYqvx` | `XhDL7D` |
| SC | the flow-message behind flow-action `101969017` (flow `RwnbpC`) | `RkiKJj` | `VfVmBk` |
| Stack | the flow-message behind flow-action `107692765` (flow `T6dVD8`) | `XDQWkM` | `TNTv74` (pending test in §2) |

This swaps only the *template* a message points to — the flow structure, trigger, timing, and
every other message stay exactly as they are. **No duplicate flow is created at any point.** This
is still a live-flow edit, so each brand's swap needs its own separate explicit approval, done one
at a time, not batched — consistent with every prior phase's approach.

---

## 5. STACK Email #5 Correction — Local Draft Only

**Affected message:** flow-action `108386236`, template `V5eSwg`, live subject *"Your $20 welcome
offer is expiring soon"*.

**New local draft:** `Brands/Stack/Campaigns/Automation/Draft/STACK-WelcomeFlow-Email5-Correction-draft-v1.html`

**Corrections made in this draft (verified — tag balance 7/7, zero leftover "$20" mentions outside
the documentation comment, old `Stack_Welcome` reference only appears in the comment describing
what was removed):**
- Title, hidden preheader, promo badge body copy, both CTA button labels, and the closing-section
  lead line: all "$20 off orders over $200" language changed to "10% off your entire order."
- The dead `{% coupon_code 'Stack_Welcome' %}` replaced with the real, working
  `{% coupon_code 'STACK_WELCOME10_2026' %}` — same coupon as Email #1, so the whole flow is
  consistent rather than promising two different things.
- Disclosure line expanded from "Expires In 14 Days" only, to match the coupon's actual configured
  terms: "10% Off Entire Order · One Use Per Customer · Cannot Combine With Other Offers · Expires
  In 30 Days."
- Recommended new subject line (applies at the flow-message level, not in this HTML file):
  *"Your 10% welcome offer is expiring soon."*

Nothing else in the email changed — layout, feature grid, footer, unsubscribe and privacy links are
untouched. **Not applied live.** Recommend sequencing this after Email #1's coupon is confirmed
working via the test in §2, so you're not troubleshooting two changes at once if something goes
wrong.

---

## 6. October 27 Go-Live Runbook

**Pre-conditions (must all be true before any live attachment):**
1. You've approved the design-rule overrides flagged in Phase 4 for RDD and SC.
2. RDD and SS checkout tests have been run (SC's already passed).
3. The STACK test-send (§2) confirms a real code resolves.
4. You've reviewed all four saved templates visually in their own Klaviyo editors.

**Sequence (each step its own explicit approval, not batched):**
1. Attach RDD's new template to its existing Email #1 flow-message (§4 table).
2. Attach SS's new template, same pattern.
3. Attach SC's new template, same pattern.
4. Attach Stack's new template — only after §2's test passes.
5. Publish each brand's new `Welcome 10%` sign-up form (`UXHR2s`, `WuQdnA`, `XAd3Xq`, `QWqv5S`) —
   separate action from the flow-template swap above, also one brand at a time.
6. **You manually turn off the RDD and SS existing $20 popups** — as you've specified throughout,
   not something I do.
7. Separately, once Email #1 is confirmed working end-to-end for Stack: apply the Email #5
   correction from §5, with its own explicit approval.

**Nothing above has been executed.** This is the runbook, not a log of actions taken.

---

## 7. October 24 Checkpoint — Separate from This Workstream

Per `Black-Friday-2026/CLAUDE.md` §5, **24 October** is the hero-product/first warm-up email
deadline from Bruce's BF2026 Playbook v2.1 — a separate campaign-content send, not part of the
welcome-10% forms/flows work. Flagging it here only as a parallel-track reminder: the welcome-10%
work above can proceed independently, but both are landing in the same short window, so it's worth
keeping both on your radar rather than treating one as blocking the other. **No campaign schedule
or content was touched to produce this note.**

---

## 8. Final Blockers and Exact Approvals Required

| # | Blocker | Approval needed from you |
|---|---|---|
| 1 | RDD/SC "no discount" design-rule override | Yes/no per brand, still outstanding from Phase 4 |
| 2 | RDD + SS checkout tests not run | You run them, or tell me it's already done |
| 3 | STACK coupon tag not test-sent | Approve the test-send in §2 |
| 4 | RDD/SS popup real live/draft status still API-ambiguous | Your own dashboard check, still outstanding from Phase 4 |
| 5 | Template-to-flow attachment (§4) | Separate explicit approval per brand, one at a time |
| 6 | Form publishing (4 brands) | Separate explicit approval, one at a time |
| 7 | Stack Email #5 correction | Approval to apply live, sequenced after Email #1 is confirmed |

**Nothing live was touched this phase.** Waiting for your instructions before any of the above
proceeds.
