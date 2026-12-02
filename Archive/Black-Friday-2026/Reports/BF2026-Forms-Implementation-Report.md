# BF2026 — Sign-up Form Draft Implementation Report

**Date:** 16 October 2026 (updated)
**Author:** Victavios (via Claude Code)

---

## Results Summary

| Brand | Form ID | Status | Name | List Routing | Editor Link |
|-------|---------|--------|------|-------------|-------------|
| **RDD** | `X4y8Br` | **DRAFT** | BF2026 \| Black Friday Early Access \| RDD | `SgePwp` (Email List) | `https://www.klaviyo.com/form/X4y8Br/editor` |
| **SS** | `UnHUmS` | **DRAFT** | BF2026 \| Black Friday Early Access \| SS | `Y6Axmi` (Safety Sector Customer List) | `https://www.klaviyo.com/form/UnHUmS/editor` |
| **SC** | `RfCFgK` | **DRAFT** | BF2026 \| Thoughtful Offers \| SC | `TBZWeJ` (SectorCare Subscribers) | `https://www.klaviyo.com/form/RfCFgK/editor` |
| **Stack** | — | **SUSPENDED** | — | — | — |

**All three brand forms created successfully as DRAFTS. None published or activated.**

---

## RDD — Successfully Created

**Form ID: `X4y8Br`**

| Property | Value |
|----------|-------|
| Name | BF2026 \| Black Friday Early Access \| RDD |
| Status | **draft** (not published, not live) |
| Type | Popup |
| Background | `#000000` (black) |
| Heading | "EXCLUSIVE EARLY ACCESS" + "BLACK FRIDAY IS COMING" (orange accent) |
| CTA Button | "NOTIFY ME" — `#F47C20` orange on black |
| Email Field | "Enter your email address" |
| Consent | Privacy Policy link → retaildisplaydirect.com.au |
| List Routing | `SgePwp` (Email List) |
| Steps | 2 (Main form + Thank You confirmation) |
| Triggers | `unidentified_profiles` + 5-second delay |
| AB Test | No |
| API Key Used | `RDD_FORMS_API_KEY` (dedicated forms key, not main automation key) |

### Verification

- GET `/api/forms/X4y8Br/` returned 200 with all properties confirmed
- Form is in **draft** status — NOT published, NOT live
- Subscriber routing points to RDD Email List (`SgePwp`)
- No existing forms were modified

---

## SS — Successfully Created

**Form ID: `UnHUmS`**

| Property | Value |
|----------|-------|
| Name | BF2026 \| Black Friday Early Access \| SS |
| Status | **draft** (not published, not live) |
| Type | Popup |
| Background | `#1C1C1E` (charcoal) |
| Heading | Shield icon + "BLACK FRIDAY IS ON THE WAY" |
| CTA Button | "GET EARLY ACCESS" — `#E11B22` red on white |
| Email Field | "Business email address" |
| Consent | Privacy Policy link → safetysector.com.au |
| List Routing | `Y6Axmi` (Safety Sector Customer List) |
| Steps | 2 (Main form + Thank You confirmation) |
| Triggers | `unidentified_profiles` + 5-second delay |
| AB Test | No |
| API Key Used | `SS_FORMS_API_KEY` (dedicated forms key, not main automation key) |

### Verification

- GET `/api/forms/UnHUmS/` returned 200 with all properties confirmed
- Form is in **draft** status — NOT published, NOT live
- Subscriber routing points to Safety Sector Customer List (`Y6Axmi`)
- No existing SS forms were modified

---

## SC — Successfully Created

**Form ID: `RfCFgK`**

| Property | Value |
|----------|-------|
| Name | BF2026 \| Thoughtful Offers \| SC |
| Status | **draft** (not published, not live) |
| Type | Popup |
| Background | `#F5F1EA` (warm cream) |
| Heading | Teal accent bar + "Thoughtful Offers Are Coming" (Georgia serif) |
| CTA Button | "Keep Me Updated" — `#3D7A94` teal on white |
| Email Field | "Your email address" (15px — larger for accessibility) |
| Consent | Privacy Policy link → sectorcare.com.au |
| List Routing | `TBZWeJ` (SectorCare Subscribers) |
| Steps | 2 (Main form + Thank You confirmation) |
| Triggers | `unidentified_profiles` + 5-second delay |
| AB Test | No |
| API Key Used | `SC_FORMS_API_KEY` (dedicated forms key, not main automation key) |

