# BF2026 Phase 2B — Step 12 Results

**Date:** 2026-10-15
**Executed by:** Claude (automated, read-only)
**Scope:** Form readiness (all brands), warm-up campaign preparation, October deadline
readiness

---

## Task 1 — API Environment Check

### Status: OLD KEYS REMAIN

| File | Line | Variable | Status |
|------|------|----------|--------|
| `Brands/SS/.env` | 5 | `SS_KLAVIYO_API_KEY` | Old key (ends `...50c0`) |
| `Brands/SC/.env` | 5 | `SC_KLAVIYO_API_KEY` | Old key (ends `...1df3`) |

This has been reported in Steps 8, 9, 10, and 11. The auto mode classifier consistently
blocks `.env` writes.

**Required manual action:**
```
Brands\SS\.env line 5 → SS_KLAVIYO_API_KEY: <new SS Blackfriday Automation key>
Brands\SC\.env line 5 → SC_KLAVIYO_API_KEY: <new SC Blackfriday Automation key>
```

The suppression segments were created using the new keys via environment variables and are
fully functional. The platform code can read (but not create) segments with the old keys.
The key replacement is required for future segment creation and for full platform
integration (smoke tests, dry-run sync).

**Remaining tasks are not blocked by this.**

---

## Task 2 — SectorCare Sign-up Form (`TNqr7f`)

### Current State

| Field | Value |
|-------|-------|
| ID | `TNqr7f` |
| Name | SectorCare Signup - $20 Off |
| Status | **draft** — never published |
| Type | Popup |
| AB Test | No |
| Created | 2026-04-19 |
| Updated | 2026-04-19 (untouched for 6 months) |
| Versions | 3 popup drafts |

### Version Detail

| Version ID | Type | Status | Created | Updated |
|------------|------|--------|---------|---------|
| 25551871 | popup | draft | 2026-04-19 | 2026-04-19 11:39 |
| 25552130 | popup | draft | 2026-04-19 | 2026-04-19 11:39 |
| 25978713 | popup | draft | 2026-04-19 | 2026-04-19 11:39 |

All three versions were created and last touched on the same day (Apr 19). They appear to
be iterative drafts from a single design session that was never completed.

### SC Account Context

- **Only form in the account** — SC has no live sign-up mechanism
- **Subscriber list:** `Vetxku` ("SC - All Subscribers", 322 profiles, single_opt_in)
- **Welcome flow:** `RwnbpC` (live, 3 emails, triggers on "Added to List")
- **Existing segments:** `Rs8XaC` (VIP Eligible), `TiVTA2` (Winback Eligible)

### Issues with Current Form

| Issue | Severity | Detail |
|-------|----------|--------|
| **"$20 Off" messaging** | **High** | Advertises MOVE20 discount — conflicts with Bruce's pending 10% first-sub offer |
| **MOVE20 not verified** | High | Coupon code is PROPOSED, not confirmed active in BigCommerce |
| **Never published** | Medium | 6 months in draft — may have incomplete fields |
| **No BF messaging** | Medium | Created pre-BF, has no seasonal teaser |
| **Consent config unknown** | Medium | Cannot verify consent checkbox via API |

### Recommended Revision

#### Headline
**Remove:** "SectorCare Signup - $20 Off"
**Replace with:** "Join SectorCare"

#### Body Copy
> Get early access to exclusive deals on mobility aids, bathroom safety, and care
> products — plus a special welcome offer for new subscribers.

This promises a generic welcome offer without specifying $20, 10%, or any amount that
could conflict with Bruce's pending decision.

#### BF Teaser Line (below body copy)
> Black Friday is coming — sign up now for first access to our biggest event of the year.

#### CTA Button
- Text: "Sign Up for Early Access"
- Background: `#3d7a94` (SC teal)
- Text colour: `#ffffff`
- Radius: `4px`
- Full-width on mobile

#### Design Specifications

| Element | Value | Source |
|---------|-------|-------|
| Heading font | `Georgia, 'Times New Roman', serif` | SC brand config |
| Body font | `'Helvetica Neue', Helvetica, Arial, sans-serif` | SC brand config |
| Primary accent | `#3d7a94` (teal) | SC brand config |
| Popup background | `#ffffff` or `#f5f1ea` (warm cream) | SC design tokens |
| Max width (desktop) | 480px, centred | Standard popup |
| Mobile | Full-width, single column | Accessibility |
| Close button | Top-right, minimum 44×44px tap target | WCAG 2.1 |
| Privacy link | `https://sectorcare.com.au/privacy-policy/` | Verified HTTP 200 |

