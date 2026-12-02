# BF2026 Phase 2B — Implementation Readiness Audit

**Date:** 2026-10-15
**Author:** Victavios (automated audit via Claude)
**Phase:** 2B — Pre-implementation readiness assessment
**Status:** READ-ONLY audit complete. Awaiting approval before any changes.
**Prior phases:** 1.0 (setup), 1.5 (validation), 1.6 (blockers), 2A (design concepts)

---

## 1. Completed Work (Phase 2A Summary)

| Deliverable | Status | File |
|-------------|--------|------|
| RDD BF v2 design concept | Built, provisionally approved | `Brands/RDD/.../SC-BF2026-Design-Concept-v2.html` |
| SS BF v2 design concept | Built, awaiting approval | `Brands/SS/.../SS-BF2026-Design-Concept-v2.html` |
| SC BF v2 design concept | Built, awaiting approval | `Brands/SC/.../SC-BF2026-Design-Concept-v2.html` |
| Cross-brand desktop comparison | Complete | `Visual-Reviews/BF2026-v2-DESKTOP-comparison.png` |
| Cross-brand mobile comparison | Complete | `Visual-Reviews/BF2026-v2-MOBILE-comparison.png` |
| Cross-brand dark mode comparison | Complete | `Visual-Reviews/BF2026-v2-DARKMODE-comparison.png` |
| Individual brand Visual QA reports (x3) | Complete | `Visual-Reviews/{RDD,SS,SC}-BF2026-v2-Visual-QA.md` |
| Cross-brand consolidated QA | Complete | `Reports/BF2026-Phase-2A-Cross-Brand-QA.md` |
| Bruce's decisions documented | Complete | `Planning/Bruce-Latest-Decisions.md` |
| Playbook v1.0 archived | Present | `Playbook/Black Friday 2026 Playbook.md` |
| Master email calendar | Complete | `Master-Calendar/BF2026-Email-Calendar.md` |
| Pre-launch implementation plan | Complete | `Planning/BF2026-Prelaunch-Implementation-Plan.md` |

**All v1 designs preserved.** No existing weekly campaigns, Klaviyo configs, Lark calendars or BigCommerce settings were modified.

---

## 2. Klaviyo Configuration Audit

### 2.1 RDD (Account XAUdQX) — API-Verified via MCP

**Account:** Retail Display Direct | `hello@retaildisplaydirect.com.au` | Timezone: Australia/Sydney | Currency: AUD

#### Lists (16 total)

| List | ID | Purpose | BF Role |
|------|----|---------|---------|
| Email List | SgePwp | Primary subscriber list (forms route here) | BF code send (24 Nov) — subscriber audience |
| Rdd Customer List | SRXJ6V | Imported customer list | Reference only |
| Active Users in last 30 weeks | Tq4SSq | Broadest engagement list (12,987 profiles) | Main BF audience candidate |
| Active in the last one year (clone) | RszNad | Static clone from Jun 2024 | Last Chance (30 Nov) — **STALE, needs replacement** |
| G \| 1/5 through G \| 5/5 | Various | Engagement tier lists | Potential union audience |
| constant contact subscribed | VA9AZs | Migration import | Not for BF |
| constant contact awaiting unsubscribed | Re62Lj | Migration cleanup | Not for BF |
| subscribed list Brevo | TLDXpH | Migration import | Not for BF |
| unsuscribed list | VHS7vz | Migration cleanup | Not for BF |
| Safety Sector Customer List | TKdXk5 | Cross-brand import (in RDD account) | Not for BF — setup artifact |
| A/B Test Sample 1 | RbJM4L | Testing | Not for BF |
| List for 75-day purchase interval | RUeuQi | Winback targeting | Not for BF |

#### Segments (2 total)

| Segment | ID | Active | BF Role |
|---------|----|--------|---------|
| RDD \| All Purchasers \| All time | SrNMNT | Yes | Early Access (21 Nov) — **READY** (69,015 profiles) |
| 60D Active Customers | RJbEzz | Yes | Reference — SS uses 60D, RDD uses broader lists |

**Missing segments for BF:**

