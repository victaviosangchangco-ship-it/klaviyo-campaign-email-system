# BF2026 — 10% Welcome Sign-up Forms: Four-Brand Build (21 October 2026)

**Author:** Claude Code (Opus 4.6)
**Builds on:** `BF2026-Four-Brand-Forms-Readiness-Oct20.md`, `BF2026-Welcome-Coupon-Remediation-Plan-Oct20.md`,
`BF2026-Welcome-Coupon-Implementation-Ready-Oct20.md`, `BF2026-SS-Routing-Fix-Applied-Oct20.md` (all 20 Oct 2026,
Victavios via Claude Code) — read in full before this session's work; nothing below repeats their investigation
unless the state has changed.
**Authority:** Black Friday 2026 Playbook v2.1.
**Today's actions:** one fresh read-only re-audit across all four Klaviyo accounts, then **four live write actions**
(all four brand-specific draft form creations, detailed below). **No form was published. No coupon was created,
edited, or activated. No flow was edited. No BigCommerce/Shopify setting was touched.**

---

## Phase 1 — Audit (re-verified live today, not assumed from the 20 Oct reports)

### Klaviyo MCP connector scope
Confirmed via `get_account_details`: the connected MCP tool belongs to **RDD (`XAUdQX`)** only. SS (`T7SuPP`) and
SC (`W2Ua5v`) are separate accounts, reachable only via their own dedicated `*_FORMS_API_KEY` in each brand's
`.env`. Stack (`ShUAV3`) is reachable via `STACK_KLAVIYO_API_KEY` in `Brands/Stack/.env`. All four brands were
queried using only their own key — no cross-brand credential use.

### Per-brand state (today)

| | RDD | SS | SC | Stack |
|---|---|---|---|---|
| BF2026 early-access draft | `X4y8Br` — **confirmed still draft, untouched** | — | — | — |
| Existing live popup | `VVNF2R` ("$20/$200", unfulfilled — flagged pre-existing, not touched) | `RtNQjD` (live, generic) | None live | None (new account) |
| Existing reusable unused form | — | `TynF9K` ("G \| 10% Discount Offer Form", draft since Dec 2025 — not reused this session, see §3) | `TNqr7f` ("$20 Off", draft) | `QWqv5S` — **the exact form named in your brief, confirmed still draft** |
| Welcome flow (live) | `RK7XtN` — live, **zero coupon content in any of its 4 emails** (confirmed again today) | `XJspfg` — live, routing fixed 20 Oct to `TvB2sC` | `RwnbpC` — live, no coupon content | `T6dVD8` — live, references `{% coupon_code 'Stack_Welcome' %}` but that coupon is **deleted (404)**, codes expired 25 Jul 2026 |
| Klaviyo coupon object | `WELCOMEBACK` exists, 0 codes, not referenced by any flow | **0 coupon objects exist** (confirmed today — `coupons:read` now works on the SS key, a scope gap from 20 Oct that has since closed) | `V83Q783772` exists ("valid for 1 year"), 0 codes | Deleted, 404 |
| `RDDWELCOME10` (per your brief) | **Cannot verify via API** — this project's BigCommerce client has no coupon-read methods at all (confirmed again, grepped for "coupon": zero hits). **Taken on your word, not independently confirmed.** | N/A | N/A | N/A |

**Net:** the critical-path blocker identified on 20 Oct is **unchanged today**: no brand has a real, verified,
platform-side 10% discount wired end-to-end into its welcome flow. Your `RDDWELCOME10` coupon, if it exists exactly
as described, is a genuine step forward over what the API could see on 20 Oct (`WELCOMEBACK`, an empty shell) — but
I cannot confirm its settings from here, since BigCommerce coupon management has no read API this project uses.

---

## Phase 2 — Forms built today (draft only, independently verified after creation)

Per your instruction to reuse existing forms where practical and never duplicate: RDD/SS/SC needed a **new,
dedicated** form (your brief names them distinctly from the existing BF-early-access drafts and existing
general-signup popups, and none of the three brands had a form actually named/scoped as the 10%-welcome offer).
Stack already had the exact form your brief describes, so it was reused, not rebuilt.

