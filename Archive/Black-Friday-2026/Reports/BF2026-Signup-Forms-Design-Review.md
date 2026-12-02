# BF2026 Sign-up Forms Design Review

**Date:** 16 October 2026
**Author:** Victavios (via Claude Code)
**Deadline:** 27 October 2026
**Status:** AWAITING VISUAL APPROVAL

**Visual Concepts Preview:** https://claude.ai/artifact/YCnba35NxjjheMrVuz4Qqr

---

## Phase 1 — Existing Form Verification

### RDD (Klaviyo Account XAUdQX) — FULLY VERIFIED

| Form | ID | Status | Recommendation |
|------|----|--------|----------------|
| G \| Sign-up Form | VVNF2R | **LIVE** | Adapt with BF teaser line |
| Simple email signup | U3ei4Y | **LIVE** | Adapt with BF teaser line |
| G \| Black Friday Offer \| Archive | SPUxjy | Draft (2025 BF) | Do NOT reuse — archived, separate form causes duplicate targeting |
| G \| Cyber Monday Offer | SSKDRQ | Draft (2025 CM) | Do NOT reuse — archived |
| Back in Stock Multi-step | V2V4hx | Draft | Not for BF |

**Verdict:** Adapt the two existing live forms (VVNF2R + U3ei4Y) with a BF teaser line. Do NOT create separate BF pop-up forms — the 2025 approach (SPUxjy, SSKDRQ) proved that separate forms cause duplicate targeting issues on the site. Adding a seasonal teaser to existing forms is the cleaner approach.

### SS (Klaviyo Account T7SuPP) — PARTIALLY VERIFIED

| Form | ID | Status | Source |
|------|----|--------|--------|
| (Primary sign-up) | RtNQjD | **LIVE** | User-provided |

**Blocker:** API key missing `forms:read` scope — cannot verify form details, targeting rules, or create drafts programmatically. Key regeneration required in Klaviyo UI (Settings > API Keys).

**Verdict:** Adapt RtNQjD with BF teaser once API scope is upgraded. Form exists and is live, so no new form creation needed.

### SC (Klaviyo Account W2Ua5v) — PARTIALLY VERIFIED

| Form | ID | Status | Source |
|------|----|--------|--------|
| (Sign-up form) | TNqr7f | **Draft** | User-provided |

**Blocker:** Same as SS — API key missing `forms:read` scope.

**Verdict:** TNqr7f is in Draft status, making it safe to adapt for BF without affecting live site. Once API scope is upgraded, verify targeting and list routing before publishing.

### Stack (Shopify) — UNVERIFIED

| Item | Status |
|------|--------|
| Platform | Shopify (not Klaviyo) |
| Existing subscriber signup | **UNVERIFIED** — need to check Shopify admin |
| BF emails planned? | **NO** — playbook says "Stack has no email customers, so no BF emails for Stack" |

**Verdict:** Stack's pop-up is a subscriber acquisition play only. Verify the existing Shopify subscriber signup setup before building. Stack has only one BF product: EGC001 (Follow Me Electric Golf Buggy).

---

## Phase 2 — Premium BF2026 Designs

Four brand-specific visual concepts have been created. Each is designed as a pop-up overlay with backdrop blur, shown in both desktop (1440px) and mobile (375px) views.

### RDD — Premium International Retail

- **Palette:** Black background, white text, orange #F47C20 accent
- **Headline:** BLACK FRIDAY IS COMING (orange accent on second line)
- **Eyebrow:** "Exclusive Early Access" in orange monospace
- **CTA:** Orange button — "Notify Me"
- **Layout:** Inline email field + CTA on desktop, stacked on mobile
- **Detail:** Orange gradient accent bar at top, dark luxury aesthetic

### SS — Professional Industrial B2B