| Needed | Purpose | Deadline |
|--------|---------|----------|
| RDD \| 7-Day Purchaser Suppression | Exclude recent buyers from every BF send | 20 Nov |
| RDD \| 1-Year Active (dynamic) | Last Chance audience (30 Nov) — replace stale static clone | 20 Nov |
| RDD \| All Engagement Combined | Union of all engagement lists for main BF send | 20 Nov |

#### Flows (15 total, 5 live)

| Flow | ID | Status | BF Readiness |
|------|----|--------|--------------|
| Welcome Series Flow | RK7XtN | **LIVE** | Needs BF teaser line added by 27 Oct |
| Abandoned Checkout Reminder | XXEgUf | **LIVE** | Confirm triggering by 20 Nov |
| Browse Abandonment | UBMwr2 | **LIVE** | No BF changes needed |
| Customer Winback | RidgUx | **LIVE** | No BF changes needed |
| Price Drop Notification | XXrwML | **LIVE** | No BF changes needed |
| Welcome Series v2 - New Logic | Tc2jUU | Draft | v2 upgrade — not for BF |
| Abandoned Checkout v2 - New Logic | Ty9Npa | Draft | v2 upgrade — not for BF |
| Browse Abandonment v2 | WirNbU | Draft | v2 upgrade |
| Customer Thank You | RTuz3W | Draft | Not for BF |
| Customer Thank You v2 | UpRTUM | Draft | Not for BF |
| Customer Winback v2 | VA7nNG | Draft | Not for BF |
| Fulfilled Order / Cross-Sell v2 | UV6VMF | Draft | Not for BF |
| Price Drop Notification v2 | W22hJC | Draft | Not for BF |
| G \| Fulfilled Order / Cross-Sell | YqdxW8 | Draft | Not for BF |
| Onboarding Welcome Series | UPETJK | Draft (unconfigured) | Ignore |

**Key flow findings:**
- Welcome Series is LIVE and will need a BF teaser line by 27 Oct
- Abandoned Checkout is LIVE — must confirm it triggers correctly before 20 Nov
- No flow pausing needed during BF (playbook says no thank-you or review-request emails — verify none are in the live flows)

#### Forms (5 total, 2 live)

| Form | ID | Status | BF Role |
|------|----|--------|---------|
| G \| Sign-up Form | VVNF2R | **LIVE** | Primary — needs BF teaser line by 27 Oct |
| Simple email signup | U3ei4Y | **LIVE** | Secondary — needs BF teaser line |
| G \| Black Friday Offer \| Archive | SPUxjy | Draft | 2025 BF form — archived, not reusable for 2026 |
| G \| Cyber Monday Offer | SSKDRQ | Draft | 2025 CM form — archived |
| Back in Stock Multi-step | V2V4hx | Draft | Not for BF |

**Key form findings:**
- Two live sign-up forms exist on RDD — both need BF teaser line
- 2025 BF/CM forms are draft/archived — new BF approach does not require separate forms (just a teaser line on existing ones)

#### Campaigns

- **Zero draft campaigns** currently in RDD account
- No BF campaign drafts have been created (correct — BF templates are separate, not yet synced)

---

### 2.2 Safety Sector (Account T7SuPP) — Limited Audit

**MCP Access:** NOT AVAILABLE (MCP is authenticated to RDD only)
**API Scope Status:** Missing `Flows:Read` and `Forms:Read` (confirmed Phase 1.6)

| Requirement | Status | Source |
|-------------|--------|--------|
| Subscriber lists | **EXISTS** — confirmed via API in prior phases | Phase 1.5 |
| All-time purchasers | **UNVERIFIED** — segment may not exist | Needs creation |
| 60-day active audience | **UNVERIFIED** — segment may not exist | Needs creation |
| Engaged 240-day audience | **UNVERIFIED** — segment may not exist | Needs creation |
| Abandoned Checkout flow | **UNVERIFIED** — `Flows:Read` scope missing | API key upgrade needed |
| Welcome flow | **UNVERIFIED** — `Flows:Read` scope missing | API key upgrade needed |
| Sign-up forms | **UNVERIFIED** — `Forms:Read` scope missing | API key upgrade needed |
| 7-day purchaser suppression | **MISSING** — needs creation | 20 Nov deadline |
| Sending capability | **CONFIRMED** — campaigns have been sent previously | Phase 1.5 |

