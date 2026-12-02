# BF2026 Phase 2B — Step 15: Readiness Handoff

**Date:** 2026-10-15
**Target launch:** 27 October 2026 (AEDT)

---

## 1. Final Approved Teaser Copy

### RDD `VVNF2R` — "G | Sign-up Form" (live popup)

**Add below existing body copy, above CTA:**
```
Black Friday is coming this November.
Subscribe for advance updates on our upcoming offers.
```

Style: 14px, `#6f6f6f`, Arial/Helvetica/sans-serif, centred, regular weight.
Preserve all existing elements (headline, incentive, consent, list routing, design).

### RDD `U3ei4Y` — "Simple email signup" (live)

**Add as subtitle/description:**
```
Black Friday is coming. Stay in the know.
```

Style: 13px, match existing secondary text style.
Preserve all existing elements.

### SS `RtNQjD` — "G | Sign up Form" (live popup)

**Add as footer line below CTA:**
```
Black Friday is coming this November.
Subscribers receive advance updates.
```

Style: 12px, `#6f6f6f`, Arial/Helvetica/sans-serif, centred.
Preserve all existing elements. Do NOT reactivate archived form `VFTZyT`.

### SC `TNqr7f` — Full redesign (currently draft)

**Headline:**
```
Join SectorCare
```

**Body:**
```
Black Friday is coming this November.
Sign up for updates on thoughtful offers.
```

**CTA button:** "SIGN UP" — `#3d7a94` bg, `#ffffff` text, 4px radius, full-width.

**Remove entirely:** All "$20 Off" / MOVE20 references.

**Design:** See Step 14 for full desktop (480px popup) and mobile (full-width)
specifications. Heading: Georgia/serif, 28px/24px mobile, `#1a1a1a`. Body:
Helvetica Neue/Arial/sans-serif, 16px/15px mobile, `#1a1a1a`.

**List routing:** `Vetxku` ("SC - All Subscribers"), single_opt_in.
**Consent:** Required checkbox, unchecked default, privacy link to
`https://sectorcare.com.au/privacy-policy/`.
**Display:** 5-second delay, once per visitor per session.
**Welcome flow:** `RwnbpC` triggers automatically on list addition.

---

## 2. October 26 Preparation Notes

**Live form warning:** Editing a live Klaviyo form (`VVNF2R`, `U3ei4Y`, `RtNQjD`)
may publish changes immediately on save. These edits should be applied only during
the approved launch window — not during preparation.

**SC form `TNqr7f`** is in draft and can be safely edited without affecting visitors.
All 18 redesign steps (Step 14, Task 4) can be completed on Oct 26. Do NOT publish
until Oct 27.

**Preparation that can happen on Oct 26:**
- SC `TNqr7f`: Apply full redesign, preview desktop + mobile, save as draft
- Verify Klaviyo account access for all three accounts (RDD, SS, SC)
- Confirm Stack Shopify admin access

**Preparation that must wait for Oct 27 launch window:**
- RDD `VVNF2R` + `U3ei4Y`: Add teaser text (saves go live immediately)
- SS `RtNQjD`: Add footer teaser (save goes live immediately)
- SC `TNqr7f`: Publish

---

## 3. October 27 Activation & QA Checklist

### Launch Sequence

| # | Action | Account | Est. |
|---|--------|---------|------|
| 1 | Publish SC `TNqr7f` | SC `W2Ua5v` | 1 min |
| 2 | Edit + save RDD `VVNF2R` (teaser) | RDD `XAUdQX` | 5 min |
| 3 | Edit + save RDD `U3ei4Y` (teaser) | RDD `XAUdQX` | 3 min |
| 4 | Edit + save SS `RtNQjD` (footer teaser) | SS `T7SuPP` | 5 min |
| 5 | Verify Stack Shopify popup | Shopify admin | 5 min |

### Post-Launch QA

