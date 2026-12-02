# BF2026 Welcome 10% — Phase 3: Flow Audit & Integration Prep (21 October 2026)

**Author:** Claude Code (Opus 4.6). **Status:** Read-only audit + local drafting only. No live asset
was created, edited, published, or deleted this session. Waiting for explicit approval before any
implementation step.

---

## 1. Welcome Flow Audit — RDD, SS, SC

### RDD — `RK7XtN` ("Welcome Series Flow", live, trigger: Added to List)

Flow logic (verified via live flow-action graph):

```
15min delay → Email #1 "Welcome to Retail Display Direct!" (template RUMS4R)
  → 6hr delay → [has purchased since flow start?]
      YES → skip to end
      NO  → 1-day delay → Email #2 "Why Businesses Choose Retail Display Direct" (RDyhR4)
              → 7-day delay → [has purchased?]
                  YES → skip to end
                  NO  → Email #3 "Start with the Essentials for Your Business" (V5Yicw)
                          → 14-day delay → [has purchased?]
                              YES → skip to end
                              NO  → Email #4 "Before Your First Order, Get the Essentials Right" (YqtN8q)
```

**Key finding: Email #1 is the only message every subscriber is guaranteed to receive.** Emails
#2–4 are skipped entirely for anyone who purchases before that stage — so placing a welcome
coupon only in a later email means a meaningful share of subscribers would never see it.
**Recommended insertion point: Email #1.**

**Critical flag:** Email #1's live template (`RUMS4R`) contains an explicit, dated design-intent
comment block already in the HTML:

> *"No coupon/discount copy anywhere (unchanged from v1)"* ... *"CTA strength: Medium
> (no discount — explicit flow requirement)"*

This reads as a **deliberate prior decision**, not an oversight. Inserting a coupon here would
override that documented rule. I'm not doing this without you explicitly confirming the override.

Template design tokens (for the coupon block below): bg `#FFFFFF`/page `#EFF1F3`, accent orange
`#F58220` (note: slightly different hex from the weekly-campaign orange `#f47c20`), ink `#14181F`,
body text `#4A5159`, muted `#6B7280`, border `#E6E8EB`, font Arial/Helvetica throughout.

### SS — `XJspfg` ("Welcome Series", live, trigger: Added to List)

4 unique emails + 4 resend variants (8 messages total):
1. "Welcome Aboard! Your Safer Workplace Starts Here." (template `UFYqvx`)
2. "Why Safety Sector Exists. And Why It Matters." (`TgFNzv`)
3. "Why Australian Businesses Choose Safety Sector" (`S2DHkf`)
4. "Ready to Make Your Workplace Safer?" (`Sz3vBu`)