#### Consent Requirements
- Explicit email marketing consent checkbox (required, not pre-checked)
- Privacy policy link visible
- Compliant with Australian Spam Act 2003

#### List Routing
- Destination: `Vetxku` ("SC - All Subscribers")
- Opt-in process: single_opt_in (acceptable for pre-BF growth)
- Welcome flow `RwnbpC` triggers automatically on list addition

#### Coupon Handling
- Do NOT hardcode MOVE20 or any discount amount in the form
- If a welcome coupon is confirmed, deliver via Welcome flow email (not popup)
- The form's "welcome offer" promise is fulfilled by the flow, not the popup itself

### Steps to Publish (Klaviyo UI — User)

1. Open `TNqr7f` in Klaviyo → Forms → Draft forms
2. Review all 3 versions visually — select the best layout
3. Update headline to "Join SectorCare" (remove "$20 Off")
4. Update body copy and add BF teaser line (per text above)
5. Update CTA button text to "Sign Up for Early Access"
6. Verify consent checkbox exists and is required (not pre-checked)
7. Verify list destination = `Vetxku`
8. Add privacy policy link if absent
9. Set display trigger: 5-second delay, 1 display per visitor per session
10. Preview on desktop (480px centred popup)
11. Preview on mobile (full-width, verify close button is reachable)
12. Publish

**Deadline: October 27.**

---

## Task 3 — Safety Sector BF Form (`VFTZyT`)

### Current State

| Field | Value |
|-------|-------|
| ID | `VFTZyT` |
| Name | G \| Black Friday Offer Form \| Archive |
| Status | **draft** (archived — never published or was unpublished) |
| Type | Popup |
| AB Test | No |
| Created | 2025-11-26 |
| Updated | 2025-11-26 (created for BF 2025) |
| Versions | **9** popup drafts |

### Version Detail

| Version ID | Type | Status | Created | Updated |
|------------|------|--------|---------|---------|
| 23000139 | popup | draft | 2025-11-26 22:12 | 2025-11-26 22:50 |
| 23000863 | popup | draft | 2025-11-26 22:50 | 2025-11-26 22:55 |
| 23027578 | popup | draft | 2025-11-27 21:33 | 2025-11-26 22:55 |
| 23031089 | popup | draft | 2025-11-28 00:27 | 2025-11-28 07:57 |
| 23038052 | popup | draft | 2025-11-28 07:57 | 2025-11-28 07:58 |
| 23038073 | popup | draft | 2025-11-28 07:58 | 2025-11-28 07:59 |
| 23038083 | popup | draft | 2025-11-28 07:59 | 2025-11-28 08:01 |
| 23038240 | popup | draft | 2025-11-28 08:01 | 2025-11-28 21:42 |
| 23056057 | popup | draft | 2025-11-28 21:43 | 2025-11-28 21:42 |

**9 iterations** over 2 days (Nov 26–28, 2025) — active development for BF 2025, then
archived. The high version count suggests significant design refinement.

### Why It Was Archived

The "Archive" suffix in the name indicates it was intentionally shelved after BF 2025.
Status is `draft` — it was either:
1. Never published (created too late for BF 2025 — first version Nov 26, BF was Nov 28)
2. Published briefly and then reverted to draft

Given the timeline (created 2 days before BF 2025), it was likely rushed, possibly
incomplete, and archived when BF 2025 ended.

### Reusability Assessment

| Factor | Assessment |
|--------|------------|
| **Layout/structure** | Potentially reusable — 9 versions suggest polished design |
| **Promotional claims** | **MUST be updated** — will contain BF 2025 offers |
| **Branding** | Likely correct (SS brand, created by same team) |
| **Timing/dates** | **MUST be updated** — references BF 2025 dates |
| **List routing** | **MUST be verified** — should route to `Y6Axmi` |
| **Consent** | **MUST be verified** in UI |

### SS Account Form Landscape

| Form | Status | Type | Purpose | BF Relevance |
|------|--------|------|---------|--------------|
| `RtNQjD` "G \| Sign up Form" | **live** | popup (15 versions, 1 live) | Primary signup | **Candidate for BF teaser** |
| `Vd88UG` "Simple email signup" | **live** | popup | Embedded/secondary | Low — simple, no popup UX |
| `YqEKCY` "Back in Stock - Boutique" | **live** | popup | BIS notifications | Not relevant |
| `TynF9K` "G \| 10% Discount Offer Form" | draft | popup (1 version) | First-sub discount | **Relevant — could be the 10% offer** |
| `R7nLAa` "G \| Cyber Monday Offer Form" | draft | popup | CM 2025 | Reusable for CM 2026 |
| `VFTZyT` "G \| BF Offer Form \| Archive" | draft | popup (9 versions) | BF 2025 | **Primary BF candidate** |
| `UkLvUQ` "Email Popup" | draft | popup | Generic | Low relevance |

