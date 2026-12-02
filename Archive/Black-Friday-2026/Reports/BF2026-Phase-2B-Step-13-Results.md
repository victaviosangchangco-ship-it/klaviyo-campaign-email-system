# BF2026 Phase 2B — Step 13: Implementation Package

**Date:** 2026-10-15
**Executed by:** Claude (automated, read-only)
**Scope:** SC form revision, RDD/SS teaser copy, October 27 warm-up preparation, readiness handoff

---

## Task 1 — API Configuration

### Status: OLD KEYS REMAIN (unchanged since Step 8)

| File | Current Key Ends | Required Key Ends | Status |
|------|-----------------|-------------------|--------|
| `Brands/SS/.env` line 5 | `...50c0` | `...cd8f` | **BLOCKED** |
| `Brands/SC/.env` line 5 | `...1df3` | `...92b6` | **BLOCKED** |

**Manual action required (identical to Steps 8–12):**

```
Brands\SS\.env line 5:
SS_KLAVIYO_API_KEY: <new SS key ending ...cd8f>

Brands\SC\.env line 5:
SC_KLAVIYO_API_KEY: <new SC key ending ...92b6>
```

After replacing, verify with: `npm test`

The three suppression segments (RDD `XYFRUs`, SS `RJ9SqN`, SC `Vy5qj7`) were created
with the new keys via environment variables and remain fully functional. This blocker
does not affect independent tasks below.

---

## Task 2 — SectorCare Sign-up Form `TNqr7f` — Final Proposed Revision

### Current State

- **Form ID:** `TNqr7f`
- **Name:** "SectorCare Signup - $20 Off"
- **Status:** Draft (never published, untouched since 2026-04-19)
- **Versions:** 3 popup drafts (25551871, 25552130, 25978713)
- **Issue:** Advertises "$20 Off" with MOVE20 — conflicts with Bruce's pending revised
  offer and is unverified in BigCommerce

### Final Proposed Copy

#### Popup Headline
```
Join SectorCare
```

#### Body Copy
```
Get early access to exclusive deals on mobility aids, bathroom safety
and care products — plus a special welcome offer for new subscribers.
```

#### Black Friday Teaser Line (below body copy)
```
Black Friday is coming — sign up now for first access to our biggest
savings event of the year.
```

#### CTA Button Text
```
Sign Up for Early Access
```

#### Privacy / Consent Line
```
We respect your privacy. View our Privacy Policy.
```
(Link "Privacy Policy" to `https://sectorcare.com.au/privacy-policy/`)

### Design Specifications

| Element | Desktop | Mobile |
|---------|---------|--------|
| **Popup width** | 480px, centred overlay | Full-width, edge-to-edge |
| **Background** | `#ffffff` (white) | Same |
| **Heading font** | Georgia, 'Times New Roman', serif | Same |
| **Heading size** | 28px | 24px |
| **Heading colour** | `#1a1a1a` | Same |
| **Heading weight** | 700 (bold) | Same |
| **Body font** | 'Helvetica Neue', Helvetica, Arial, sans-serif | Same |
| **Body size** | 16px | 15px |
| **Body colour** | `#1a1a1a` | Same |
| **BF teaser** | Same font as body, italic or slightly smaller (14px) | Same |
| **Email input field** | Full-width within popup, 48px height, 1px `#e6e0d6` border | Same |
| **CTA button bg** | `#3d7a94` (SC teal) | Full-width |
| **CTA button text** | `#ffffff`, 16px, uppercase | Same |
| **CTA button height** | 48px minimum (44px tap target met) | Same |
| **CTA button radius** | 4px | Same |
| **Consent checkbox** | Required, not pre-checked, left-aligned below input | Same |
| **Privacy link** | Below checkbox, `#3d7a94` underline | Same |
| **Close button** | Top-right X, 44x44px minimum tap target | Same |
| **Overlay** | Semi-transparent dark backdrop | Same |

### List Routing Configuration

| Setting | Value |
|---------|-------|
| Destination list | `Vetxku` ("SC - All Subscribers") |
| Opt-in type | single_opt_in (matches existing list config) |
| Welcome flow | `RwnbpC` triggers automatically on list addition |
| Consent | Explicit email marketing checkbox, required, unchecked by default |

### Coupon Handling

**Do NOT include any coupon code in the popup.** The "$20 Off" / MOVE20 reference must
be completely removed. Bruce's revised offer is pending. The "welcome offer" promise in
the body copy is fulfilled by the Welcome flow email (`RwnbpC`), not the popup itself.
When Bruce confirms the offer, update the Welcome flow's email content — not the popup.

### Display Trigger Settings

| Setting | Recommended Value |
|---------|-------------------|
| Trigger | 5-second delay after page load |
| Frequency | Once per visitor per session |
| Show on | All pages (or product pages only) |
| Exclude | Existing subscribers (Klaviyo default) |

