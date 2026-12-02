# BF2026 — Sign-up Forms Audit & Stack Form Status (20 October 2026)

**Author:** Victavios (via Claude Code)
**Authority used:** `C:\Users\Win11\Downloads\Black Friday 2026 Playbook.pdf` (v2.1, 7 Oct 2026) — pages 5–6
**Predecessors re-verified:** `BF2026-Forms-Implementation-Report.md`, `BF2026-Forms-Permission-Resolution.md`, `BF2026-Signup-Forms-Design-Review.md` (all 16 Oct 2026)
**Method:** Live read-only Klaviyo API calls today (GET only — no writes, no publishes). RDD via the connected Klaviyo MCP tool (account `XAUdQX`); SS/SC via each brand's dedicated `*_FORMS_API_KEY` through the existing `platform/integrations/klaviyo/client.js`.

---

## Status table — all four brands

| Brand | Form ID | Form Status | Website Enabled | Subscriber List | 10% Coupon | Nonstacking | Test Status | Overall Result |
|-------|---------|-------------|------------------|------------------|------------|-------------|-------------|-----------------|
| **RDD** | `X4y8Br` (BF2026 draft) | **Draft** — unchanged since 16 Oct | Klaviyo onsite script confirmed live on retaildisplaydirect.com.au, but a Draft form never renders regardless | `SgePwp` (list exists, confirmed) | **NOT MET** — see finding 1 below | N/A — no coupon wired up yet | Not tested (not live) | **NEEDS FIX** |
| **SS** | `UnHUmS` (BF2026 draft) | **Draft** — unchanged since 16 Oct | Klaviyo onsite script confirmed live on safetysector.com.au | `Y6Axmi` (Safety Sector Customer List) | **NOT VERIFIED** — forms key lacks `flows:read`/`coupons:read` | Not verified | Not tested (not live) | **NEEDS FIX / NOT VERIFIED** |
| **SC** | `RfCFgK` (BF2026 draft) | **Draft** — unchanged since 16 Oct | Klaviyo onsite script confirmed live on sectorcare.com.au | `TBZWeJ` (SectorCare Subscribers) | **NOT VERIFIED** — same scope gap | Not verified | Not tested (not live) | **NEEDS FIX / NOT VERIFIED** |
| **Stack** | — | **BLOCKED — see below** | Unknown (no Stack site confirmed in this project) | **No Klaviyo account identified** | **BLOCKED** | **BLOCKED** | **BLOCKED** | **BLOCKED** |