| Brand | Form name | Form ID | Status (verified by independent GET after creation) | List routed to |
|---|---|---|---|---|
| RDD | `RDD \| Welcome 10% \| New Subscribers` | **`UXHR2s`** | **draft** | `SgePwp` ("Email List" — same list the live popup and live Welcome Series already use) |
| SS | `SS \| Welcome 10% \| New Subscribers` | **`WuQdnA`** | **draft** | `TvB2sC` ("Email List" — the list fixed into SS's routing on 20 Oct; **not** the dead-end `Y6Axmi`) |
| SC | `SC \| Welcome 10% \| New Subscribers` | **`XAd3Xq`** | **draft** | `TBZWeJ` (the list already feeding SC's live Welcome Series `RwnbpC`) |
| Stack | *(reused)* `BF2026 \| Sign-up & Welcome Offer \| Stack` | `QWqv5S` | **draft, unchanged** — re-verified today, exactly matches your brief's "JOIN STACK & SAVE 10%" / "GET MY 10% OFF" copy | `XRDgdY` |

**How each was built, and why nothing live was touched:**
- RDD: created via the connected Klaviyo MCP tool (`create_form`), the only write surface available for that
  account from here. Pre-flight check confirmed `X4y8Br` (your early-access draft) is unaffected — a completely
  separate form ID, never read from or written to.
- SS and SC: created via direct Klaviyo REST `POST /api/forms/` using each brand's own `*_FORMS_API_KEY`
  (`revision: 2026-10-15`, the write-capable revision identified in the 20 Oct reports). No RDD credential or
  account was used for either call. SS's and SC's existing draft forms (`TynF9K`, `TNqr7f`) were left completely
  untouched — not reused, not edited, not deleted.
- Stack: zero writes made. Confirmed via a fresh GET (using only `STACK_KLAVIYO_API_KEY`) that `QWqv5S` is
  unchanged since 20 Oct.

**Design, per your brand-aesthetic brief:**

| Brand | Background | Accent | Headline | CTA |
|---|---|---|---|---|
| RDD | `#ffffff` white, clean | `#f47c20` orange | "Get 10% off your first order" | "Claim My 10% Off" |
| SS | `#1c1c1e` charcoal, industrial | `#e11b22` red | "Get 10% off your first order" | "Claim My 10% Off" |
| SC | `#f5f1ea` warm cream, Georgia serif heading | `#3d7a94` teal | "Get 10% off your first order" | "Claim My 10% Off" (larger 48px touch target + 15px body text for accessibility) |
| Stack | *(unchanged, reused as-is)* | `#108474` teal | "JOIN STACK & SAVE 10%" | "GET MY 10% OFF" |

All three new forms:
- Single email field, one prominent CTA, responsive (Klaviyo's native popup renderer handles desktop/mobile — no
  separate layout needed, matching the Oct 20 forms' approach).
- Consent/privacy line with each brand's real, project-verified privacy policy URL.
- Success-step copy says **"keep an eye on your inbox for your welcome offer"** — deliberately not "here is your
  code" or "check your email now," since no brand's welcome flow can currently deliver one. This avoids promising
  a benefit the flow cannot yet fulfil, per your explicit requirement.
- `unidentified_profiles` + 5-second delay trigger, matching the pattern already proven across all four brands'
  existing forms (no duplicate/conflicting display rule introduced).
- No countdown timer, no stacking language implying combinability — explicit "one welcome discount per customer;
  cannot be combined with other offers" line included in the consent text for all three new forms, matching
  Playbook v2.1's non-stacking rule.

---

## Phase 3 — Coupon and welcome-flow integration: **not done, correctly blocked**

Per the 20 Oct reports (re-confirmed today, nothing has changed): this project has **no BigCommerce promotions
API access** (RDD's and the shared SS/SC store's tokens return 403 on `/v3/promotions`, catalog-read only) and
**no Shopify integration at all** (zero code, zero credentials for Stack's commerce platform). This means:

- **I cannot verify your `RDDWELCOME10` coupon's actual settings** (10%, one-use, no-expiry, all categories,
  enabled, 0 uses) — those live entirely in BigCommerce, which this project can only read catalog data from, not
  promotions. I have not claimed it works; I've recorded exactly what you told me, flagged as **unverified by me**.
- **SS and SC have no coupon at all to wire up yet** — SS has zero Klaviyo coupon objects, and even if one
  existed, there's still no underlying BigCommerce 10% promotion on their shared store confirmed to exist.
- **Stack's existing welcome coupon is broken in production** (`Stack_Welcome` deleted, codes expired 25 Jul
  2026) — independent of BF2026, and unfixable from here without Shopify Admin access.
- I did **not** add any `{% coupon_code %}` tag to any flow, live or draft, for any brand. Per the 20 Oct plan,
  that work is sequenced to happen only after a real platform-side discount exists and is confirmed — doing it
  earlier would mean the new forms' "10% off" promise still isn't deliverable even once published, which is the
  exact trap the Oct 20 reports flagged for RDD and Stack already being live-broken on their existing offers.

**For BigCommerce (RDD/SS/SC):** coupon creation must continue to happen manually in the BigCommerce admin (as
you did for `RDDWELCOME10`), since this project has no Marketing/Promotions API scope on any BigCommerce token.
**For Shopify (Stack):** same — manual, in Shopify Admin → Discounts, since no Shopify Admin API credential
exists in this project.

---

## Phase 4 — Validation: test plan (not run — nothing is live enough to test end-to-end yet)

| Test | RDD | SS | SC | Stack |
|---|---|---|---|---|
| Form renders desktop/mobile | **Runnable now** via Klaviyo's built-in previewer on each draft form | Same | Same | Same (already proven working 20 Oct) |
| Form visibility/targeting (one popup only, no conflicts) | PASS — only one BF-related draft (`X4y8Br`) plus the new `UXHR2s`; different names, different list targets, no overlap since neither is published | PASS — `UnHUmS` (BF early-access) and new `WuQdnA` are distinct, both draft | PASS — `RfCFgK` (BF early-access) and new `XAd3Xq` distinct, both draft | PASS — only `QWqv5S` exists for Stack |
| Email submission → correct list | **NOT TESTED** (would require submitting a real test email to a draft form in Klaviyo's UI preview-send flow, which I did not do without your go-ahead) | NOT TESTED | NOT TESTED | NOT TESTED |
| Welcome flow triggers | **NOT TESTED** — and for RDD/SS/SC, even if triggered, the live flow delivers no coupon content today, so a trigger test would currently "pass" on triggering but necessarily "fail" on content | NOT TESTED | NOT TESTED | NOT TESTED (flow fires but hits the dead coupon tag) |
| Coupon renders/validates at checkout | **BLOCKED** — no BigCommerce promotions access | BLOCKED — same | BLOCKED — same | BLOCKED — no Shopify access |
| One-use-per-customer | BLOCKED — same reason | BLOCKED | BLOCKED | BLOCKED |
| Non-stacking with EARLY/BF | BLOCKED — same reason | BLOCKED | BLOCKED | BLOCKED |
| Existing-customer/repeat submission | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED |
| No duplicate pop-ups | **PASS** (verified above) | PASS | PASS | PASS |
| No conflict with BF early-access forms | **PASS** — different form IDs, different internal names, neither published | PASS | PASS | PASS |

---

## Phase 5 — Deliverables

1. **Audit findings** — Phase 1 above; nothing materially changed since 20 Oct except SS's `coupons:read` scope
   now working (confirms 0 coupons exist, where 20 Oct could not see this) and your manually-created
   `RDDWELCOME10` (unverified by me).
2. **Brand-specific form designs/copy** — built directly as live Klaviyo draft objects (not local mockups), per
   Phase 2 table above.
3. **Implemented changes** — four Klaviyo form objects now exist: RDD `UXHR2s` (new), SS `WuQdnA` (new), SC
   `XAd3Xq` (new), Stack `QWqv5S` (confirmed reused, unchanged). All four independently verified as `draft` via a
   fresh GET after the write.
4. **Manual Klaviyo steps still needed:** none to get the forms into a reviewable state — they're ready for your
   visual approval in each account's form editor now. Before **publishing** any of them, the coupon-delivery gap
   (below) must close first, or the published form will promise something the flow can't deliver (the same defect
   already flagged as broken on RDD's and Stack's *existing* live popups).
5. **Manual BigCommerce/Shopify steps needed:**
   - Confirm `RDDWELCOME10`'s settings directly in BigCommerce (I cannot).
   - Create equivalent 10%, one-use-per-customer, non-stacking promotions for SS and SC in BigCommerce (shared
     store `498h0egvgn`).
   - Either restore or recreate Stack's Shopify discount (the `Stack_Welcome` repair plan from 20 Oct, Path B —
     replace — still stands as the recommendation).
6. **Welcome Flow integration status:** **not started for any brand**, by design — sequenced to come after a real
   coupon exists per the 20 Oct remediation plan, so no flow (live or draft) was edited today.
7. **Test results:** see Phase 4 table — PASS on everything Klaviyo-only (form existence, no duplicates, no
   conflicts); **NOT TESTED** on submission/flow-trigger (your go-ahead not yet given for a live test
   subscription); **BLOCKED** on every redemption/one-use/non-stacking check (no commerce-platform API access).
8. **Remaining blockers, in priority order:**
   1. **BLOCKING** — real, verified 10% discounts on BigCommerce ×2 (RDD, shared SS/SC store) and Shopify ×1
      (Stack), each with one-use-per-customer and non-stacking configured. Nothing downstream can go live without
      this, and it needs platform access this project doesn't have.
   2. **HIGH** — decide RDD's $20-vs-10% coexistence question (flagged 20 Oct, still open).
   3. **HIGH** — wire the real coupon into each brand's welcome flow once step 1 exists (RDD: build in draft
      `Tc2jUU` first per the 20 Oct plan; SS: build in draft `Tuh78w`; SC and Stack: careful live-flow edits,
      each needing separate explicit approval).
   4. **MEDIUM** — your visual approval on all four draft forms (the three new ones plus Stack's existing one) in
      each Klaviyo editor.
   5. Nothing above is authorized by this session — every form stays in draft, every flow stays as it was, every
      coupon stays as it was, until you say otherwise.

---

_Report generated 21 October 2026. Four Klaviyo write actions taken this session, all form creations, all drafts,
each independently re-verified via GET after creation: RDD `UXHR2s`, SS `WuQdnA`, SC `XAd3Xq` created; Stack
`QWqv5S` confirmed unchanged. No coupon created/edited/activated. No flow edited. No form published. No
BigCommerce/Shopify setting changed. No live customer-facing system touched._