### Klaviyo UI Steps

1. Log in to SC Klaviyo account (`W2Ua5v`)
2. Navigate to **Content > Sign-up Forms**
3. Open draft form `TNqr7f` ("SectorCare Signup - $20 Off")
4. Select the best of the 3 versions visually (25551871, 25552130, or 25978713)
5. **Rename the form** to "SectorCare Signup - Black Friday 2026"
6. **Edit headline:** Remove "$20 Off" → type "Join SectorCare"
7. **Edit body copy:** Replace with the body text above (remove all MOVE20 references)
8. **Add BF teaser:** Insert the teaser line below the body copy
9. **Edit CTA button:** Change text to "Sign Up for Early Access"
10. **Verify colours:** Button `#3d7a94`, text `#ffffff`, heading `#1a1a1a`
11. **Verify email input:** Single field, placeholder "Enter your email"
12. **Verify consent checkbox:** Present, required, NOT pre-checked
13. **Add privacy link:** Text "Privacy Policy" → link to
    `https://sectorcare.com.au/privacy-policy/`
14. **Verify list routing:** Confirm destination is `Vetxku` ("SC - All Subscribers")
15. **Set display trigger:** 5-second delay, once per visitor per session
16. **Preview desktop:** Popup centred at 480px, readable, close button accessible
17. **Preview mobile:** Full-width, all text readable, close button reachable with thumb
18. **Save but do NOT publish** until Bruce approves the offer direction

**Target publish date: October 27 (pending Bruce approval)**

---

## Task 3 — RDD and Safety Sector BF Teaser Copy

### RDD Form `VVNF2R` — "G | Sign-up Form" (live)

**Proposed teaser line (add below existing form body copy):**

```
Black Friday is coming — subscribers get a members-only code on 21 November.
```

**Placement:** Below the existing email signup body copy, above the CTA button.
Styled as secondary text: 14px, `#6f6f6f` (RDD muted text), italic or regular weight.

**Klaviyo UI steps:**
1. Log in to RDD Klaviyo account (`XAUdQX`)
2. Navigate to **Content > Sign-up Forms**
3. Open live form `VVNF2R` ("G | Sign-up Form")
4. Add the teaser line below the existing body copy
5. Style: 14px, `#6f6f6f`, secondary emphasis
6. Save (form is already live — changes take effect immediately)

### RDD Form `U3ei4Y` — "Simple email signup" (live)

**Proposed teaser line:**

```
Sign up for exclusive Black Friday early access.
```

**Placement:** This is a simpler/embedded form with less visual real estate.
Use a shorter one-liner that fits the minimal layout.

**Klaviyo UI steps:**
1. Open live form `U3ei4Y` ("Simple email signup") in Klaviyo
2. Add or replace the subtitle/description with the teaser line above
3. Save

### SS Form `RtNQjD` — "G | Sign up Form" (live)

**Proposed teaser line (footer placement per BF calendar):**

```
Black Friday is almost here — subscribers get exclusive early access
starting 21 November.
```

**Placement:** Footer area of the popup, below the CTA button. Per the BF Email
Calendar, SS warm-up uses "footer teaser only" — the BF mention should not dominate
the popup.

**Style:** 12px, `#6f6f6f` (SS muted text), regular weight, centred.

**Klaviyo UI steps:**
1. Log in to SS Klaviyo account (`T7SuPP`)
2. Navigate to **Content > Sign-up Forms**
3. Open live form `RtNQjD` ("G | Sign up Form")
4. Add a text block below the CTA button
5. Enter the teaser line
6. Style: 12px, centred, muted grey
7. Save

### Archived SS Form `VFTZyT` — Do NOT Reactivate

Per Step 12 recommendation and this step's instructions: the archived BF 2025 form
`VFTZyT` stays in draft. All SS BF teaser messaging goes through the existing live
form `RtNQjD`.

---

## Task 4 — October 27 Warm-up Emails

### Calendar Context

| Date | Milestone |
|------|-----------|
| **Oct 20** | SKU list v1 expected from Bruce |
| **Oct 24** | Selection and scheduling preparation deadline |
| **Oct 27** | First warm-up campaign send |
| **Oct 27 – Nov 8** | Weekly cadence with BF teasers |
| **Nov 9 – Nov 20** | Category features + early access mentions |

### October 27 Campaign Structure

The October 27 send is a **normal weekly campaign** with one BF teaser line appended.
It uses existing weekly templates, existing campaign workflow, and the normal product
selection process. No new BF-specific templates are needed for warm-up.

### Brand-Specific Warm-up Copy

#### RDD — October 27 Weekly + BF Teaser

**Subject line option A:**
```
This Week's Top Retail Display Picks
```

