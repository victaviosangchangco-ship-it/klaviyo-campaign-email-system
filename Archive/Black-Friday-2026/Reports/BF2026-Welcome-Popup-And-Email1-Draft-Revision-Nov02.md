# Welcome Popup & Email 1 — Implementation Report (2026-11-02)

**Date:** 2026-11-02
**Scope:** RDD, SS, SC — credential routing fix, Email 1 draft templates, popup revision prep
**Status:** ALL COMPLETE — Email 1 drafts (3/3) · Popup drafts (3/3) · Credential routing (3/3)
**Strict constraints applied:** NO publishing, NO live flow changes, NO email sends, NO BigCommerce changes.

---

## 1. Executive Summary

| Brand | API Access | Popup Draft | Email 1 Draft | QA | Remaining Blocker |
|-------|-----------|-------------|---------------|-----|-------------------|
| **RDD** | COMPLETED | COMPLETED — `SbF8WM` | COMPLETED — `RPUDea` | PASS | None |
| **SS** | COMPLETED | COMPLETED — `RXjn7g` | COMPLETED — `W6hGVB` | PASS | None |
| **SC** | COMPLETED | COMPLETED — `XbkvVV` | COMPLETED — `SpYbvs` | PASS | None |

---

## 2. Credential Routing Fix — COMPLETED

### Root Cause

The Campaign project's primary API keys are campaign-write-only — they lack `flows:read`, `forms:read`, and in some cases `templates:write`. The `*_FORMS_API_KEY` credentials in the same `.env` files have broader scopes. The Flows Automation System keys have the broadest scopes. Previous ad-hoc scripts bypassed the platform's config and loaded only the narrow campaign keys, causing HTTP 403 on flow/form/template operations.

### Credential Scope Map (verified 2026-11-02)

| Brand | Key Name | Location | templates | flows | forms |
|-------|----------|----------|:-:|:-:|:-:|
| RDD | `KLAVIYO_API_KEY` | Campaign `.env` | read | DENIED | DENIED |
| RDD | `RDD_FORMS_API_KEY` | Campaign `.env` | DENIED | DENIED | read |
| RDD | `KLAVIYO_API_KEY` | Flows `.env` | read+write | read | read |
| SS | `SS_KLAVIYO_API_KEY` | Campaign `.env` | DENIED | DENIED | DENIED |
| SS | `SS_FORMS_API_KEY` | Campaign `.env` | read+write | read | read |
| SS | `SS_KLAVIYO_API_KEY` | Flows `.env` | read+write | read | read |
| SC | `SC_KLAVIYO_API_KEY` | Campaign `.env` | read | DENIED | DENIED |
| SC | `SC_FORMS_API_KEY` | Campaign `.env` | read+write | read | read |
| SC | `SC_KLAVIYO_API_KEY` | Flows `.env` | read+write | read | read |

### Config Changes Applied

| File | Change |
|------|--------|
| `config/brands/RDD.config.json` | Added `templateApiKeyEnvVar`, `templateApiKeyProcessEnvVar`, `templateEnvPath`, `verificationApiKeyEnvVar`, `verificationEnvPath` |
| `config/brands/SC.config.json` | Same role-separation fields added |
| `config/brands/SS.config.json` | Already had role separation — no change needed |

### Role Routing Summary

| Role | Purpose | Key source |
|------|---------|-----------|
| `campaign` | Draft create/update | Brand's Campaign `.env` primary key |
| `template` | Template clone/publish | Flows Automation System brand key (via `templateEnvPath`) |
| `verification` | Forms/flows/read-back | Brand's Campaign `.env` `*_FORMS_API_KEY` |

Process-env shadowing prevented via `templateApiKeyProcessEnvVar` (`*_FLOW_TEMPLATE_API_KEY`).

### Regression Tests

`platform/tests/credential-routing.test.js` — **35 tests, all pass.** Covers:
- 3-role separation per brand
- Cross-brand key isolation
- Process-env shadowing prevention
- Distinct account idHints
- Distinct campaign envPaths

---

## 3. Email 1 Draft Templates — COMPLETED (all 3 brands)

All 3 draft templates are unassigned clones — live Welcome Flow templates remain unchanged.

| Brand | Draft ID | Name | Coupon | Offer | Min Spend | Source | Source OK |
|-------|----------|------|--------|-------|-----------|--------|:-:|
| RDD | `RPUDea` | RDD Welcome Email 1 — $10 Off Draft (Nov 2026) | RDDJOIN10 | $10 off | $150 | RUMS4R | Unchanged |
| SS | `W6hGVB` | SS Welcome Email 1 — $20 Off Draft (Nov 2026) | SSJOIN20 | $20 off | $200 | UFYqvx | Unchanged |
| SC | `SpYbvs` | SC Welcome Email 1 — $50 Off Draft (Nov 2026) | SCJOIN50 | $50 off | $1,000 | SftPz6 | Unchanged |

### Verification (all PASS)

