# BF2026 Phase 2B — Step 14: Final Implementation Package

**Date:** 2026-10-15
**Target go-live:** 27 October 2026 (AEDT)
**Scope:** BF signup teasers (RDD + SS) + SC form redesign — ready for approval

---

## Audience Distinction (from BF Email Calendar)

The BF send structure treats two audiences differently:

| Audience | Nov 21 Treatment | Code Timing |
|----------|------------------|-------------|
| **Past customers** | Early access — code valid immediately (21–22 Nov) | RDDEARLY26 / SSEARLY26 / SCEARLY26 |
| **Other subscribers** | Preview — code revealed but valid from 23 Nov | RDDBF26 / SSBF26 / SCBF26 |

Sign-up form teasers must reflect this honestly: subscribers are promised **first
look** and **advance notice**, not "early access" (which is reserved for past
customers). The distinction matters because the Nov 21 subscriber email reveals the
code but states it activates on 23 Nov — the form copy must not contradict this.

---

## 1. RDD Form `VVNF2R` — "G | Sign-up Form" (live)

### What Exists (preserve all of this)

| Setting | Current | Action |
|---------|---------|--------|
| Status | Live | Keep live |
| Type | Popup | Do not change |
| Incentive | Whatever existing offer/copy | Preserve exactly |
| Consent | Existing checkbox/settings | Do not modify |
| List routing | Existing destination list | Do not modify |
| Design | Existing layout/colours | Do not modify |
| Display trigger | Existing timing/frequency | Do not modify |

### What to Add

**Teaser line (insert below existing body copy, above the CTA button):**

```
Our biggest sale of the year is coming this November.
Subscribers get advance notice before anyone else.
```

**Why this wording:**
- "Biggest sale" is factual (BF is the largest planned promotion)
- "Advance notice" is accurate — subscribers receive the Nov 21 preview email
- Does NOT promise "early access" (reserved for past customers)
- Does NOT mention discount percentages or amounts (pending Bruce)
- Does NOT name a specific date (avoids locking in if dates shift)

**Style specifications:**

| Property | Value | Source |
|----------|-------|--------|
| Font | Arial, Helvetica, sans-serif | RDD `FONT_STACK` |
| Size | 14px | Below body (15px), secondary emphasis |
| Colour | `#6f6f6f` | RDD `MUTED_TEXT_COLOR` |
| Weight | Regular (400) | Secondary text |
| Alignment | Centre | Match existing popup layout |
| Line height | 1.5 | Standard readable spacing |
| Margin | 8px above, 12px below | Separation from body and CTA |

### Klaviyo UI Steps

1. Log in to RDD Klaviyo (`XAUdQX`)
2. Go to **Content > Sign-up Forms**
3. Click form `VVNF2R` ("G | Sign-up Form")
4. In the form editor, locate the body text block
5. **Add a new text block** below the existing body copy, above the CTA button
6. Paste: `Our biggest sale of the year is coming this November. Subscribers get advance notice before anyone else.`
7. Style the text: 14px, `#6f6f6f`, centred, regular weight
8. **Do NOT modify** any other element (headline, CTA, consent, list, design)
9. Preview on desktop — verify teaser is visible and properly styled
10. Preview on mobile — verify teaser wraps cleanly and doesn't push CTA off-screen
11. **Save** (already live — save publishes immediately)

**Estimated time: 5 minutes**

---

## 2. RDD Form `U3ei4Y` — "Simple email signup" (live)

### What Exists (preserve all)

| Setting | Current | Action |
|---------|---------|--------|
| Status | Live | Keep live |
| Type | Popup (simple/embedded) | Do not change |
| All settings | Existing | Preserve exactly |

### What to Add

**Teaser line (compact — suits the minimal layout):**

```
Black Friday is coming — be first to know.
```

**Why this wording:**
- Extremely concise — fits a minimal/embedded form
- "Be first to know" = accurate (subscribers get the Nov 21 preview)
- No discount claims, no early access promise

**Style:** Match the existing form's secondary text style. If no secondary text
exists, use 13px, `#6f6f6f`, centred.

### Klaviyo UI Steps