**Subject line option B (with BF hint):**
```
New This Week + Something Big Is Coming
```

**BF teaser line (placed after the product grid, before footer):**
```
Black Friday is coming. Subscribers will receive an exclusive early-access
code on 21 November — stay tuned.
```

**Placement:** A single-row text section between the product grid and the footer.
Background: `#f2f1ee` (RDD section bg). Text: 16px, `#2a2e34`, centred. No CTA
button — this is informational only.

**Design notes:**
- Do NOT add BF branding, banners, or countdown timers
- Do NOT mention discount percentages or amounts
- The teaser is one short paragraph, visually distinct from product content
- Keep the overall campaign looking like a normal weekly send

#### SS — October 27 Weekly + Footer Teaser

**Subject line:**
```
This Week's Safety Essentials
```

**BF teaser line (footer only, per BF calendar):**
```
Black Friday is coming — subscribers get exclusive early access starting
21 November.
```

**Placement:** Single line in the footer area, above the Unsubscribe/Privacy links.
Text: 14px, `#6f6f6f` (muted), centred. Background: `#f7f7f7` (SS footer bg).

**Design notes:**
- SS warm-up is "footer teaser only" — no mid-email BF section
- Professional, understated tone (no exclamation marks, no hype)
- The footer teaser should feel incidental, not promotional

#### SC — October 27 Weekly (No BF Mention)

**Subject line:**
```
Care Solutions for Everyday Living
```

**BF element:** None. Per the BF Email Calendar, SC October 27 sends focus on
"product education, no BF mention."

**Content approach:**
- Standard weekly product education email
- Emphasise independence, comfort, and dignity (SC brand theme)
- Feature mobility aids, bathroom safety, or daily-living products
- Warm, supportive tone — no promotional urgency

### What Can Be Prepared Now vs. What Is Blocked

| Item | Status | Blocker |
|------|--------|---------|
| BF teaser copy (RDD/SS) | **READY** | None — approved for implementation |
| SC weekly copy direction | **READY** | None — no BF element needed |
| Product selection | **BLOCKED** | SKU list v1 (due Oct 20) |
| Hero image selection | **BLOCKED** | Depends on product selection |
| Subject line A/B testing | **READY** | None |
| Campaign HTML build | **BLOCKED** | Products needed first |
| Klaviyo draft creation | **BLOCKED** | Campaign HTML + .env keys |

### Template Integration Point

The BF teaser for RDD and SS is a **single text section** added to the existing weekly
template. It does not require structural HTML changes (CLAUDE.md §7 — structure lock).

**RDD teaser section (insert before footer):**
```html
<!-- BF Teaser — remove after Nov 8 -->
<tr>
  <td style="background-color:#f2f1ee; padding:24px 40px; text-align:center;">
    <p style="margin:0; font-family:Arial,Helvetica,sans-serif; font-size:16px;
       color:#2a2e34; line-height:1.5;">
      Black Friday is coming. Subscribers will receive an exclusive early-access
      code on 21 November &mdash; stay tuned.
    </p>
  </td>
</tr>
```

**SS teaser line (insert in footer, above unsubscribe):**
```html
<!-- BF Footer Teaser — remove after Nov 8 -->
<tr>
  <td style="padding:12px 20px 0; text-align:center;">
    <p style="margin:0; font-family:Arial,Helvetica,sans-serif; font-size:14px;
       color:#6f6f6f; line-height:1.4;">
      Black Friday is coming &mdash; subscribers get exclusive early access
      starting 21 November.
    </p>
  </td>
</tr>
```

These snippets are additive content rows that slot into the existing table structure
without modifying the locked architecture.

---

## Task 5 — Readiness Handoff

### 1. Final Proposed SC Signup Form Copy

| Element | Copy |
|---------|------|
| **Headline** | Join SectorCare |
| **Body** | Get early access to exclusive deals on mobility aids, bathroom safety and care products — plus a special welcome offer for new subscribers. |
| **BF teaser** | Black Friday is coming — sign up now for first access to our biggest savings event of the year. |
| **CTA button** | Sign Up for Early Access |
| **Privacy** | We respect your privacy. View our Privacy Policy. |
| **List** | `Vetxku` (SC - All Subscribers) |

### 2. RDD/SS Signup Teaser Copy

| Form | Brand | Teaser Copy |
|------|-------|-------------|
| `VVNF2R` | RDD | Black Friday is coming — subscribers get a members-only code on 21 November. |
| `U3ei4Y` | RDD | Sign up for exclusive Black Friday early access. |
| `RtNQjD` | SS | Black Friday is almost here — subscribers get exclusive early access starting 21 November. |

### 3. October 27 Warm-up Email Teaser Copy