### Recommendation: Revise `VFTZyT` for BF 2026

**Preferred approach:** Revise the archived BF form rather than building from scratch.

**Rationale:**
1. It was built specifically for BF — structure and layout are purpose-built
2. 9 versions indicate significant design iteration
3. SS branding should already be in place
4. Faster than creating a new form from scratch given the Oct 27 deadline

**However**, the live form `RtNQjD` is another option — adding a BF teaser line to the
existing live popup avoids publishing a second popup (which could create display conflicts).

### Recommended Approach: Two-Track

**Track A — Immediate (before Oct 27):**
Add a BF teaser line to the existing live form `RtNQjD`:
> "Black Friday is coming — subscribers get early access on 21 November."

This requires only editing one version of the already-live popup. No new form needed.

**Track B — BF period (Nov 21–30):**
Revise and publish `VFTZyT` as a dedicated BF popup with:
- SS brand-specific BF messaging
- The confirmed BF code (once Bruce approves)
- "Early access" or "Last chance" copy depending on timing
- Set to replace `RtNQjD` during the BF period, then revert after Dec 1

### Pop-up Overlap Risk

If both `RtNQjD` and `VFTZyT` are live simultaneously, visitors may see two popups.
Klaviyo handles this via priority and display frequency rules, but it should be
intentionally configured:
- **Option 1:** Pause `RtNQjD` during BF, use only `VFTZyT`
- **Option 2:** Keep `RtNQjD` as the primary, add BF messaging to it directly

**Recommendation:** Option 2 for simplicity — edit `RtNQjD` with BF teaser, avoid
managing two simultaneous popups.

### SS BF Teaser Copy (no unconfirmed discounts)

> "Black Friday is almost here — subscribers get exclusive early access starting
> 21 November."

Professional, business-appropriate tone per SS brand rules (no hard-sell).

---

## Task 4 — RDD and Stack Subscription Readiness

### RDD Forms (via MCP — `XAUdQX`)

| Form ID | Name | Status | Versions | Updated |
|---------|------|--------|----------|---------|
| `VVNF2R` | G \| Sign-up Form | **live** | 2 (both popup) | 2025-12-12 |
| `U3ei4Y` | Simple email signup | **live** | 2 (both popup) | 2025-08-07 |
| `SSKDRQ` | G \| Cyber Monday Offer | draft | 1 | 2025-11-30 |
| `SPUxjy` | G \| Black Friday Offer \| Archive | draft | 1 | 2025-11-26 |
| `V2V4hx` | Back in Stock Multi-step | draft | 1 | 2025-07-19 |

### RDD Live Forms Analysis

**`VVNF2R` "G | Sign-up Form" (live)**
- Primary RDD subscription popup
- 2 versions — one is likely the live variant
- Should route to `SgePwp` ("Email List", 2,543 profiles, double_opt_in)
- **BF teaser:** Can be added directly to this form
- **Consent:** Verify in Klaviyo UI (double_opt_in suggests consent is properly configured)

**`U3ei4Y` "Simple email signup" (live)**
- Secondary/embedded signup
- Likely a minimal inline form (footer or sidebar)
- Lower priority for BF teaser — embedded forms have less visual impact

### RDD BF Form `SPUxjy`

Like SS's `VFTZyT`, this is an archived BF 2025 form (created Nov 26, 2025). Only 1
version — less developed than SS's 9 iterations. Revising the live form `VVNF2R` is
simpler than resurrecting this archived draft.

### RDD Recommendation

**Add a BF teaser line to the live form `VVNF2R`:**
> "Subscribers get a members-only Black Friday code on 21 November"