| # | Check | Site | Method |
|---|-------|------|--------|
| Q1 | SC popup appears | sectorcare.com.au | Incognito browser, wait 5 sec |
| Q2 | SC popup — no "$20 Off" or MOVE20 visible | sectorcare.com.au | Visual inspection |
| Q3 | SC popup — headline reads "Join SectorCare" | sectorcare.com.au | Visual |
| Q4 | SC popup — CTA is "SIGN UP", teal `#3d7a94` | sectorcare.com.au | Visual |
| Q5 | SC popup — consent checkbox present, unchecked | sectorcare.com.au | Interact |
| Q6 | SC popup — privacy link goes to correct URL | sectorcare.com.au | Click → verify |
| Q7 | SC popup — mobile: full-width, close reachable | sectorcare.com.au | Phone or DevTools |
| Q8 | SC test signup → profile in `Vetxku` list | Klaviyo SC account | Submit test email, check list |
| Q9 | SC welcome flow `RwnbpC` triggers | Klaviyo SC account | Check flow activity |
| Q10 | RDD popup shows BF teaser | retaildisplaydirect.com.au | Incognito, trigger popup |
| Q11 | RDD existing incentive/design unchanged | retaildisplaydirect.com.au | Visual |
| Q12 | RDD `U3ei4Y` shows teaser | retaildisplaydirect.com.au | Find embedded form |
| Q13 | SS popup shows footer teaser | safetysector.com.au | Incognito, trigger popup |
| Q14 | SS existing incentive/design unchanged | safetysector.com.au | Visual |
| Q15 | SS — no second popup from `VFTZyT` | safetysector.com.au | Browse multiple pages |
| Q16 | Stack popup live with BF teaser | stacksafety.com.au | Incognito |

### Verification Matrix

| Form | List Routing | Consent | Mobile | Incentive Compat. |
|------|-------------|---------|--------|-------------------|
| `VVNF2R` | Verify existing destination unchanged | Verify existing unchanged | Teaser wraps, CTA not pushed off | Existing incentive preserved |
| `U3ei4Y` | Verify existing destination unchanged | Verify existing unchanged | Teaser fits minimal layout | Existing incentive preserved |
| `RtNQjD` | Verify existing destination unchanged | Verify existing unchanged | Footer teaser doesn't crowd CTA | Existing incentive preserved |
| `TNqr7f` | `Vetxku` (confirm in editor) | Required checkbox, unchecked, privacy link | Full-width popup, 48px inputs | No coupon — "thoughtful offers" only |
| Stack | Verify in Shopify | Verify in Shopify | Test on phone | N/A |

### Unconfirmed Coupon Requirements

| Item | Status | Impact on Forms |
|------|--------|-----------------|
| SC welcome coupon (MOVE20 / 10% / other) | **Pending Bruce** | Form copy is generic ("thoughtful offers") — no impact |
| BF codes (RDDBF26, SSBF26, SCBF26, etc.) | **Pending BigCommerce creation** | Not referenced in any form — no impact |

### Missing Access

| System | Status |
|--------|--------|
| RDD Klaviyo (`XAUdQX`) | Accessible via MCP connector |
| SS Klaviyo (`T7SuPP`) | Requires Klaviyo UI login |
| SC Klaviyo (`W2Ua5v`) | Requires Klaviyo UI login |
| Stack Shopify | Requires Shopify admin access — **verify access exists** |

---

## 4. Warm-up Campaign Readiness

### October 27 Weekly Campaigns

| Brand | Base | BF Element | Products |
|-------|------|------------|----------|
| RDD | Normal weekly template | One teaser section before footer | From regular calendar selection |
| SS | Normal weekly template | One footer line | From regular calendar selection |
| SC | Normal weekly template | Product education, no BF mention | From regular calendar selection |

### BF Teaser Sections (email, not form)

**RDD email teaser (insert before footer):**
```html
<tr>
  <td style="background-color:#f2f1ee; padding:24px 40px; text-align:center;">
    <p style="margin:0; font-family:Arial,Helvetica,sans-serif; font-size:16px;
       color:#2a2e34; line-height:1.5;">
      Black Friday is coming this November. Subscribe for advance
      updates on our upcoming offers.
    </p>
  </td>
</tr>
```

**SS email footer teaser (insert above unsubscribe):**
```html
<tr>
  <td style="padding:12px 20px 0; text-align:center;">
    <p style="margin:0; font-family:Arial,Helvetica,sans-serif; font-size:14px;
       color:#6f6f6f; line-height:1.4;">
      Black Friday is coming this November. Subscribers receive
      advance updates.
    </p>
  </td>
</tr>
```

These are additive content rows — no structural changes to locked templates.

### October 24 Deadline — What Must Be Ready

