# BF2026 Welcome 10% — Phase 4: Implementation Readiness (21 October 2026)

**Builds on:** `BF2026-Welcome-10-Phase3-Integration-Prep-Oct21.md` (same day). Phase 3's audit is
not repeated here. **Status:** local HTML drafts prepared for your visual review only. No live
Klaviyo asset created, edited, published, or deleted this session.

---

## 1. Local Reviewable HTML Drafts — Welcome Email #1, all three brands

| Brand | File | Source template (live, read-only) | Coupon |
|---|---|---|---|
| RDD | `Brands/RDD/Campaigns/Automation/Draft/RDD-WelcomeFlow-Email1-Welcome10pct-draft-v1.html` | `RUMS4R` (flow `RK7XtN`) | `RDDWELCOME10` |
| SS | `Brands/SS/Campaigns/Automation/Draft/SS-WelcomeFlow-Email1-Welcome10pct-draft-v1.html` | `UFYqvx` (flow `XJspfg`) | `SSWELCOME10` |
| SC | `Brands/SC/Campaigns/Automation/Draft/SC-WelcomeFlow-Email1-Welcome10pct-draft-v1.html` | `RkiKJj` (flow `RwnbpC`) | `SSWELCOME10` |

Each file is the **exact live template HTML**, fetched read-only and copied unmodified except for
one inserted coupon block (static code, no `{% coupon_code %}` tag, per your instruction). Each
file's own header comment documents its source, what changed, and what's still unapproved. Tag
balance verified (tables open/close match) in all three.

### Two new findings surfaced while building the SC draft (not previously flagged)

1. **Template/flow labeling mismatch:** SC's first-sent live email (`RkiKJj`) carries an internal
   developer comment calling it *"Welcome Series · Email 2 · Draft v1"* — despite being first in
   the flow's actual send order. The real subject/preview text is set at the flow-message level
   and overrides the template's own internal `<title>`/hidden-preheader text, so it still sends
   correctly today. This is a documentation mismatch, not a functional bug — but worth knowing
   before anyone edits this template expecting it to say "Email 1" internally.
2. **Content conflict with separate guidance:** this exact email is entirely wheelchair /
   mobility-scooter / electric-wheelchair content (a "Which range suits you" 3-up grid). This may
   run counter to the separate direction already established for SC's October 27 weekly campaign
   earlier this session — *"Wheelchairs and scooters are not the focus for SC email marketing."*
   I'm flagging this, not deciding it — the welcome flow may be a legitimately different context
   (new subscribers with unknown needs) than a themed weekly promotional send. Your call.

---

## 2. Before / After Change Summary

| Brand | Before | After (proposed, not live) |
|---|---|---|
| RDD | Email #1 has zero discount content; template explicitly documents "no coupon/discount — explicit flow requirement" | One coupon block added after the intro paragraph, before "Explore the range": headline "Your welcome gift / 10% off your first order", code `RDDWELCOME10` in a dashed-border badge, one-use/non-stacking line. Everything else byte-identical to the live template. |
| SS | Email #1 has zero discount content; no documented rule against adding one | Same pattern, inserted after the intro paragraph, before the "What to expect" section. Code `SSWELCOME10`. |
| SC | First-sent email has zero discount content; template explicitly documents "NO discount, NO coupon... anywhere" | Same pattern, inserted after the intro paragraph, before the "Which range suits you" product grid. Code `SSWELCOME10`. |

No subject lines, preheaders, hero images, footers, unsubscribe/privacy links, or any other content
changed in any of the three files — single, isolated, additive block each.

---

## 3. Four-Brand October 27 Readiness Tracker

| Item | RDD | SS | SC | Stack |
|---|---|---|---|---|
| Welcome 10% form built (draft) | ✅ `UXHR2s` | ✅ `WuQdnA` | ✅ `XAd3Xq` | ✅ `QWqv5S` (pre-existing, reused) |
| Coupon exists, user-verified | ✅ `RDDWELCOME10` | ✅ `SSWELCOME10` (shared) | ✅ `SSWELCOME10` (shared) | ❌ none — broken `Stack_Welcome` deleted |
| Checkout-tested | ❌ not yet | ❌ not yet (SC passed, SS still pending per your note) | ✅ **PASSED** ($13.30→$11.97) | ❌ not tested, no live coupon to test |
| Welcome email coupon block | 🟡 drafted locally, not live | 🟡 drafted locally, not live | 🟡 drafted locally, not live | ❌ not started (on hold, per your instruction) |
| Competing live popup resolved | ❌ `VVNF2R` status unverified in dashboard | ❌ `RtNQjD` status unverified in dashboard | ✅ none exists | ⚠️ form already says "10%" — no conflict, but flow's dead email still says "$20" |
| **October 24 hero/warm-up deadline** | ⚠️ see note below | ⚠️ see note below | ⚠️ see note below | n/a (Stack excluded from BF promo emails per Playbook v2.1) |