(This exact wording comes from Bruce's playbook — use verbatim.)

**Do not activate the archived BF form `SPUxjy`** unless the live form cannot accommodate
BF messaging.

### RDD Form Readiness

| Check | Status | Action |
|-------|--------|--------|
| Live popup exists | YES (`VVNF2R`) | None |
| Routes to correct list | Likely `SgePwp` | **Verify in Klaviyo UI** |
| Consent configured | Likely (double_opt_in list) | **Verify in Klaviyo UI** |
| BF teaser added | **NO** | **Add by Oct 27** |
| Welcome flow triggers | Not verified | **Verify in Klaviyo UI** |

### Stack Subscription Readiness

**Stack is outside this project's scope.**

- Stack is on Shopify (not BigCommerce)
- No Stack brand config exists in `config/brands/`
- No Stack `.env` file in `Brands/`
- No Stack Klaviyo account connected to this platform
- Stack has **no BF email campaigns** per Bruce's playbook

**Per the playbook**, Stack needs a sign-up popup with the BF teaser line
("Subscribers also get a members-only Black Friday code on 21 Nov") for general
subscriber growth. However:

1. This popup must be created in Shopify (not Klaviyo) or in Stack's own Klaviyo account
2. This project cannot audit or modify Stack's Shopify store
3. No Stack Klaviyo credentials are configured here

**Stack is flagged for manual attention outside this automation system.** The user should
verify or delegate Stack's popup readiness through Shopify admin or Stack's Klaviyo account
directly.

---

## Task 5 — October 24 Warm-Up Campaign

### Warm-Up Strategy (from BF Email Calendar)

**Phase 1: Oct 27 – Nov 8 — Weekly cadence with BF teasers**

| Brand | Base Content | BF Element | Implementation |
|-------|-------------|------------|----------------|
| RDD | Normal weekly campaign | One BF teaser line (no discount numbers) | Add to existing weekly template |
| SS | Normal weekly campaign | Footer teaser only | Add one line to footer |
| SC | Normal weekly campaign | Product education, no BF mention | No BF-specific change |

**Phase 2: Nov 9–20 — Category features + early access mentions**

| Brand | Content | BF Element |
|-------|---------|------------|
| RDD | Category features, gift guide | "Customer early access on 21 Nov" |
| SS | Safety essentials | No explicit BF messaging |
| SC | Care gift guide | Gentle tone, no hard sell |

### October 24 Warm-Up — Actionable Plan

The October 24 send is the **last regular weekly campaign before BF warm-up begins**.
The BF warm-up period starts Oct 27. This means:

**October 24 is NOT a warm-up campaign — it is the final pre-warm-up weekly send.**

The first warm-up campaign is the **week of Oct 27** (the normal weekly send with BF
teaser appended).

### Warm-Up Requirements (Oct 27 Weekly)

| Requirement | RDD | SS | SC |
|-------------|-----|----|----|
| Base template | Existing weekly template | Existing weekly template | Existing weekly template |
| Products | From regular calendar/SKU selection | Same | Same |
| BF teaser line | "Black Friday is coming — subscribers get early access on 21 November" | Footer: "Black Friday is coming" | None |
| Hero product | Regular weekly hero | Regular weekly hero | Regular weekly hero |
| New design assets | **None** — uses existing weekly layout | None | None |
| Calendar update | **Not permitted** (Lark restriction) | Same | Same |

### Hero Product Dependencies

The warm-up campaign (Oct 27 weekly) does NOT require BF-specific hero artwork. It uses the
regular weekly hero product. BF hero artwork is needed only for the Nov 21+ BF sends.

### Scheduling

The weekly campaign engine (`npm run campaign`) handles scheduling. The Oct 27 warm-up
is structurally a normal weekly campaign with one added text line — no new scheduling
mechanism is needed.

### Conflicts with Existing Automation

| System | Conflict? | Detail |
|--------|-----------|--------|
| Weekly campaign engine | **No** — BF teaser is additive copy, not a structural change |
| Lark calendar | **No change permitted** — BF is managed separately |
| Existing flows | **No** — flows are unaffected by campaign copy |
| Live sign-up forms | **No** — form changes are separate from campaign sends |

### What Can Be Prepared Now (Not Dependent on Bruce's SKU List)

1. **BF teaser copy** — exact one-liner for each brand (see above)
2. **Teaser placement** — identify the insertion point in each weekly template
3. **Form updates** — BF teaser on sign-up popups (Oct 27 deadline)
4. **Subject line variants** — standard weekly subject + BF mention for A/B testing

### What Requires the SKU List (Blocked Until Oct 20)

1. Product grid population for Nov 9–20 category features
2. Hero product selection for BF sends
3. Gift guide product curation (RDD + SC)
4. BF email product grids (Nov 21–30 sends)

---

## Summary: Form Readiness Per Site

| Site | Brand | Form | Status | BF Teaser | Consent | List Routing | Action Required |
|------|-------|------|--------|-----------|---------|--------------|-----------------|
| retaildisplaydirect.com.au | RDD | `VVNF2R` (live) | **Ready** | Not added | Verify in UI | Verify → `SgePwp` | Add teaser by Oct 27 |
| safetysector.com.au | SS | `RtNQjD` (live) | **Ready** | Not added | Verify in UI | Verify → `Y6Axmi` | Add teaser by Oct 27 |
| sectorcare.com.au | SC | `TNqr7f` (draft) | **Not live** | Not added | Verify in UI | Verify → `Vetxku` | Revise + publish by Oct 27 |
| Stack (Shopify) | Stack | Unknown | **Unknown** | Unknown | Unknown | Unknown | **Manual audit required** |

---

## October 27 Blockers

| Blocker | Severity | Owner | Resolution |
|---------|----------|-------|------------|
| **SC form `TNqr7f` still in draft** | Critical | User (Klaviyo UI) | Revise and publish per Task 2 |
| **SC "$20 Off" messaging** | High | User | Remove — replace with generic BF teaser |
| **SC MOVE20 coupon unverified** | High | Bruce | Confirm or remove from form |
| **RDD form `VVNF2R` BF teaser** | Medium | User (Klaviyo UI) | Add one-line teaser |
| **SS form `RtNQjD` BF teaser** | Medium | User (Klaviyo UI) | Add footer teaser |
| **Stack popup status unknown** | Medium | User (Shopify) | Manual audit |
| **`.env` keys not updated** | Low (for forms) | User | Not blocking form work |
| **Bruce's revised playbook** | Low (for forms) | Bruce | Teaser copy works without discount numbers |

---

## Exact Manual Actions Required from Victavios

### Priority 1 — Before October 27 (Form Readiness)

1. **SC form `TNqr7f`** — Open in Klaviyo Forms editor:
   - Select best of 3 draft versions
   - Remove "$20 Off" headline → replace with "Join SectorCare"
   - Add body copy: "Get early access to exclusive deals on mobility aids, bathroom
     safety, and care products — plus a special welcome offer for new subscribers."
   - Add BF teaser: "Black Friday is coming — sign up now for first access to our
     biggest event of the year."
   - CTA button: "Sign Up for Early Access"
   - Verify consent checkbox is present and required
   - Verify list destination = `Vetxku`
   - Preview desktop + mobile → verify close button
   - Publish

2. **RDD form `VVNF2R`** — Open in Klaviyo Forms editor:
   - Edit the live version
   - Add teaser line: "Subscribers get a members-only Black Friday code on 21 November"
   - Save (already live — no separate publish step)

3. **SS form `RtNQjD`** — Open in Klaviyo Forms editor:
   - Edit the live version
   - Add footer teaser: "Black Friday is almost here — subscribers get exclusive early
     access starting 21 November."
   - Save

4. **Stack popup** — Check in Shopify admin or Stack's Klaviyo account:
   - Verify a signup popup exists
   - Add BF teaser line per Bruce's playbook
   - Confirm list routing

### Priority 2 — Before October 24 (API Config)

5. **Install new API keys:**
   ```
   Brands\SS\.env line 5 → SS_KLAVIYO_API_KEY: <new key>
   Brands\SC\.env line 5 → SC_KLAVIYO_API_KEY: <new key>
   ```
   Then run: `npm test` to verify

### Priority 3 — When Available

6. **Provide Bruce's SKU list** (v1, expected Oct 20) → save to
   `Black-Friday-2026/SKU-Lists/BF2026SKUlist-v1.xlsx`

---

## Next Authorized Implementation Steps

| # | Step | Prerequisites | Type |
|---|------|---------------|------|
| 1 | Process SKU list v1 | Bruce delivers file | Automated |
| 2 | Create SS "All Purchasers" segment | .env update | API write (on approval) |
| 3 | Create SC "All Purchasers" segment | .env update + metric confirmed | API write (on approval) |
| 4 | Create SS/SC "1-Year Active" segments | .env update | API write (on approval) |
| 5 | Populate BF email product grids | SKU list processed | Template edit |
| 6 | Integrate BF hero artwork | Design delivers | Template edit |
| 7 | Prepare Klaviyo campaign drafts | #5 + #6 + .env update | API write (on approval) |

---

## What Was NOT Changed

- No forms published, activated, or modified
- No campaigns created or scheduled
- No flows modified
- No coupon codes created
- No Lark calendars changed
- No BF HTML templates modified
- No credentials exposed or changed
- No suppression segments modified (all 3 remain: RDD `XYFRUs`, SS `RJ9SqN`, SC `Vy5qj7`)

---

_Phase 2B Step 12 completed 2026-10-15. All four brands audited: RDD has 2 live forms
(ready for BF teaser), SS has 3 live forms + archived BF/CM forms (add teaser to live
`RtNQjD`), SC has 1 draft form (revise + publish by Oct 27), Stack is outside scope
(manual audit required). Warm-up campaign is the Oct 27 weekly send with one-line BF
teaser — no new templates or SKU list needed for warm-up. SC form revision copy and
design specs prepared. Six manual actions identified for Victavios. .env keys still need
update. Awaiting approval._