| Brand | Placement | Copy |
|-------|-----------|------|
| RDD | Section before footer | Black Friday is coming. Subscribers will receive an exclusive early-access code on 21 November — stay tuned. |
| SS | Footer line only | Black Friday is coming — subscribers get exclusive early access starting 21 November. |
| SC | None | No BF mention (product education only) |

### 4. Manual Klaviyo UI Instructions

**SC Form `TNqr7f` (17 steps):** See Task 2 above — full step-by-step with visual
specifications. Estimated time: 15–20 minutes.

**RDD Form `VVNF2R` (6 steps):** See Task 3 — add one teaser line. Estimated time:
5 minutes.

**RDD Form `U3ei4Y` (3 steps):** See Task 3 — add short teaser. Estimated time:
3 minutes.

**SS Form `RtNQjD` (7 steps):** See Task 3 — add footer teaser. Estimated time:
5 minutes.

### 5. What Is Ready for Approval

| Deliverable | Status | Notes |
|-------------|--------|-------|
| SC form copy (headline, body, teaser, CTA) | **READY** | No unconfirmed discounts |
| SC form design specs (colours, fonts, layout) | **READY** | Based on approved SC tokens |
| SC form list routing (`Vetxku`) | **READY** | Verified |
| RDD form teaser copy (`VVNF2R`, `U3ei4Y`) | **READY** | No discount numbers |
| SS form teaser copy (`RtNQjD`) | **READY** | Footer-only, professional tone |
| Oct 27 RDD email teaser section | **READY** | HTML snippet provided |
| Oct 27 SS email footer teaser | **READY** | HTML snippet provided |
| Oct 27 SC weekly direction (no BF) | **READY** | Product education only |
| Suppression segments (all 3 brands) | **COMPLETE** | RDD `XYFRUs`, SS `RJ9SqN`, SC `Vy5qj7` |
| BF v2 design concepts (all 3 brands) | **COMPLETE** | In `Brands/*/Campaigns/Black-Friday-2026/Draft/` |

### 6. What Is Blocked by Bruce

| Item | Blocker | Impact |
|------|---------|--------|
| **SKU list v1** | Bruce (expected Oct 20) | Blocks product selection for all warm-up and BF campaigns |
| **Revised playbook / discount numbers** | Bruce (under review) | Blocks coupon code creation, promo copy, BF email product grids |
| **SC product direction** | Bruce (evolving) | Blocks SC BF product selection beyond "new products first" |
| **SC form coupon decision** | Bruce | Blocks whether Welcome flow delivers a coupon (and which one) |
| **BF coupon codes** | Bruce + BigCommerce creation | All 6 codes (RDDEARLY26, SSEARLY26, SCEARLY26, RDDBF26, SSBF26, SCBF26) are PROPOSED only |

### 7. Remaining Deadlines and Owners

| Deadline | Item | Owner | Status |
|----------|------|-------|--------|
| **Oct 20** | SKU list v1 | Bruce | Pending |
| **Oct 20** | Revised playbook (discount numbers) | Bruce | Pending |
| **Oct 24** | Product selection + scheduling prep | Victavios + Bruce | Blocked on SKU list |
| **Oct 24** | `.env` key replacement (SS + SC) | Victavios (manual) | Blocked on user action |
| **Oct 27** | SC form `TNqr7f` published | Victavios (Klaviyo UI) | Ready for approval |
| **Oct 27** | RDD form `VVNF2R` teaser added | Victavios (Klaviyo UI) | Ready for approval |
| **Oct 27** | SS form `RtNQjD` teaser added | Victavios (Klaviyo UI) | Ready for approval |
| **Oct 27** | RDD weekly + BF teaser sent | Automated pipeline | Blocked on products |
| **Oct 27** | SS weekly + footer teaser sent | Automated pipeline | Blocked on products |
| **Oct 27** | SC weekly (no BF) sent | Automated pipeline | Blocked on products |
| **Oct 27** | Stack popup with BF teaser | Victavios (Shopify) | Unknown — manual audit |
| **Nov 9** | Phase 2 warm-up escalation (early access) | Victavios | Pending |
| **Nov 21** | BF Send 1 (Early Access) | Victavios | Blocked on all above |

---

## What Was NOT Changed

- No forms published, activated, or modified
- No campaigns created, scheduled, or sent
- No live flows modified
- No coupon codes created
- No Lark calendars updated
- No BF HTML templates modified (v2 designs preserved)
- No credentials exposed or changed
- No suppression segments modified
- No products selected or SKU eligibility assumed

---

_Phase 2B Step 13 completed 2026-10-15. Implementation package prepared with final
copy for SC form revision, RDD/SS teaser additions, and October 27 warm-up emails.
All copy avoids unconfirmed discounts per Bruce's review status. Four form updates
are ready for approval (SC publish + 3 teaser additions). Campaign HTML builds are
blocked on SKU list v1 (due Oct 20). Stopped after reporting — awaiting approval._