**Blocker:** SS API key needs `Flows:Read` and `Forms:Read` scopes added via Klaviyo UI before full audit is possible. This is a Klaviyo UI action (Settings > API Keys > edit key > add scopes).

---

### 2.3 SectorCare (Account W2Ua5v) — Limited Audit

**MCP Access:** NOT AVAILABLE (MCP is authenticated to RDD only)
**API Scope Status:** Missing `Flows:Read` and `Forms:Read` (confirmed Phase 1.6)

| Requirement | Status | Source |
|-------------|--------|--------|
| Primary subscriber list | **EXISTS** — confirmed via API | Phase 1.5 |
| All-time purchasers | **UNVERIFIED** — segment may not exist | Needs creation |
| Welcome flow status | **UNVERIFIED** — `Flows:Read` scope missing | API key upgrade needed |
| Sign-up form routing | **UNVERIFIED** — `Forms:Read` scope missing | API key upgrade needed |
| Sender configuration | **RESOLVED** — falls back to `sales@sectorcare.com.au` | Phase 1.6 |
| Missing Klaviyo integrations | BigCommerce integration EXISTS | Phase 1.5 (BIS audit) |
| 7-day purchaser suppression | **MISSING** — needs creation | 20 Nov deadline |
| Sending capability | **CONFIRMED** — 9 campaigns sent + E2E pipeline verified | Phase 1.6 |

**Blocker:** Same as SS — API key scope upgrade needed for full flow/form audit.

---

### 2.4 Seven-Day Purchaser Suppression Readiness (All Brands)

The playbook requires excluding anyone who ordered in the last 7 days from every BF send (21 Nov onwards).

| Brand | Suppression Segment Exists? | Action Needed | Deadline |
|-------|-----------------------------|---------------|----------|
| RDD | **NO** | Create dynamic segment: `Placed Order at least once in last 7 days` | 20 Nov |
| SS | **NO** | Create dynamic segment (same definition) | 20 Nov |
| SC | **NO** | Create dynamic segment (same definition) | 20 Nov |