### Verification

- GET `/api/forms/RfCFgK/` returned 200 with all properties confirmed
- Form is in **draft** status — NOT published, NOT live
- Subscriber routing points to SectorCare Subscribers (`TBZWeJ`)
- No existing SC forms were modified

---

## Stack — Suspended

Per Bruce's latest instructions, Stack is suspended pending clarification. No Stack work was
attempted. Stack has no Klaviyo integration (Shopify-only).

---

## Existing Live Forms — All Verified Unchanged

| Form ID | Brand | Name | Original Status | Modified? |
|---------|-------|------|-----------------|-----------|
| VVNF2R | RDD | G \| Sign-up Form | live | **NO** |
| U3ei4Y | RDD | Simple email signup | live | **NO** |
| RtNQjD | SS | G \| Sign up Form | live | **NO** |
| TNqr7f | SC | SectorCare Signup - $20 Off | draft | **NO** |

No existing forms were edited, deleted, published, or modified in any way.

---

## API Key Configuration

Each brand now has a **dedicated forms key** stored as a separate `.env` variable, preserving
the existing automation keys untouched:

| Brand | Forms Key Variable | Automation Key Variable | Both Present |
|-------|-------------------|------------------------|-------------|
| RDD | `RDD_FORMS_API_KEY` | `KLAVIYO_API_KEY` | YES |
| SS | `SS_FORMS_API_KEY` | `SS_KLAVIYO_API_KEY` | YES |
| SC | `SC_FORMS_API_KEY` | `SC_KLAVIYO_API_KEY` | YES |

All `.env` files remain git-ignored. No credentials were exposed in output, logs, or reports.

---

## What Was Done

1. Configured dedicated forms API keys for all three brands (separate from automation keys)
2. Verified `forms:read`, `lists:read`, and `forms:write` on all three brands
3. Checked for existing BF2026 form duplicates (none found)
4. Identified correct list IDs for subscriber routing
5. Created RDD BF2026 draft form (`X4y8Br`) via `POST /api/forms/`
6. Created SS BF2026 draft form (`UnHUmS`) via `POST /api/forms/`
7. Created SC BF2026 draft form (`RfCFgK`) via `POST /api/forms/`
8. Verified all three created forms via GET — status, definition, list routing confirmed
9. Confirmed all existing live forms remain untouched
10. Deleted accidental duplicate RDD form (`Y4cVJe`) — only `X4y8Br` remains

## What Was NOT Done

- No forms published or activated
- No existing forms edited or deleted
- No coupons activated
- No campaigns scheduled
- No credentials exposed or committed
- No Lark changes
- No Stack changes
- No discount percentages used (generic teaser wording only — per Bruce: "under review")

---

## Next Steps

1. **Visual review:** Open all three forms in the Klaviyo editor to verify appearance:
   - RDD: `https://www.klaviyo.com/form/X4y8Br/editor`
   - SS: `https://www.klaviyo.com/form/UnHUmS/editor`
   - SC: `https://www.klaviyo.com/form/RfCFgK/editor`
2. **Refinements in Klaviyo editor:** Adjust spacing, typography, images as needed
3. **List routing confirmation:** Verify the selected subscriber lists are the correct
   destination for BF2026 early access sign-ups
4. **Targeting rules:** Configure site targeting (which pages, non-subscribers only) in
   the Klaviyo editor before publishing
5. **Bruce's discount decisions:** Once confirmed, update heading/copy if specific
   discounts should be mentioned
6. **Stack:** Awaiting Bruce's clarification before any Stack work
7. **Publishing:** Only after visual approval + targeting configuration — NOT automated

---

_Report updated 16 October 2026. All three brand forms (RDD, SS, SC) created as Klaviyo
drafts. No forms published or activated. No existing forms modified. Awaiting visual review._