| Item | Status | Owner |
|------|--------|-------|
| Product selection for Oct 27 weekly | **Blocked** — needs SKU list or regular calendar | Bruce / Calendar |
| Hero image for Oct 27 weekly | **Blocked** — depends on product selection | Follows products |
| BF teaser copy for emails | **Ready** — approved copy above | Victavios |
| BF teaser HTML snippets | **Ready** — provided above | Victavios |
| Weekly template structure | **Ready** — existing templates unchanged | N/A |
| Scheduling | **Blocked** — needs products + hero first | Victavios |

**Note:** The Oct 27 weekly send uses the REGULAR product selection process (calendar
or manual), not BF SKUs. Bruce's BF SKU list is needed for the Nov 9+ category
features and Nov 21+ BF sends, not for the warm-up weekly.

---

## 5. Pending Dependencies

### Waiting for User (Victavios)

| Item | Action | Deadline |
|------|--------|----------|
| `.env` key replacement (SS) | Replace line 5 of `Brands/SS/.env` with new key ending `...cd8f` | Before any new SS API writes |
| `.env` key replacement (SC) | Replace line 5 of `Brands/SC/.env` with new key ending `...92b6` | Before any new SC API writes |
| SC form `TNqr7f` redesign | Apply 18 UI steps in Klaviyo | Oct 26 |
| SC form publish | Click publish in Klaviyo | Oct 27 |
| RDD form teaser edits | Apply in Klaviyo UI | Oct 27 launch window |
| SS form teaser edit | Apply in Klaviyo UI | Oct 27 launch window |
| Stack popup audit | Check Shopify admin | Oct 27 |
| Post-launch QA | Run 16-point checklist | Oct 27 |

### Waiting for Bruce

| Item | Expected | Impact |
|------|----------|--------|
| SKU list v1 (`BF2026SKUlist.xlsx`) | Oct 20 | Blocks BF product grids (Nov 9+) |
| Revised discount figures | Under review | Blocks coupon creation, promo copy |
| SC product direction | Evolving | Blocks SC BF product selection |
| SC welcome coupon decision | Pending | Blocks Welcome flow coupon content |

### Stack

| Item | Status |
|------|--------|
| Shopify admin access confirmed | **Unverified** |
| Existing popup identified | **Unverified** |
| BF teaser added | **Not started** |
| No BF email campaigns (per playbook) | Confirmed — Stack has no BF sends |

---

## Master Status

### Completed

- [x] BF v2 design concepts (RDD, SS, SC) — in `Brands/*/Campaigns/Black-Friday-2026/Draft/`
- [x] Purchaser suppression segments — RDD `XYFRUs` (223), SS `RJ9SqN` (122), SC `Vy5qj7` (28)
- [x] Full Klaviyo account audits (lists, segments, flows, forms, metrics) — all 3 brands
- [x] Form inventory and readiness assessment — all 4 sites
- [x] SC BigCommerce/Zapier event isolation verified
- [x] BF Email Calendar documented
- [x] Bruce's latest decisions recorded
- [x] Teaser copy approved (Step 15 revisions)
- [x] SC form redesign spec complete (copy, design, routing, consent, QA)
- [x] HTML snippets for weekly email teasers (RDD section + SS footer)
- [x] Activation checklist and QA procedures prepared

### Ready for Launch (Oct 27)

- [ ] SC form `TNqr7f` — redesign in Klaviyo UI (Oct 26 prep)
- [ ] SC form `TNqr7f` — publish (Oct 27)
- [ ] RDD form `VVNF2R` — add teaser (Oct 27 launch window)
- [ ] RDD form `U3ei4Y` — add teaser (Oct 27 launch window)
- [ ] SS form `RtNQjD` — add footer teaser (Oct 27 launch window)
- [ ] Post-launch QA — 16-point checklist

### Pending Manual User Action

- [ ] `.env` SS key replacement (`Brands/SS/.env` line 5)
- [ ] `.env` SC key replacement (`Brands/SC/.env` line 5)
- [ ] Stack Shopify popup audit and BF teaser
- [ ] `npm test` after key replacement to verify

### Waiting for Bruce

- [ ] SKU list v1 (expected Oct 20)
- [ ] Revised discount figures and coupon rules
- [ ] SC product direction
- [ ] SC welcome coupon decision
- [ ] Final BF coupon code names and BigCommerce creation

---

_Step 15 handoff prepared 2026-10-15. Four forms ready for October 27 launch with
approved copy. SC form redesign can begin Oct 26 (draft-safe). Live form edits
(RDD + SS) deferred to Oct 27 launch window to avoid premature publication. Stopped
for approval._