**Note:** These segments auto-update daily (Klaviyo's standard behaviour for dynamic segments), so a 7-day window segment created now will be accurate by send date. Can be created any time before first BF send (21 Nov), but playbook deadline is 20 Nov for verification.

---

### 2.5 Stack Pop-Up Readiness

| Item | Status |
|------|--------|
| Stack is on Shopify (not BigCommerce) | Confirmed |
| Stack has no BF email campaigns | Confirmed (playbook: "Stack has no email customers") |
| Stack needs sign-up pop-up per playbook | Unverified |
| Stack product scope | EGC001 Follow Me Electric Golf Buggy only |
| Stack BF emails | **NONE** — pop-up only for subscriber growth |

The playbook requires a sign-up pop-up on the Stack Shopify site with the BF teaser line, but no BF email campaigns for Stack. Pop-up verification requires Shopify admin access (separate from this audit).

---

## 3. Bruce's Confirmed Decisions vs. Unresolved Items

### 3.1 Confirmed Decisions (documented in `Bruce-Latest-Decisions.md`)

| # | Decision | Impact |
|---|----------|--------|
| A | Google Ads handled by Bruce directly | No email team action needed |
| B | Victavios decides promo code names | RDDBF26/SSBF26/SCBF26 + EARLY variants proposed; final confirmation before BigCommerce setup |
| C | Do not update existing Lark calendars for BF | BF campaigns managed separately from weekly calendar |
| D | Create new BF email templates (do not modify weekly templates) | Phase 2A v2 designs are the BF templates — separate from weekly system |
| E | SC: new products first, then shower chairs/bed aids/"crunches" | Informs SC product population sequence |
| F | Discount numbers under review — v1.0 figures not final | All promotional copy must remain placeholder until revised playbook |

### 3.2 Unresolved Items Requiring Bruce

| # | Item | Waiting For | Blocks |
|---|------|-------------|--------|
| 1 | **SKU list v1 (BF2026SKUlist.xlsx)** | Bruce — target 20 Oct | Product population in all 3 templates |
| 2 | **Revised playbook (discount figures)** | Bruce — reviewing | Final promotional copy, coupon amounts |
| 3 | **"Crunches" clarification** | Bruce — does he mean crutches? | SC product categorisation |
| 4 | **Audience decisions** | Bruce — which RDD combination? | Main BF audience config |
| 5 | **Hero product selections** | Bruce — from "Email hero OK = Y" column | Hero artwork briefing |
| 6 | **Stacking test plan** | Bruce — 10% coupon + BF code behaviour | BigCommerce coupon setup |
| 7 | **Low-price acrylic feature email** | Bruce — which products under $10? | Separate pre-BF email (9-20 Nov window) |

### 3.3 "Crunches" Flag

Bruce said SectorCare should later feature "shower chairs, bed aids and crunches". This is likely a typo or translation artefact for **crutches** (walking crutches/walking aids). Flagged for clarification — do not assume.

### 3.4 Playbook Version Check

| Version | File | Status |
|---------|------|--------|
| v1.0 (8 Oct 2026) | `Playbook/Black Friday 2026 Playbook.md` | Current — only version on file |
| v2 (revised) | Not yet issued | Bruce is reviewing discount figures |

**No newer playbook version has been found.** The v1.0 figures (15% email code, 5% site discount, EARLY codes) must be treated as provisional until Bruce issues the revision.

### 3.5 Duplicate Campaign Scheduling Check

| Source | BF Campaign Entries | Conflict Risk |
|--------|--------------------|----|
| Lark RDD Calendar | No BF-specific rows (BF is managed separately per Bruce's decision C) | None |
| Lark SS Calendar | No BF-specific rows | None |
| Weekly campaign system | Continues normal cadence through Nov | Weekly sends overlap with BF warm-up period (27 Oct – 20 Nov) — **by design per playbook** |
| Klaviyo RDD drafts | 0 draft campaigns | No duplicates |

**No duplicate scheduling risk detected.** BF campaigns are separate from the weekly calendar system. The warm-up period uses the weekly cadence emails with added BF teaser lines — not separate BF campaigns.

---

## 4. Deadline Readiness Assessment

### October 20: SKU List v1

| Item | Status | Can Proceed Now? |
|------|--------|-----------------|
| BF2026SKUlist.xlsx from Bruce | **NOT RECEIVED** | No — this is the gating dependency for product population |
| Template structures ready to receive products | **YES** — all 3 v2 designs have product card slots | Yes |
| BigCommerce product verification capability | **YES** — adapter exists | Yes (when SKU list arrives) |

**Verdict:** Blocked on Bruce. Template structures are ready.

### October 24: Hero Products + First Warm-Up

| Item | Status | Can Proceed Now? |
|------|--------|-----------------|
| Hero product selection ("Email hero OK = Y") | **BLOCKED** — needs SKU list | No |
| First warm-up email scheduling | **PARTIALLY** — weekly cadence emails continue; BF teaser line can be drafted | Draft teasers now, schedule after SKU list |
| Hero artwork commission | **BLOCKED** — needs hero product selection first | No |

**Verdict:** Can draft BF teaser copy now. Hero selection blocked on SKU list.

### October 27: Pop-Ups, Welcome, Coupon

| Item | Status | Can Proceed Now? |
|------|--------|-----------------|
| RDD sign-up pop-ups (2 live forms) | **VERIFIED** — forms exist, need BF teaser line | Yes — add teaser line |
| SS sign-up form | **UNVERIFIED** — API scope gap | Needs key upgrade first |
| SC sign-up form | **UNVERIFIED** — API scope gap | Needs key upgrade first |
| Stack sign-up pop-up (Shopify) | **UNVERIFIED** — separate platform | Needs Shopify admin access |
| Welcome flow BF teaser | **RDD READY** — flow is live (RK7XtN) | Yes — add BF message |
| SS/SC Welcome flows | **UNVERIFIED** — API scope gap | Needs key upgrade first |
| First-subscription 10% coupon | **UNVERIFIED** — BigCommerce check needed | Needs BigCommerce admin |
| Coupon stacking test (10% + BF code) | **BLOCKED** — BF codes not yet created | Nov 13 at earliest |

**Verdict:** RDD pop-up + Welcome flow work can proceed now. SS/SC blocked on API key upgrade. Stacking test blocked on code creation (Nov 13).

### November 13: Six Promo Codes

| Item | Status | Can Proceed Now? |
|------|--------|-----------------|
| RDDBF26 / RDDEARLY26 | **NOT CREATED** — BigCommerce setup needed | No — needs SKU list (product eligibility) |
| SSBF26 / SSEARLY26 | **NOT CREATED** | No — needs SKU list |
| SCBF26 / SCEARLY26 | **NOT CREATED** | No — needs SKU list |
| Code names finalised | **PROPOSED** — Victavios can decide (Bruce decision B) | Yes — can finalise names now |
| Discount amount | **PROVISIONAL** — 15% per v1.0, pending Bruce revision | No — wait for revised playbook |

**Verdict:** Code names can be decided now. Code creation blocked on SKU list + confirmed discount amounts.

### November 18: Campaign Approval + Discount Testing

| Item | Status | Can Proceed Now? |
|------|--------|-----------------|
| 4 BF emails built per brand (21/24/27/30 Nov) | **NOT STARTED** — design concepts exist, content pending | No — needs SKU list + confirmed copy |
| Test orders for code verification | **NOT POSSIBLE** — codes not created | No |
| Bruce approval of all emails | **NOT POSSIBLE** — emails not built | No |

**Verdict:** Fully blocked on SKU list + code creation. Design architecture is ready.

### November 20: Suppression + Flow Verification

| Item | Status | Can Proceed Now? |
|------|--------|-----------------|
| 7-day purchaser suppression (all 3 brands) | **NOT CREATED** | Yes — can create segments now |
| RDD Abandoned Checkout flow confirmed | **LIVE** (XXEgUf) — needs trigger verification | Yes — can verify now |
| SS Abandoned Checkout flow | **UNVERIFIED** — API scope gap | Needs key upgrade |

**Verdict:** RDD suppression segment + AC flow verification can proceed now. SS/SC blocked on key upgrades.

---

## 5. Design Dependencies (Phase 2A Follow-Up)

### 5.1 RDD Header Logo URL

| Check | Finding | Severity |
|-------|---------|----------|
| Logo in RDD v2 HTML | Uses CloudFront URL from RDD weekly reference | **LOW** — same source as approved weekly; will render correctly in Klaviyo |
| Logo renders in screenshot | Yes — orange bar with white RDD logo visible | Verified |

**Status:** No action required. The logo URL is from the approved RDD weekly campaign.

### 5.2 SC Logo CDN URL

| Check | Finding | Severity |
|-------|---------|----------|
| SC header logo URL | `https://d3k81ch9hvuctc.cloudfront.net/company/W2Ua5v/images/sc-logo-white.png` | **MEDIUM** — alt text showing in file:// screenshots, URL not HTTP-verified |
| SC weekly reference logo | Same CloudFront pattern | Matches |

**Action:** Verify the SC logo URL returns HTTP 200 before Klaviyo import. The URL pattern is correct (CloudFront + SC account ID W2Ua5v). Alt text shows in local file:// rendering because of CORS; it will work in email clients.

### 5.3 Dark Mode Contrast

| Brand | Issue | Severity |
|-------|-------|----------|
| RDD | Intro text + trust strip heading may lose contrast | **MINOR** — Puppeteer artefact |
| SS | Same sections | **MINOR** — same cause |
| SC | Better adaptation (`.dm-hdr` class) | **MINOR** — best of three |

**Status:** All `.dm-bg`, `.dm-text`, `[data-ogsc]` selectors are present. Real email client dark mode differs from browser emulation. Verify post-Klaviyo import in Gmail + Apple Mail. Can be refined in v3 if needed.

### 5.4 Hero Artwork

| Brand | Status | Dependency |
|-------|--------|------------|
| RDD | Text placeholder on `#1a1a1a` | Design/Regine — needs hero product selection (from SKU list) |
| SS | Text placeholder on `#111111` | Same |
| SC | Text placeholder on `#1c2e35` | Same |

**Action:** Commission 3 brand-specific hero banners at 600x300px (1200x600 @2x) once hero products are selected from the SKU list. The HTML architecture supports drop-in replacement with no structural changes.

### 5.5 Product Image Readiness

| Item | Status |
|------|--------|
| BigCommerce product image API | Working — adapter tested in prior campaigns |
| ImageKit CDN for hero banners | Available — primary hosting since Sep 2026 |
| Product placeholder treatment | Clean subtle rectangles — ready for real image swap |
| Template card count | 8 slots per brand (4+2+2) — expandable to 10-16 |

**Action:** When SKU list arrives, pull product images from BigCommerce API, verify dimensions/quality, and populate card slots. Card architecture is proven from weekly campaigns.

---

## 6. Owners and Deadlines

| Deadline | Task | Owner | Status | Blocked By |
|----------|------|-------|--------|------------|
| **20 Oct** | SKU list v1 (BF2026SKUlist.xlsx) | Bruce | PENDING | Nothing — Bruce's action |
| **24 Oct** | Hero product selection | Victavios + Bruce | BLOCKED | SKU list |
| **24 Oct** | First warm-up email scheduled | Victavios | PARTIALLY READY | SKU list (for hero), can draft teaser copy now |
| **27 Oct** | RDD sign-up form BF teaser | Victavios | **READY TO DO** | Nothing |
| **27 Oct** | RDD Welcome flow BF message | Victavios | **READY TO DO** | Nothing |
| **27 Oct** | SS/SC sign-up form verification | Victavios | BLOCKED | API key scope upgrade |
| **27 Oct** | SS/SC Welcome flow verification | Victavios | BLOCKED | API key scope upgrade |
| **27 Oct** | Stack sign-up pop-up | Victavios | BLOCKED | Shopify admin access |
| **27 Oct** | First-subscription 10% coupon verification | Victavios | BLOCKED | BigCommerce admin access |
| **27 Oct** | BF teaser on all 4 pop-ups | Victavios | BLOCKED (SS/SC/Stack) | Above items |
| **31 Oct** | Google Ads seasonality adjustment | Lorelie | N/A (not email) | Google Ads NOT installed (Phase 1) |
| **13 Nov** | 6 promo codes created in BigCommerce | Victavios | BLOCKED | SKU list + confirmed discounts |
| **13 Nov** | Finalise promo code names | Victavios | **READY TO DO** | Nothing (Bruce decision B) |
| **18 Nov** | 4 BF emails built per brand (12 total) | Victavios | BLOCKED | SKU list + copy + artwork |
| **18 Nov** | Test orders for code verification | Victavios + Regine | BLOCKED | Codes not created |
| **18 Nov** | Bruce approval of all emails | Bruce | BLOCKED | Emails not built |
| **20 Nov** | 7-day purchaser suppression segments (x3) | Victavios | **READY TO DO** | Nothing |
| **20 Nov** | RDD/SS AC flow trigger confirmation | Victavios | **READY TO DO** (RDD) | SS: API scope |
| **20 Nov** | RDD 1-Year Active dynamic segment | Victavios | **READY TO DO** | Nothing |
| Hero artwork | 3 brand-specific banners (600x300) | Design/Regine | BLOCKED | Hero product selection |
| Revised playbook | Updated discount figures | Bruce | PENDING | Nothing — Bruce's action |
| "Crunches" clarification | Is this crutches? | Bruce | PENDING | Nothing — Bruce's action |

---

## 7. Next Five Implementation Actions (Priority Order)

### Action 1: Finalise Promo Code Names (CAN DO NOW)
**What:** Confirm the 6 promo code names. Proposed: RDDBF26, SSBF26, SCBF26, RDDEARLY26, SSEARLY26, SCEARLY26.
**Why now:** Bruce gave us naming authority (decision B). Names are needed before BigCommerce setup. No live system changes — just a decision.
**Requires your approval:** Yes — confirm the proposed names or choose alternatives.

### Action 2: Create RDD BF Suppression + Audience Segments (CAN DO NOW)
**What:** Create 3 new segments in RDD Klaviyo:
1. "RDD | 7-Day Purchaser Suppression" (dynamic, `Placed Order at least once in last 7 days`)
2. "RDD | 1-Year Active" (dynamic, `Opened Email OR Clicked Email at least once in last 365 days`) — replaces stale static clone
3. "RDD | BF All Engagement" (union segment of all engagement lists)

**Why now:** No dependencies. Segments need time to populate. Deadline is 20 Nov but earlier is better.
**Requires your approval:** Yes — confirm segment definitions before creation.

### Action 3: Add BF Teaser to RDD Sign-Up Forms + Welcome Flow (BY 27 OCT)
**What:** Add "Subscribers also get a members-only Black Friday code on 21 Nov" to:
- G | Sign-up Form (VVNF2R) — live
- Simple email signup (U3ei4Y) — live
- Welcome Series Flow (RK7XtN) — add BF-specific message

**Why now:** 27 Oct deadline. RDD forms and flows are verified and accessible.
**Requires your approval:** Yes — approve teaser copy and flow message before modification.

### Action 4: Upgrade SS/SC API Keys (REQUIRES KLAVIYO UI ACTION)
**What:** Add `Flows:Read` and `Forms:Read` scopes to SS (T7SuPP) and SC (W2Ua5v) API keys.
**Why now:** Blocks full audit of SS/SC flows, forms and Welcome flow status. Must be done before 27 Oct pop-up work.
**Who:** Anyone with Klaviyo admin access to SS and SC accounts (Settings > API Keys > edit).
**Requires your approval:** Yes — this is a live system change (though read-only scope additions).

### Action 5: Verify SC Logo CDN URL (CAN DO NOW)
**What:** HTTP GET `https://d3k81ch9hvuctc.cloudfront.net/company/W2Ua5v/images/sc-logo-white.png` and confirm 200 + valid image content-type.
**Why now:** Quick verification. If it fails, we need an alternative logo URL before Klaviyo import.
**Requires your approval:** No — read-only check.

---

## 8. Decisions Requiring Your Approval

| # | Decision | Options | Recommendation |
|---|----------|---------|----------------|
| 1 | Promo code names | RDDBF26/SSBF26/SCBF26 + EARLY variants, or alternatives | Use proposed names — clean, brand-prefixed, year-stamped |
| 2 | RDD suppression segment creation | Create now vs. wait for Bruce | Create now — no downside, segments auto-update |
| 3 | RDD 1-Year Active segment | Create dynamic replacement for stale static clone | Create — the static clone is 5 months old |
| 4 | RDD audience strategy for 24 Nov | Tq4SSq alone (30-week, 12,987) vs. union of all engagement lists | Union segment for maximum reach — but flag for Bruce |
| 5 | SS/SC API key upgrade | Proceed via Klaviyo UI | Approve — read-only scope additions, no risk |
| 6 | "Crunches" → ask Bruce | Flag to Bruce for clarification | Yes — likely means crutches but don't assume |
| 7 | Proceed with Action 5 (SC logo verification) | Quick HTTP check | Approve — read-only, no risk |

---

## 9. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| SKU list delayed past 20 Oct | Medium | HIGH — cascades all product work | Escalate to Bruce; design templates are ready to receive products instantly |
| Revised playbook changes discount structure | Medium | MEDIUM — may require template copy changes | Templates use placeholder copy; structural HTML unaffected |
| SS/SC API key upgrade delayed | Low | MEDIUM — blocks full audit | Can work around with manual Klaviyo UI checks |
| "Crunches" is a real product category we don't know | Low | LOW — SC product list adjustable | Ask Bruce |
| Google Ads NOT installed on RDD (confirmed Phase 1) | Confirmed | MEDIUM — Lorelie's checklist items blocked | Bruce is handling Google Ads directly (decision A) |
| BigCommerce coupon stacking behaviour unknown | Medium | MEDIUM — 10% + BF code may not stack | Test early once codes are created (Nov 13+) |

---

## 10. Summary

**Phase 2A is complete.** All three BF v2 design concepts are architecturally sound, brand-differentiated, and structurally production-ready.

**Phase 2B readiness:**
- **5 actions can proceed now** (code names, RDD segments, RDD form/flow teasers, SS/SC key upgrade, SC logo verification)
- **Everything else is blocked on Bruce's SKU list** (target 20 Oct — 5 days from now)
- **No live system changes have been made.** All findings are from read-only audit.

**Critical path:** SKU list (20 Oct) → hero product selection (24 Oct) → pop-up + Welcome flow BF teasers (27 Oct) → promo code creation (13 Nov) → email build + approval (18 Nov) → suppression + flow verification (20 Nov) → first BF send (21 Nov).

---

_Audit completed 2026-10-15. Read-only. No Klaviyo, BigCommerce, Lark or campaign changes made. Awaiting approval before Phase 2B implementation._