No existing live form (RDD's `VVNF2R`/`U3ei4Y`, SS's `RtNQjD`/`Vd88UG`, SC's `TNqr7f`) was modified today. No form was published, activated, or deleted. No coupon was created or activated.

---

## 1. RDD — audited in full (MCP, live read access)

`BF2026 | Black Friday Early Access | RDD` (`X4y8Br`) still exists exactly as the 16 Oct report describes: **draft**, popup, routes to list `SgePwp`, copy is generic ("Be the first to access our biggest sale") with **no discount percentage mentioned** and no coupon code block. It has not been touched since creation — confirms your note that it "previously appeared as an unpublished draft."

**Finding 1 — the 10% first-subscription coupon is not wired up for RDD, and this is not just a BF2026 gap:**

- The account has exactly one coupon object: `WELCOMEBACK`. Its API record carries no percentage/value (that lives in BigCommerce) and it is not referenced by the form or by any flow I could find.
- List `SgePwp` (the list both the new BF2026 draft *and* the existing live `$20 off` popup route into) is the trigger for the **live** "Welcome Series Flow" (`RK7XtN`). I read its full flow definition and its email templates.
- The flow's first email template (`RUMS4R`) contains this inline source comment, verbatim, from its own build history: *"No coupon/discount copy anywhere (unchanged from v1)"* and *"no discount — explicit flow requirement."* None of the flow's 4 emails reference a coupon.
- Meanwhile, the **existing live popup `VVNF2R`** ("G | Sign-up Form") explicitly promises *"Save $20 on your first order of $200+"* and tells subscribers *"We just sent your $20 off code."* That promise is not fulfilled by anything in the connected live flow.

**This means the live RDD welcome/coupon mechanism is currently broken independent of BF2026** — subscribers today are told they'll get a code that no flow action actually sends. This is the same mechanism the BF 10% offer would need to ride on, so the BF requirement cannot be "MET" until this is fixed. I'm flagging it as a pre-existing production defect rather than something I introduced — recommend you verify in the Klaviyo UI directly (e.g. check for a second welcome flow or an app-based coupon delivery I don't have visibility into) before assuming it's broken, but the API evidence points that way.

(Secondary, lower-priority oddity: `GET /forms/X4y8Br|VVNF2R|U3ei4Y` returns a different top-level `status` field — e.g. `draft` — than the `GET /forms/` list view does for the same IDs — e.g. `live`. I could not reconcile this from the API alone; treat the simple list view as more reliable, but verify the real state in the Klaviyo UI before relying on either.)

## 2. SS — forms confirmed, coupon mechanism NOT VERIFIED

`BF2026 | Black Friday Early Access | SS` (`UnHUmS`) — unchanged since 16 Oct, still **draft**, routes to `Y6Axmi`. No duplicates created.

Notably, SS already has an **unused, unpublished** `G | 10% Discount Offer Form` (`TynF9K`, draft since 23 Dec 2025) sitting in the account — a 10%-offer form was apparently built previously and never activated. Worth checking before building anything new: it may already contain the copy/design you want for the BF 10% welcome offer.

**Per your instruction to report NOT VERIFIED rather than PASS:** the SS forms key (`SS_FORMS_API_KEY`) has `forms:read`/`forms:write`/`lists:read` but returns 403 on `/flows/` and `/coupons/` ("missing required scopes: flows:read / coupons:read"). I cannot confirm whether a new SS subscriber actually receives a usable 10% code. This needs either a broader key or a manual check in the Klaviyo UI (Flows → filter by "Added to List" trigger on `Y6Axmi`/`RtNQjD`'s list).

## 3. SC — forms confirmed, coupon mechanism NOT VERIFIED

`BF2026 | Thoughtful Offers | SC` (`RfCFgK`) — unchanged since 16 Oct, still **draft**, routes to `TBZWeJ`. No duplicates created. Only pre-existing form is `SectorCare Signup - $20 Off` (`TNqr7f`, draft) — there is no SC equivalent of SS's unused 10% form.

Same scope gap as SS: `flows:read`/`coupons:read` missing on the SC forms key → **NOT VERIFIED**, not assumed broken or working.

## 4. Stack — BLOCKED, not suspended on a whim

The Playbook (v2.1, p.5) explicitly requires a Stack sign-up pop-up and 10% coupon, routed to "that brand's Klaviyo list." But every piece of technical evidence in this project says **Stack has no Klaviyo account to route a list to:**

- Stack does not appear anywhere in this project's brand router (`CLAUDE.md` §5 lists only RDD/SS/SC), its `config/brands/` directory, or any brand `.env`.
- The 16 Oct `BF2026-Forms-Implementation-Report.md` and `BF2026-Signup-Forms-Design-Review.md` both independently concluded "Stack has no Klaviyo integration (Shopify-only)" after investigation, and suspended Stack work pending Bruce's clarification.
- `Black-Friday-2026/CLAUDE.md` (the project's own BF pointer doc) lists Stack only as "EGC001 only — No BF emails," with no Klaviyo detail at all.

**I did not create a Stack Klaviyo form, and did not invent a list ID, domain, or platform detail for Stack** — per the project's non-negotiable rule against inventing brand/account facts and against cross-brand/unknown-account API calls. If Stack is actually on Shopify, the "sign-up pop-up + coupon" work belongs in Shopify's theme/discount tooling, which is entirely outside this Klaviyo-focused repo and outside the credentials available here. A local HTML mockup would not be an actual working form, so per your own instruction I'm not producing one and calling it done.

**This needs a decision from you or Bruce, not more digging on my end:**
- Does Stack have a Klaviyo account at all (and if so, which one, and is it `claude.ai Klaviyo`-connectable)? If yes, send me its account ID/handle and I can repeat the same audit.
- If Stack is Shopify-only, who owns building the Shopify pop-up + discount (that's a different system/skillset than this project provides)?

## 5. Playbook version conflict — flagging, not resolving

Two canonical-looking local documents disagree with the PDF you gave me today:

- `Black-Friday-2026/CLAUDE.md` (written 13 Oct, "from Playbook v1.0") says the first-sub 10% coupon **can** stack with the BF 15% code and the 5% auto-site discount.
- `Black-Friday-2026/Planning/Bruce-Latest-Decisions.md` (15 Oct) says discount numbers were "still under review."
- The PDF you gave me today, **Playbook v2.1** (7 Oct date on the document itself, but evidently the version that superseded v1.0), says on p.5: the 10% coupon is **one use per person and cannot be combined with any other offer, including EARLY and BF codes** — i.e. the opposite of the local v1.0-derived stacking table.

I've treated v2.1 (what you handed me, and the newer version number) as authoritative for this audit, per the project's own rule to flag rather than silently resolve conflicting instructions. The local `Black-Friday-2026/CLAUDE.md` stacking table should be updated from v2.1 before anyone builds coupon logic off it.

---

## Prioritized checklist before 27 October

1. **BLOCKING — Stack Klaviyo/Shopify decision** (owner: Bruce/you). Nothing else on Stack can proceed until this is answered.
2. **BLOCKING — fix or confirm the RDD welcome coupon mechanism.** The live popup's $20 promise appears unfulfilled; the BF 10% coupon would ride the same rails. Verify in Klaviyo UI whether another flow/app handles it; if not, this needs a flow fix before 27 Oct, independent of BF.
3. **HIGH — SS/SC key scope upgrade** (add `flows:read`, `coupons:read` to the existing forms keys, or confirm via Klaviyo UI manually) so the same welcome-coupon check can be completed for SS and SC.
4. **HIGH — decide reuse vs. new build for the 10% welcome popup**, all three brands: SS already has an unused `G | 10% Discount Offer Form` (`TynF9K`) that may just need activating instead of building new; SC and RDD have no 10%-specific form yet (RDD/SC currently promise $20, not 10%).
5. **MEDIUM — resolve the stacking-rule conflict** between local `CLAUDE.md` (v1.0-derived) and Playbook v2.1, and update the local doc.
6. **MEDIUM — once 1–5 are resolved,** finish the three BF2026 draft forms' copy/targeting in the Klaviyo editor and get Bruce's visual approval (per the 16 Oct design review, still awaiting approval).
7. Nothing is to be published/activated without your explicit go-ahead — none of the above changes that.

---

_Report generated 20 October 2026. Read-only Klaviyo API calls only (GET). No forms created, edited, published, or deleted. No coupons created or activated. No Stack changes made or attempted._