- **Palette:** Charcoal #1C1C1E background, white text, Safety Sector red #E11B22
- **Headline:** BLACK FRIDAY IS ON THE WAY
- **Icon:** Shield outline (safety/protection motif) in a subtle bordered circle
- **CTA:** Red button — "Get Early Access"
- **Layout:** Stacked input + CTA (professional, no-frills)
- **Detail:** Red stripe at top, shield icon reinforces safety brand

### SC — Elegant Teal & Warm Cream

- **Palette:** Warm cream #F5F1EA background, teal #3D7A94 accents, dark body text
- **Headline:** "Thoughtful Offers Are Coming" (serif display face, teal)
- **Copy:** "Special savings on mobility and daily living solutions for you or someone you care about"
- **CTA:** Teal button — "Keep Me Updated"
- **Layout:** Generous padding, larger input fields for accessibility
- **Detail:** Teal accent mark, warm and inviting tone, larger type throughout

### Stack — Simple Modern

- **Palette:** Clean white, black text, black CTA
- **Headline:** "Something Special Is on Its Way"
- **Badge:** "Coming Soon" black badge
- **Copy:** Focuses on Follow Me Electric Golf Buggy specifically
- **CTA:** Black button — "Subscribe"
- **Layout:** Minimal, clean, modern Shopify aesthetic
- **Detail:** Subtle, no hard-sell BF messaging (no email customer base yet)

---

## Phase 3 — Draft Form Preparation

### Can Klaviyo drafts be created programmatically?

| Brand | API Draft Creation | Status |
|-------|--------------------|--------|
| RDD | **Possible** — full API access, but forms:write scope not confirmed | Recommend manual editor approach |
| SS | **Blocked** — missing `forms:read` scope | API key upgrade needed first |
| SC | **Blocked** — missing `forms:read` scope | API key upgrade needed first |
| Stack | **N/A** — Shopify platform | Use Shopify theme editor |

**Recommendation:** For all brands, the safest approach is manual implementation via the Klaviyo form editor (RDD/SS/SC) or Shopify theme editor (Stack), using these visual designs as the exact specification. This avoids any risk of duplicate pop-ups or targeting conflicts.

### Manual Editor Steps — RDD (apply to VVNF2R)

1. Open Klaviyo > Sign-up Forms > G | Sign-up Form (VVNF2R)
2. Add a text block above the email field
3. Set text to "BLACK FRIDAY IS COMING" with brand orange #F47C20
4. Add subtext: "Be the first to access our biggest sale of the year"
5. Keep existing email field and CTA button
6. Save as Draft — preview before publishing
7. Repeat for U3ei4Y (Simple email signup)

### Manual Editor Steps — SS (apply to RtNQjD)

1. Upgrade API key first (add `forms:read`, `flows:read` scopes)
2. Open Klaviyo > Sign-up Forms > RtNQjD
3. Add BF teaser text: "BLACK FRIDAY IS ON THE WAY"
4. Use brand red #E11B22 for accent
5. Keep existing email field and routing
6. Save as Draft

### Manual Editor Steps — SC (apply to TNqr7f)

1. Upgrade API key first
2. Open Klaviyo > Sign-up Forms > TNqr7f (already in Draft)
3. Update heading to "Thoughtful Offers Are Coming"
4. Use teal #3D7A94 for CTA and accents
5. Ensure accessible typography (larger, comfortable spacing)
6. Keep in Draft until approved

### Manual Editor Steps — Stack (Shopify)

1. Verify existing Shopify subscriber signup in theme editor
2. Add a simple pop-up section or banner with BF teaser
3. Route subscriptions to Shopify customer list
4. Keep messaging focused on EGC001 only

---

## Phase 4 — Content & Technical Compliance

### Content Rules ✅

| Rule | Status |
|------|--------|
| No unconfirmed discounts or promo codes | ✅ None included in designs |
| No "every subscriber gets Early Access" promise | ✅ Wording is "be the first to know" / "early access" as aspiration, not guarantee |
| Correct brand-specific subscriber list routing | ✅ Documented per brand |
| Marketing consent and privacy link | ✅ All four designs include consent text + privacy link |
| Functional close button | ✅ All designs include × close button |
| Mobile responsive | ✅ All four have dedicated mobile layouts |
| No duplicate popup targeting | ✅ Recommendation is to adapt existing forms, not create new ones |