All 4 confirmed **zero discount/coupon content** (full HTML scan, not just subject lines).
**No explicit "no discount" design-intent comment exists in this template** (checked the same way
as RDD's — this one has only standard client-reset CSS, no documented policy against it).

**Recommended insertion point: Email #1** ("Welcome Aboard!"), same reasoning as RDD — first
touch, highest guaranteed delivery.

Template tokens: bg `#ffffff`/page `#f2f2f2`, accent red `#E11B22`, ink `#000000`, Arial throughout,
3px red accent bar under the header.

**New finding, extends a known RDD issue to SS too:** SS has its own live "$20 off" sign-up popup
(`RtNQjD`) — *"Want to save $20 off your first Safety Sector order?"* / *"Save $20 on Your First
Order of $200+"* — the same kind of competing-offer situation already flagged for RDD's `VVNF2R`.
**Same transition consideration applies to SS before publishing `WuQdnA`.**

### SC — `RwnbpC` ("Welcome Series - SectorCare", live, trigger: Added to List)

3 emails:
1. "You're in Good Hands with SectorCare." (template `RkiKJj`)
2. "Welcome to SectorCare! Move With Confidence." (`SftPz6`)
3. "Find the Right Mobility Solution for You" (`Wqp8Rk`)

All 3 templates carry the **same kind of explicit "no discount" design-intent comment** found in
RDD's Email #1 — literally: *"NO discount, NO coupon, NO percentage, NO first-purchase incentive
anywhere (field, copy, comment, preheader)"*. This is a documented, deliberate policy across SC's
entire welcome series, not just one email.

**Recommended insertion point if approved: Email #1** ("You're in Good Hands"), same
first-touch logic — but this is a direct override of SC's own documented welcome-series design
rule, same flag as RDD.

Template tokens: bg `#ffffff`/page `#f5f7fa`, accent blue `#3a9ad9` ("Move with confidence" kicker,
3px accent bar) — **note this differs from SC's weekly-campaign teal `#465669`/Georgia serif**;
this flow template has its own separate, already-approved visual system (STD-HERO Variant B1,
approved 2026-10-10 per its own header comment).

### Summary table

| Brand | Flow | Live? | Guaranteed-delivery email | "No discount" design rule already documented? | Competing live popup? |
|---|---|---|---|---|---|
| RDD | `RK7XtN` | Yes | Email #1 (`RUMS4R`) | **Yes — explicit** | Yes, `VVNF2R` ($20) |
| SS | `XJspfg` | Yes | Email #1 (`UFYqvx`) | No | Yes, `RtNQjD` ($20) — **new finding** |
| SC | `RwnbpC` | Yes | Email #1 (`RkiKJj`) | **Yes — explicit** | None (no live SC popup) |

No duplicate/competing welcome flow exists for any brand — one live Welcome Series per brand,
confirmed.

---

## 2. Proposed Coupon Integration (static codes, not `{% coupon_code %}`)

Per your instruction, these use the static codes directly — no Klaviyo coupon object dependency.
**Not applied to any live email. Prepared for your review only.**

### RDD — Email #1, insert after the intro paragraph, before "Explore the range"

```html
<tr>
<td bgcolor="#FFFFFF" class="keep-light dm-card" style="background-color:#FFFFFF;">
<table bgcolor="#FFFFFF" border="0" cellpadding="0" cellspacing="0" class="keep-light dm-card" role="presentation" style="width:100%;background-color:#FFFFFF;" width="100%">
<tr>
<td class="gut keep-light" style="background-color:#FFFFFF;padding:0 32px 26px 32px;">
<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;background-color:#FFF4EC;border-radius:10px;" width="100%">
<tr><td align="center" style="padding:24px 28px;">
<p style="margin:0 0 6px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#B4500F;">Your welcome gift</p>
<p style="margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold;color:#14181F;">10% off your first order</p>
<table cellpadding="0" cellspacing="0" style="margin:0 auto 12px auto;">
<tr><td style="background-color:#FFFFFF;border:2px dashed #F58220;border-radius:6px;padding:10px 26px;">
<span style="font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:bold;letter-spacing:2px;color:#14181F;">RDDWELCOME10</span>
</td></tr>
</table>
<p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#6B7280;">One use per customer. Cannot be combined with other offers.</p>
</td></tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
```

**Flagged above:** this directly overrides the template's own documented "no discount" rule.
Needs your explicit confirmation before I touch the live template.

### SS — Email #1, insert after the H1/intro, before the product-category grid

```html
<tr>
<td bgcolor="#ffffff" class="sp-x" style="padding:0 40px 26px 40px; background-color:#ffffff;">
<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;background-color:#FBEAEA;border-radius:10px;" width="100%">
<tr><td align="center" style="padding:24px 28px;">
<p style="margin:0 0 6px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#E11B22;">Your welcome gift</p>
<p style="margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:800;color:#000000;">10% off your first order</p>
<table cellpadding="0" cellspacing="0" style="margin:0 auto 12px auto;">
<tr><td style="background-color:#ffffff;border:2px dashed #E11B22;border-radius:4px;padding:10px 26px;">
<span style="font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:800;letter-spacing:2px;color:#000000;">SSWELCOME10</span>
</td></tr>
</table>
<p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#6f6f6f;">One use per customer. Cannot be combined with other offers.</p>
</td></tr>
</table>
</td>
</tr>
```

No documented design rule blocks this one — lowest-friction of the three to implement, once you
approve a live-flow edit in general.

### SC — Email #1, insert after the hero, before the body headline/intro

```html
<tr>
<td bgcolor="#ffffff" class="sp-x" style="padding:24px 40px 0 40px; background-color:#ffffff;">
<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;background-color:#eaf4fb;border-radius:10px;" width="100%">
<tr><td align="center" style="padding:24px 28px;">
<p style="margin:0 0 6px 0;font-family:'Opposans','SF Pro Display',-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#3a9ad9;">Your welcome gift</p>
<p style="margin:0 0 12px 0;font-family:'Opposans','SF Pro Display',-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:22px;font-weight:700;color:#232323;">10% off your first order</p>
<table cellpadding="0" cellspacing="0" style="margin:0 auto 12px auto;">
<tr><td style="background-color:#ffffff;border:2px dashed #3a9ad9;border-radius:6px;padding:10px 26px;">
<span style="font-family:'Opposans','SF Pro Display',-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:20px;font-weight:700;letter-spacing:2px;color:#232323;">SSWELCOME10</span>
</td></tr>
</table>
<p style="margin:0;font-family:'Opposans','SF Pro Display',-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:12px;color:#6b6862;">One use per customer. Cannot be combined with other offers.</p>
</td></tr>
</table>
</td>
</tr>
```

**Flagged above:** same as RDD — overrides SC's own documented "no discount anywhere" welcome-series
rule across all 3 of its emails. Needs your explicit confirmation.

**No subject/preheader change is required for any brand** — the coupon lives in the body, not the
subject line, so existing subject lines ("Welcome to Retail Display Direct!", "Welcome Aboard!...",
"You're in Good Hands...") stay accurate either way.

---

## 3. Draft Welcome Forms — Verified

| | RDD `UXHR2s` | SS `WuQdnA` | SC `XAd3Xq` |
|---|---|---|---|
| Status | draft | draft | draft |
| List routed | `SgePwp` | `TvB2sC` | `TBZWeJ` |
| Consent copy | ✅ non-stacking language present | ✅ same | ✅ same |
| Success message | *"Keep an eye on your inbox for your welcome offer"* | same | same |
| Mobile/desktop | Klaviyo-native responsive popup renderer, no separate layout needed | same | same |
| Conflicting live popup | `VVNF2R` ($20) — see note below | `RtNQjD` ($20) — **new finding, same issue** | None found |

**On the success message:** it was deliberately written vague ("keep an eye on your inbox") back
when no working coupon existed, to avoid promising something undeliverable. Now that
`RDDWELCOME10` and `SSWELCOME10` are real, this message is still accurate and safe — it doesn't
need to change, though you could tighten it to name the actual benefit once a flow email is live.
No action needed unless you want the enhancement.

**On the live-popup status ambiguity:** I re-checked `VVNF2R` (RDD) and found `RtNQjD` (SS) shows
the **exact same API inconsistency** — Klaviyo's list endpoint (even filtered to `status=live`)
returns both forms, but a direct single-resource GET on each independently reports `status: draft`,
reproducibly. Seeing this now across two separate Klaviyo accounts makes it very likely a genuine
platform-level API quirk, not account-specific data corruption. **Still recommend checking both
directly in each account's Klaviyo dashboard** before relying on either API result.

---

## 4. End-to-End Test Plan (not executed)

| Step | How to test | Notes |
|---|---|---|
| 1. New visitor submits form | Use Klaviyo's form preview/test-send tool on each draft, or a real test email on a non-production browser session | Do this per brand, using only that brand's form |
| 2. Subscriber joins correct list | Check the profile's list membership in Klaviyo after test submission | Confirms `SgePwp`/`TvB2sC`/`TBZWeJ` routing works as designed |
| 3. Correct welcome flow triggers | Confirm the flow's "Added to List" trigger fires for that profile | Only testable once the form is live, or via Klaviyo's flow test-profile tool |
| 4. Welcome email contains the coupon | Visual check of the rendered email once the coupon block is actually added (not yet) | Blocked until implementation is approved |
| 5. Coupon accepted at checkout | Manual test checkout with a real cart, using a test/internal account where possible | SC's already passed this at the coupon level (A$13.30 → A$11.97); RDD and SS still need this |
| 6. 10% calculated correctly | Same checkout test, verify math | SC: confirmed correct (10% of $13.30 = $1.33) |
| 7. One-use/non-stacking | Requires two separate test accounts/emails and a second promo code in the same cart | Not yet tested for any brand — needs real checkout access |

**Not placing any real orders or sending to real customers** — this plan describes what a safe
test would look like, to be run by you or with your explicit go-ahead.

---

## 5. Stack — untouched, as instructed

No Stack asset was read, modified, or referenced beyond what was already established in prior
reports. Its broken coupon reference and live flow remain exactly as they were.

---

## 6. Approval Checklist for Next Implementation Phase

Before any live-flow edit happens, I need your explicit decision on each of these:

1. **RDD:** override the Email #1 template's documented "no discount" design rule? (yes/no)
2. **SC:** override the Email #1–3 templates' documented "no discount anywhere" design rule? (yes/no)
3. **SS:** no documented rule blocks this — confirm you still want the coupon block added to Email #1.
4. **RDD + SS popup conflicts:** confirm you've checked each account's dashboard directly for the
   real live/draft status of `VVNF2R` and `RtNQjD` before any publish/transition happens.
5. Confirm the exact copy wording above ("Your welcome gift" / "10% off your first order") or
   provide alternate copy.
6. Confirm checkout testing can proceed (who runs it, which test account/email).

**No live flow edited, no form published, no coupon created/modified, nothing deleted this
session.**