| Check | RDD | SS | SC |
|-------|:---:|:--:|:--:|
| New coupon code present | PASS | PASS | PASS |
| Old coupon code removed | PASS | PASS | PASS |
| No "10%" text remaining | PASS | PASS | PASS |
| Dollar-off offer text | PASS | PASS | PASS |
| Minimum spend stated | PASS | PASS | PASS |
| Original template unchanged | PASS | PASS | PASS |
| Editor type: CODE | PASS | PASS | PASS |

---

## 4. Welcome Popup Drafts — COMPLETED (all 3 brands)

### Method

Used Klaviyo Forms API revision `2026-10-15` (not the earlier `2024-10-15` which lacked full form support):
- **RDD:** Created via MCP connector (`create_form`) — the `RDD_FORMS_API_KEY` lacks `forms:write`
- **SS/SC:** Created via REST `POST /api/forms/` using `SS_FORMS_API_KEY` / `SC_FORMS_API_KEY`, then PATCHed to fix content

Initial creation used text replacement (10% → $XX), which had an ordering bug producing garbled Thank You text. Fixed via targeted PATCH with hardcoded correct content for SS and SC. RDD was built with hardcoded content from the start (after fixing the same bug in the build script).

### New Draft Popups

| Brand | Draft ID | Name | Status | Source | Source Status |
|-------|----------|------|--------|--------|:---:|
| RDD | `SbF8WM` | RDD \| Welcome $10 Off \| Draft (Nov 2026) | draft | UK3NkL | live (untouched) |
| SS | `RXjn7g` | SS \| Welcome $20 Off \| Draft (Nov 2026) | draft | VdS6mR | live (untouched) |
| SC | `XbkvVV` | SC \| Welcome $50 Off \| Draft (Nov 2026) | draft | Sbq7C8 | live (untouched) |

### Popup Content Verification (all PASS)

| Check | RDD | SS | SC |
|-------|:---:|:--:|:--:|
| Correct headline | PASS | PASS | PASS |
| Correct supporting text with min spend | PASS | PASS | PASS |
| Correct CTA button label | PASS | PASS | PASS |
| Correct Thank You heading | PASS | PASS | PASS |
| Correct coupon code displayed | PASS | PASS | PASS |
| No remaining "10%" text | PASS | PASS | PASS |
| Original popup still live | PASS | PASS | PASS |
| Draft status (not published) | PASS | PASS | PASS |

### Popup Content Detail

| Brand | Headline | Supporting | CTA | Success Heading | Coupon |
|-------|----------|-----------|-----|-----------------|--------|
| RDD | Get $10 Off Your First Order | Enjoy $10 off when you spend $150 or more. | Unlock My $10 Off | Your $10 Welcome Offer Is Ready! | RDDJOIN10 |
| SS | Welcome! Enjoy $20 Off | Get $20 off your order when you spend $200 or more. | Unlock My $20 Off | Your $20 Welcome Offer Is Ready! | SSJOIN20 |
| SC | A Little More Care, $50 Off | Enjoy $50 off your order when you spend $1,000 or more. | Unlock My $50 Off | Your $50 Welcome Offer Is Ready! | SCJOIN50 |

---

## 5. BigCommerce Coupons (Pre-existing, Unmodified)

| Brand | Code | Value | Min Spend | BC Status |
|-------|------|-------|-----------|-----------|
| RDD | RDDJOIN10 | $10 fixed | $150 | Disabled (V2 id87) |
| SS | SSJOIN20 | $20 fixed | $200 | Disabled (V3 promo36 ch1) |
| SC | SCJOIN50 | $50 fixed | $1,000 | Disabled (V3 promo37 ch1786273) |

All were created and manually activated by the user. Not modified by this implementation.

---

## 6. Production Safety

| Constraint | Status |
|------------|--------|
| No live popup published | COMPLIANT |
| No live flow changes | COMPLIANT |
| No emails sent | COMPLIANT |
| No coupon modifications | COMPLIANT |
| No API key rotation | COMPLIANT |
| No credential exposure | COMPLIANT |
| Original templates unchanged | VERIFIED (UFYqvx, SftPz6, RUMS4R) |
| No duplicate assets | COMPLIANT (3 Email 1 clones are intentional unassigned drafts) |

---

## 7. Remaining Manual Actions

1. **Review popup drafts** in Klaviyo UI — verify visual appearance matches brand styling
2. **Publish popup drafts** when ready to go live (replaces live 10% popups)
3. **Activate BigCommerce coupons** when ready to go live
4. **Assign Email 1 draft templates** to Welcome Flow actions when ready (changes the live flow)
5. **Desktop/mobile QA** of popup and email after publishing
6. **End-to-end test** the full signup → email → coupon flow
7. **Deactivate old 10% coupons** (RDDWELCOME10, SSWELCOME10, SCWELCOME10) when new coupons go live

---

_Report generated 2026-11-02. Credential values never appear in this document._