1. Open form `U3ei4Y` ("Simple email signup") in the RDD Klaviyo account
2. Add a subtitle or description line: `Black Friday is coming — be first to know.`
3. Style to match existing secondary text
4. **Do NOT modify** any other element
5. Preview desktop + mobile
6. **Save**

**Estimated time: 3 minutes**

---

## 3. SS Form `RtNQjD` — "G | Sign up Form" (live)

### What Exists (preserve all)

| Setting | Current | Action |
|---------|---------|--------|
| Status | Live (15 versions, 1 live: 24580235) | Keep live |
| Type | Popup | Do not change |
| Incentive | Existing | Preserve exactly |
| Consent | Existing | Do not modify |
| List routing | Existing | Do not modify |
| Design | Existing | Do not modify |

### What to Add

**Footer teaser (below CTA, per BF calendar "footer teaser only"):**

```
Black Friday is coming this November — subscribers hear first.
```

**Why this wording:**
- Per BF calendar: SS warm-up = "footer teaser only" — understated placement
- "Subscribers hear first" = accurate (they receive the Nov 21 preview email)
- Professional, no-nonsense tone matches SS brand (industrial B2B)
- Does NOT promise early access or discounts
- Does NOT use exclamation marks or hype language

**Style specifications:**

| Property | Value | Source |
|----------|-------|--------|
| Font | Arial, Helvetica, sans-serif | SS `FONT_STACK` |
| Size | 12px | Footer-level text |
| Colour | `#6f6f6f` | SS `MUTED_TEXT_COLOR` |
| Weight | Regular (400) | Understated |
| Alignment | Centre | Footer convention |
| Margin | 16px above (separation from CTA) | Visual breathing room |

### Klaviyo UI Steps

1. Log in to SS Klaviyo (`T7SuPP`)
2. Go to **Content > Sign-up Forms**
3. Click form `RtNQjD` ("G | Sign up Form")
4. In the form editor, scroll to the bottom of the popup content
5. **Add a new text block** below the CTA button
6. Paste: `Black Friday is coming this November — subscribers hear first.`
7. Style: 12px, `#6f6f6f`, centred, regular weight
8. **Do NOT modify** any other element (headline, incentive, CTA, consent, design)
9. Preview desktop — verify teaser appears as a quiet footer line
10. Preview mobile — verify it doesn't crowd the CTA or push content off-screen
11. **Save** (already live — save publishes immediately)

**Estimated time: 5 minutes**

### SS Archived Form `VFTZyT` — NOT Reactivated

Remains in draft. All SS BF teaser messaging goes through `RtNQjD` only.

---

## 4. SC Form `TNqr7f` — Full Redesign

### Current State → Proposed State

| Element | Current | Proposed |
|---------|---------|----------|
| **Name** | SectorCare Signup - $20 Off | SectorCare Signup - Black Friday 2026 |
| **Status** | Draft (never published) | Draft → publish on Oct 27 |
| **Headline** | References "$20 Off" | Join SectorCare |
| **Body** | References MOVE20 discount | Generic welcome + BF teaser |
| **CTA** | Unknown (likely "Get $20 Off") | Sign Up for Early Access |
| **Coupon** | MOVE20 (unverified) | None — removed entirely |
| **List** | Likely `Vetxku` | `Vetxku` (SC - All Subscribers) — verify |

### Final Proposed Copy

**Headline:**
```
Join SectorCare
```

**Body copy:**
```
Get exclusive deals on mobility aids, bathroom safety and care
products delivered to your inbox — plus a special welcome offer
for new subscribers.
```

**BF teaser (below body, visually distinct):**
```
Black Friday is coming this November — subscribers hear about
our offers before anyone else.
```

**CTA button:**
```
Sign Up
```

**Privacy line (below consent checkbox):**
```
We respect your privacy. View our Privacy Policy.
```

### Why This Copy Works