### Subscriber Incentive Testing Requirements

| Brand | Incentive | Status |
|-------|-----------|--------|
| RDD | BF code RDDBF26 (15% off, valid 23 Nov – 1 Dec) | **Pending Bruce's confirmation** |
| SS | BF code SSBF26 (15% off) | **Pending Bruce's confirmation** |
| SC | BF code SCBF26 (15% off) | **Pending Bruce's confirmation** |
| Stack | No code — 5% automatic site discount only | **Pending Regine's setup** |

**Note:** Discount amounts are NOT shown in any pop-up design. Pop-ups say "exclusive offers" not "15% off" — this is deliberate until Bruce confirms the codes are active.

### Bruce's Pending Discount Revisions — FLAGGED

Per `Black-Friday-2026/Planning/bruce-clarification-request.md`, questions Q5 and Q6 remain open:
- **Q5:** Start date conflict (19 Nov vs 23 Nov for automatic site discount)
- **Q6:** Whether the teaser line should mention a specific discount percentage

These must be resolved before the sign-up forms can include specific discount messaging.

---

## Deliverables Summary

| # | Deliverable | Status |
|---|-------------|--------|
| 1 | Four desktop design previews | ✅ Created — see artifact |
| 2 | Four mobile design previews | ✅ Created — see artifact |
| 3 | Actual draft form IDs | ❌ Not created — API scope blockers (SS/SC); recommend manual editor for all |
| 4 | Existing form reuse recommendations | ✅ Documented above |
| 5 | List-routing and consent requirements | ✅ Documented above |
| 6 | Remaining blockers before October 27 | ✅ Listed below |

---

## Remaining Blockers Before October 27

| # | Blocker | Owner | Priority |
|---|---------|-------|----------|
| 1 | **SS/SC API key scope upgrade** — add `forms:read` + `flows:read` | Victavios (Klaviyo UI) | HIGH |
| 2 | **Bruce's discount decisions** — Q5 (date conflict) + Q6 (teaser specificity) | Bruce | HIGH |
| 3 | **Stack Shopify signup verification** — check existing subscriber setup | Victavios | MEDIUM |
| 4 | **Visual approval of these four concepts** | Victavios / Bruce | **BLOCKING** |
| 5 | **RDD Welcome flow BF teaser** — needs same BF messaging as pop-ups | Victavios | MEDIUM |
| 6 | **SC form TNqr7f** — currently Draft; needs to go live with BF content | Victavios | MEDIUM (after scope fix) |

### Critical Path to October 27

```
TODAY (16 Oct)  →  Visual approval (this review)
                →  SS/SC API key upgrade (Klaviyo UI, ~10 min each)
                →  Bruce answers Q5 + Q6

AFTER APPROVAL  →  Implement BF teaser on RDD VVNF2R + U3ei4Y (manual editor)
                →  Implement BF teaser on SS RtNQjD (manual editor)
                →  Adapt SC TNqr7f with BF content (manual editor)
                →  Verify Stack Shopify signup

BY 27 OCT      →  All four brands' sign-up forms updated with BF teaser
                →  Welcome flows updated with matching BF messaging
                →  No new duplicate pop-ups created
```

---

## Strict Rules Compliance

| Rule | Status |
|------|--------|
| No publishing | ✅ Design concepts only — no live form changes |
| No live form edits | ✅ All recommendations are for manual editor implementation |
| No coupon activation | ✅ No discount codes shown in designs |
| No Welcome flow changes | ✅ No flow modifications made |
| No credential exposure | ✅ No API keys, passwords, or secrets in this document |

---

_Report generated 16 October 2026. Visual concepts at the artifact link above. Awaiting Victavios's visual approval before proceeding to implementation._