**On the October 24 deadline:** this is the hero-product/warm-up email deadline from the existing
BF2026 send calendar (`Black-Friday-2026/CLAUDE.md` §5) — a separate campaign-content deadline, not
a welcome-forms deadline. I'm surfacing it here only as a timeline cross-check, **not changing any
campaign schedule or content**. The welcome-10% work above is independent of that warm-up send; the
two can proceed in parallel, but worth keeping both on your radar given they share the same week.

---

## 4. Stack Readiness Checklist (not modified)

| Item | Status |
|---|---|
| E-commerce platform | **Unverified from this project.** No Shopify or BigCommerce credential/integration exists for Stack anywhere in this repo. "Shopify" is carried from a prior report, never confirmed by an API call made from here. |
| Valid 10% coupon | **None.** Zero Klaviyo coupon objects exist in the Stack account. |
| Current welcome flow | `T6dVD8`, live, 5 emails (1 main + 2 A/B variants + 2 later-stage). |
| Broken coupon reference | Confirmed, re-verified: only the 5th email (`stack_welcome_series_offer_reminder`, subject *"Your $20 welcome offer is expiring soon"*) contains `{% coupon_code 'Stack_Welcome' %}`, which 404s — that coupon object no longer exists. The first 4 emails don't reference any coupon. |
| Existing sign-up form | `QWqv5S`, draft, already says "SAVE 10%" / "GET MY 10% OFF" — **already consistent** with today's confirmed 10%-across-all-brands decision. No form change needed once the platform/coupon questions below are resolved. |
| Outstanding mismatch | The broken flow email's "$20" wording vs. the form's "10%" wording — needs correcting together once a real discount exists, so the two don't contradict each other post-launch. |

**Nothing in this section has been touched.** This is a reference checklist only.

---

## 5. Manual Actions You Need to Perform

1. **Check `VVNF2R` (RDD) and `RtNQjD` (SS) directly in each Klaviyo dashboard** — the API gives
   contradictory live/draft answers for both; this needs human eyes in the actual UI before any
   popup transition plan is executed.
2. **Run RDD's checkout test** with `RDDWELCOME10` (SC's already passed; SS's is pending per your
   note; RDD's hasn't been tested at all yet).
3. **Run SS's checkout test** with `SSWELCOME10` on the Safety Sector storefront specifically (SC's
   pass doesn't guarantee SS's storefront behaves identically, even on the shared store).
4. **Decide on the 3 override questions** from the Phase 3 checklist I gave you (RDD design-rule
   override, SC design-rule override, SS confirm-to-proceed) — needed before I can touch any live
   template.
5. **Decide whether the SC wheelchair/scooter-content flag above changes anything** about using
   this specific email as the coupon host, or whether it's fine as-is for a welcome-flow context.
6. **Determine Stack's actual commerce platform** with real evidence — this project has no way to
   verify it from here.
7. **Decide the exact order of operations** for popup transitions (RDD, SS) once dashboard status
   is confirmed — I have a proposed sequence from Phase 3 ready to execute once you approve it.

---

## 6. Deployment Order (proposed, not started)

1. You confirm dashboard status of `VVNF2R` and `RtNQjD`.
2. You approve/decline the RDD and SC "no discount" design-rule overrides.
3. I apply the approved coupon block(s) to the **live** Klaviyo templates (only the ones you
   approve) — a live-flow edit, done one brand at a time, each with its own explicit go-ahead.
4. You run RDD and SS checkout tests.
5. Popup transition: archive/draft the old $20 popup and publish the new 10% form, same action,
   per brand — only after steps 1–4 are clear.
6. Stack remains fully on hold until platform + coupon questions are resolved separately.

**Stopping here, as instructed.** No live flow edited, no form published, no coupon created or
modified, nothing deleted. Waiting for your approval before any next step.