| Requirement | How It's Met |
|-------------|--------------|
| No "$20 Off" claim | Completely removed — replaced with "special welcome offer" |
| No MOVE20 reference | Removed entirely — no coupon in popup |
| No unconfirmed discounts | "Special welcome offer" is generic, fulfilled by Welcome flow |
| BF teaser without hard sell | "Hear about our offers before anyone else" = factual |
| Not promising early access | "Hear about" ≠ "get early access" (accurate per SC's Nov 21 treatment) |
| SC brand tone | Warm, supportive, no hype — matches "Caring. Supportive. Empowering." |

### Design Specifications

#### Desktop (popup overlay)

| Element | Specification |
|---------|---------------|
| **Popup width** | 480px, centred on dark overlay |
| **Background** | `#ffffff` |
| **Padding** | 32px all sides |
| **Headline font** | Georgia, 'Times New Roman', serif |
| **Headline size** | 28px |
| **Headline colour** | `#1a1a1a` |
| **Headline weight** | 700 |
| **Headline alignment** | Centre |
| **Body font** | 'Helvetica Neue', Helvetica, Arial, sans-serif |
| **Body size** | 16px |
| **Body colour** | `#1a1a1a` |
| **Body line height** | 1.5 |
| **BF teaser size** | 14px |
| **BF teaser colour** | `#666666` (SC muted) |
| **BF teaser style** | Regular weight, centred |
| **BF teaser margin** | 12px above, 16px below |
| **Email input** | Full-width, 48px height, `#e6e0d6` 1px border, 4px radius |
| **Input placeholder** | "Enter your email address" |
| **Consent checkbox** | Below input, left-aligned, unchecked by default, required |
| **Consent label** | "I agree to receive marketing emails from SectorCare" |
| **CTA button width** | Full-width within popup |
| **CTA button height** | 48px |
| **CTA button bg** | `#3d7a94` |
| **CTA button text** | `#ffffff`, 16px, uppercase: "SIGN UP" |
| **CTA button radius** | 4px |
| **Privacy link** | Below CTA, 12px, `#3d7a94`, underlined |
| **Close button** | Top-right corner, X icon, 44×44px tap target minimum |

#### Mobile (responsive)

| Element | Specification |
|---------|---------------|
| **Popup width** | Full-width (100%), 16px side padding |
| **Headline size** | 24px |
| **Body size** | 15px |
| **All inputs/buttons** | Full-width, 48px height (44px tap minimum met) |
| **Close button** | 44×44px, top-right, reachable with thumb |
| **Scroll** | If content exceeds viewport, popup scrolls (not the page) |

### List Routing

| Setting | Value | Verified |
|---------|-------|----------|
| Destination list | `Vetxku` ("SC - All Subscribers") | Yes — API confirmed |
| List size | 322 profiles | As of Step 10 |
| Opt-in type | single_opt_in | Matches list config |
| Welcome flow | `RwnbpC` (live, 3 emails) | Triggers on list addition |

### Consent Configuration

| Setting | Value |
|---------|-------|
| Checkbox | Required field, unchecked by default |
| Label | "I agree to receive marketing emails from SectorCare" |
| Privacy link | `https://sectorcare.com.au/privacy-policy/` (HTTP 200 verified) |
| Compliance | Australian Spam Act 2003 compliant (explicit consent) |

### Display Trigger

| Setting | Recommended |
|---------|-------------|
| Trigger type | Time delay |
| Delay | 5 seconds after page load |
| Frequency | Once per visitor per session |
| Pages | All pages |
| Exclude | Existing subscribers (Klaviyo default behaviour) |
| Mobile | Same trigger (5 sec delay, once per session) |

### Coupon Handling

**No coupon code in the popup.** The "special welcome offer" promise is fulfilled by
the Welcome flow (`RwnbpC`). When Bruce confirms the welcome offer terms, update the
flow's email content — not the popup. This separation means the popup copy remains
accurate regardless of whether the offer is $20 off, 10% off, or something else.

### Klaviyo UI Steps (18 steps)

1. Log in to SC Klaviyo (`W2Ua5v`)
2. Go to **Content > Sign-up Forms**
3. Click draft form `TNqr7f` ("SectorCare Signup - $20 Off")
4. **Compare the 3 versions** (25551871, 25552130, 25978713) — select the one with
   the cleanest layout and best mobile preview
5. **Rename the form** → "SectorCare Signup - Black Friday 2026"
6. **Replace the headline** → "Join SectorCare"
7. **Replace the body copy** → paste the body text above
8. **Add the BF teaser** below the body copy as a separate text block
9. **Remove ALL references** to "$20 Off", "MOVE20", or any specific discount
10. **Edit the CTA button:**
    - Text: "SIGN UP"
    - Background: `#3d7a94`
    - Text colour: `#ffffff`
    - Radius: 4px (if configurable)
11. **Verify email input field** exists with placeholder text
12. **Verify or add consent checkbox:**
    - Label: "I agree to receive marketing emails from SectorCare"
    - Required: Yes
    - Default state: Unchecked
13. **Add privacy link** below the CTA: "Privacy Policy" →
    `https://sectorcare.com.au/privacy-policy/`
14. **Verify list routing** → destination must be `Vetxku` ("SC - All Subscribers")
15. **Set display trigger** → 5-second delay, once per visitor per session
16. **Preview desktop** at 480px:
    - Popup centred with dark overlay
    - All text readable, close button accessible
    - CTA button full-width, clearly tappable
17. **Preview mobile:**
    - Popup full-width with side padding
    - Headline, body, teaser all readable
    - Close button reachable with thumb (top-right, 44px)
    - Email input and CTA full-width, 48px height
    - Consent checkbox and label visible without scrolling (if possible)
18. **Save as draft** — do NOT publish until Oct 27 approval

**Estimated time: 15–20 minutes**

---

## 5. Desktop/Mobile QA Checklist

### Pre-Launch QA (all forms, before Oct 27)

#### Desktop Checks

| # | Check | VVNF2R | U3ei4Y | RtNQjD | TNqr7f |
|---|-------|--------|--------|--------|--------|
| D1 | Popup renders centred on overlay | — | — | — | Verify |
| D2 | Headline readable, correct font/size | — | — | — | Verify |
| D3 | Body copy readable, no overflow | — | — | — | Verify |
| D4 | BF teaser visible, visually distinct | Verify | Verify | Verify | Verify |
| D5 | Email input field functional | — | — | — | Verify |
| D6 | CTA button clickable, correct colour | — | — | — | Verify |
| D7 | Consent checkbox present + required | — | — | — | Verify |
| D8 | Privacy link clickable → correct URL | — | — | — | Verify |
| D9 | Close button (X) works | — | — | — | Verify |
| D10 | Existing form elements unchanged | Verify | Verify | Verify | N/A |
| D11 | No "$20 Off" or MOVE20 visible | N/A | N/A | N/A | Verify |
| D12 | Submit → profile added to correct list | — | — | — | Verify |

"—" = existing functionality, verify only if in doubt.

#### Mobile Checks

| # | Check | VVNF2R | U3ei4Y | RtNQjD | TNqr7f |
|---|-------|--------|--------|--------|--------|
| M1 | Popup readable on 375px width | — | — | — | Verify |
| M2 | BF teaser wraps cleanly, no cutoff | Verify | Verify | Verify | Verify |
| M3 | CTA doesn't move off-screen | Verify | Verify | Verify | Verify |
| M4 | Close button reachable with thumb | — | — | — | Verify |
| M5 | Email input 48px height, full-width | — | — | — | Verify |
| M6 | Consent text readable without zoom | — | — | — | Verify |
| M7 | No horizontal scroll | Verify | Verify | Verify | Verify |

### Post-Launch QA (after Oct 27 activation)

| # | Check | Brand | Method |
|---|-------|-------|--------|
| P1 | Form appears on live site | All 4 forms | Visit each site in incognito |
| P2 | Submit test email → appears in correct list | SC only | Submit, check Klaviyo |
| P3 | Welcome flow triggers for SC | SC only | Check flow activity |
| P4 | BF teaser line visible to visitors | RDD + SS | Visit sites, trigger popup |
| P5 | No duplicate popups on SS | SS | Visit safetysector.com.au |
| P6 | Display frequency respected | All | Return visit in same session |

---

## 6. Final Launch Checklist — October 27 AEDT

### Day Before (October 26)

| # | Task | Owner | Time Est. | Dependencies |
|---|------|-------|-----------|--------------|
| 1 | **SC form `TNqr7f`:** Apply all 18 UI steps from Task 4 | Victavios | 20 min | None |
| 2 | **SC form QA:** Desktop preview (480px centred) | Victavios | 5 min | #1 |
| 3 | **SC form QA:** Mobile preview (375px, thumb-reach) | Victavios | 5 min | #1 |
| 4 | **RDD `VVNF2R`:** Add teaser line (6 UI steps) | Victavios | 5 min | None |
| 5 | **RDD `VVNF2R` QA:** Desktop + mobile preview | Victavios | 3 min | #4 |
| 6 | **RDD `U3ei4Y`:** Add teaser line (3 UI steps) | Victavios | 3 min | None |
| 7 | **SS `RtNQjD`:** Add footer teaser (7 UI steps) | Victavios | 5 min | None |
| 8 | **SS `RtNQjD` QA:** Desktop + mobile preview | Victavios | 3 min | #7 |

Items 1–3 (SC) and 4–8 (RDD + SS) are independent and can be done in parallel.

**Total estimated time: ~50 minutes**

### Go-Live Day (October 27 AEDT)

| # | Task | Owner | Time |
|---|------|-------|------|
| 9 | **Publish SC form `TNqr7f`** | Victavios | 1 min |
| 10 | **Verify SC popup** on `sectorcare.com.au` (incognito) | Victavios | 3 min |
| 11 | **Test SC signup** with a test email address | Victavios | 3 min |
| 12 | **Verify SC welcome flow** triggers for test profile | Victavios | 5 min |
| 13 | **Verify RDD popups** on `retaildisplaydirect.com.au` (incognito) | Victavios | 3 min |
| 14 | **Verify SS popup** on `safetysector.com.au` (incognito) | Victavios | 3 min |
| 15 | **Verify no duplicate SS popups** (only `RtNQjD`, not `VFTZyT`) | Victavios | 2 min |
| 16 | **Stack popup** — separate manual check in Shopify | Victavios | 5 min |

**Total go-live verification: ~25 minutes**

---

## 7. Summary: What Requires Klaviyo UI Actions

| Form | Account | Action Type | When |
|------|---------|-------------|------|
| `VVNF2R` | RDD (`XAUdQX`) | **Edit live form** — add teaser text block | Oct 26 (prep) |
| `U3ei4Y` | RDD (`XAUdQX`) | **Edit live form** — add teaser subtitle | Oct 26 (prep) |
| `RtNQjD` | SS (`T7SuPP`) | **Edit live form** — add footer teaser block | Oct 26 (prep) |
| `TNqr7f` | SC (`W2Ua5v`) | **Redesign + publish draft** — full rebuild | Oct 26 (prep) → Oct 27 (publish) |

**Important:** Edits to live RDD/SS forms (`VVNF2R`, `U3ei4Y`, `RtNQjD`) take effect
immediately on save. The SC form (`TNqr7f`) is currently in draft and requires an
explicit publish action on October 27.

---

## 8. Teaser Copy — Quick Reference Card

| Brand | Form | Teaser Copy | Placement |
|-------|------|-------------|-----------|
| RDD | `VVNF2R` | Our biggest sale of the year is coming this November. Subscribers get advance notice before anyone else. | Below body, above CTA |
| RDD | `U3ei4Y` | Black Friday is coming — be first to know. | Subtitle/description |
| SS | `RtNQjD` | Black Friday is coming this November — subscribers hear first. | Footer, below CTA |
| SC | `TNqr7f` | Black Friday is coming this November — subscribers hear about our offers before anyone else. | Below body, above CTA |

**All copy verified against the BF calendar audience structure:**
- Past customers → "early access" (code valid immediately on Nov 21)
- Subscribers → "advance notice" / "hear first" (preview on Nov 21, code valid from Nov 23)
- Form teasers promise "advance notice" / "hear first" — accurate for the general
  subscriber experience. The "early access" language is reserved for the Nov 21
  past-customer email only.

---

## What Was NOT Changed

- No live forms modified or published
- No campaigns created, scheduled, or sent
- No Lark calendars updated
- No weekly campaigns or flows changed
- No coupons created or activated
- No BF HTML templates modified
- No credentials exposed or changed
- No suppression segments modified

---

_Phase 2B Step 14 completed 2026-10-15. Final implementation package prepared with
exact copy, design specs, 18-step SC form walkthrough, QA checklists, and an
October 26–27 launch timeline. All teaser copy correctly distinguishes subscriber
"advance notice" from past-customer "early access." Four Klaviyo UI actions identified
across three accounts. Stopped — awaiting approval before implementation._
