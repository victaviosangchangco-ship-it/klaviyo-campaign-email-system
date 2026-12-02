# BF 2026 — Pre-Launch Implementation Plan

**Date:** 14 October 2026
**Author:** Victavios
**Status:** READY FOR APPROVAL — no live changes made
**Deadline:** 27 October 2026 (pop-ups, coupon, Welcome flow)
**Prior phases:** 1.0 (setup), 1.5 (validation), 1.6 (technical blockers)

---

## 1. Executive Summary

This plan converts Phase 1.0–1.6 audit findings into specific, approval-ready implementation actions for the October 27 deadline. Every proposed action includes the exact Klaviyo account, resource ID, intended change, and risk level.

**Current state:** RDD is the most advanced — segments verified via API, flows and forms audited. SS and SC are read-verified at the list/template level but lack `Flows:Read` and `Forms:Read` API scope, blocking full audit of flow status and form routing.

**Critical path to October 27:**
1. API key upgrades for SS + SC (unblocks everything else)
2. Sign-up form verification + BF teaser line (all 4 sites)
3. Welcome flow BF message (RDD + SS; SC restricted)
4. First-subscription 10% coupon verification
5. Audience segment creation (can start now, deadline 20 Nov)

---

## 2. Klaviyo Segment Configuration — Proposed

### 2.1 RDD (Account XAUdQX) — API-Verified

#### Early Access (21 Nov): All past customers
- **Existing:** Segment `SrNMNT` — "RDD | All Purchasers | All time"
- **Status:** VERIFIED via API (14 Oct 2026)
- **Definition:** `Placed Order` (metric `RgRdRG`, BigCommerce) count > 0, timeframe = all time
- **Profile count:** 69,015
- **Verdict:** READY — correct definition, healthy size, no changes needed

#### Main BF (24 Nov): All engagement lists combined
- **Playbook says:** "All engagement lists combined"
- **Available resources:**

| Resource | Type | Profiles | Notes |
|----------|------|----------|-------|
| Tq4SSq — Active Users in last 30 weeks | List (static) | 12,987 | Created 2026-09-01; broadest reach |
| SgePwp — Email List | List (static) | 2,537 | Primary subscriber list; forms route here |
| RJbEzz — 60D Active Customers | Segment (dynamic) | 10,613 | Clicked Email AND Opened Email in last 60D |

- **Recommendation:** Send to **Tq4SSq** ("Active Users in last 30 weeks") as the primary audience — it is the broadest engagement list at 12,987 profiles. Alternatively, create a union segment of all three for maximum reach.
- **DECISION REQUIRED (Bruce):** Which combination? Tq4SSq alone is the simplest; a union captures subscribers in SgePwp who may not be in the 30-week list.

#### Last Chance (30 Nov): 1-year active list
- **Existing:** List `RszNad` — "Active in the last one year (clone)"
- **Profile count:** 3,086
- **CONCERN:** This is a **static list clone** created 2026-06-24. It does NOT dynamically update — anyone who became active after June 2024 is excluded. For a 30 Nov send, it will be 5 months stale.
- **Recommendation:** Create a new **dynamic segment** "RDD | 1-Year Active | Dynamic" using:
  ```
  Opened Email OR Clicked Email → at least once → in the last 365 days
  ```
  This ensures the Last Chance send reaches everyone who engaged in the past year, not just the June snapshot.
- **DECISION REQUIRED:** Replace RszNad with a dynamic segment, or use it as-is?

#### Suppression (every send from 21 Nov): 7-day purchasers
- **Existing:** Does not exist
- **Action:** CREATE new dynamic segment

| Field | Value |
|-------|-------|
| **Name** | `BF 2026 \| 7-Day Purchaser Suppression` |
| **Account** | RDD (XAUdQX) |
| **Condition** | What someone has done → Placed Order (metric `RgRdRG`) → at least once → in the last 7 days |
| **Type** | Dynamic (rolling window, auto-updates) |
| **Usage** | Exclusion segment on every BF send from 21 Nov |
| **Brand isolation** | Metric is BigCommerce-sourced; only RDD orders appear in `RgRdRG` |
| **Verification** | Profile count may be 0 if no orders in 7 days — that is correct behaviour |
| **Risk** | LOW — segment is additive, does not modify existing resources |
| **Approval required** | No (read-only additive, per Phase 1.6 action matrix) |

---

### 2.2 SS (Account T7SuPP) — Partially Verified

**Note:** SS metrics are NOT verifiable via MCP (RDD-only session). The order metric in SS is expected to be "Placed Order" from the SS BigCommerce integration, but the exact metric ID must be confirmed via the SS Klaviyo UI or after API key upgrade.

#### Early Access (21 Nov): All past customers
- **Existing:** Does not exist
- **Action:** CREATE new dynamic segment

| Field | Value |
|-------|-------|
| **Name** | `SS \| All Purchasers \| All Time` |
| **Account** | SS (T7SuPP) |
| **Condition** | What someone has done → Placed Order → at least once → over all time |
| **Type** | Dynamic |
| **Metric note** | Must use the BigCommerce "Placed Order" metric (NOT "Ordered Product"). Verify the exact metric name in the SS Klaviyo segment builder — it should be sourced from the BigCommerce integration, matching the same pattern as RDD's `RgRdRG`. |
| **Expected size** | Unknown — verify after creation |
| **Risk** | LOW |

#### Main BF (24 Nov): 60-day active segment
- **Existing:** Segment `UuyeSE` — "60D Active Customers"
- **Status:** Definition NOT verified (MCP RDD-only). Phase 1.5 confirmed existence.
- **Action:** Verify definition in Klaviyo UI — should be engagement-based (Opened/Clicked Email in last 60 days), matching the RDD pattern.
- **Expected ready:** YES, pending verification

#### Last Chance (30 Nov): Engaged 240D + Safety Sector Customer List
- **Existing resources:**
  - Segment `Tdv6tq` — "Engaged 240D" (definition unverified)
  - List `Y6Axmi` — "Safety Sector Customer List" (profile count unverified)
- **Playbook says:** "Engaged 240-day + customer list" — this implies a union (send to both)
- **Implementation:** At send time, include BOTH `Tdv6tq` AND `Y6Axmi` as audiences. Klaviyo deduplicates automatically.
- **DECISION REQUIRED:** Confirm union approach (send to both), or create a combined segment?

#### Suppression: 7-day purchasers
- **Existing:** Does not exist
- **Action:** CREATE — same definition as RDD but in the SS account, using SS's BigCommerce "Placed Order" metric

| Field | Value |
|-------|-------|
| **Name** | `BF 2026 \| 7-Day Purchaser Suppression` |
| **Account** | SS (T7SuPP) |
| **Condition** | Placed Order → at least once → in the last 7 days |
| **Risk** | LOW |

---

### 2.3 SC (Account W2Ua5v) — Partially Verified

**SC flow restriction:** Bruce's playbook restricts SC flow work to Q1 2027. Segment creation is NOT restricted (segments are audience definitions, not flow modifications).

#### Early Access (21 Nov): All past customers
- **Candidate:** List `RKhGyB` — "SectorCare Customers"
- **Status:** NOT VERIFIED — profile count and whether it contains ALL purchasers is unknown
- **Action:** Verify in Klaviyo UI:
  1. Check profile count on RKhGyB
  2. Determine if it is a manually-maintained list or dynamically populated
  3. If it is a static list that may be incomplete, CREATE a new dynamic segment:

| Field | Value |
|-------|-------|
| **Name** | `SC \| All Purchasers \| All Time` |
| **Account** | SC (W2Ua5v) |
| **Condition** | Placed Order → at least once → over all time |
| **Metric note** | SC shares the BigCommerce store `498h0egvgn` with SS. The "Placed Order" metric may come from the same BigCommerce integration. Verify in segment builder that order events are SC-specific (filtered by channel or storefront). If the BigCommerce integration does NOT separate SS/SC orders, the segment will include both brands' customers — this is a **brand isolation risk** that must be checked before send. |
| **Risk** | MEDIUM — brand isolation verification required |

#### Main BF (24 Nov) + Last Chance (30 Nov): All subscribers
- **Candidates:**
  - List `Rp5ZJF` — "All Subscribers" (profile count unknown)
  - List `Vetxku` — "SC - All Subscribers" (profile count unknown)
- **Resolution required:** Which list is the primary subscriber list?
- **How to resolve (Klaviyo UI):**
  1. Compare profile counts — the larger one is likely primary
  2. Check which list the SC sign-up form routes to
  3. Check which list triggers the SC Welcome flow
  4. The winning list becomes the BF audience for both 24 Nov and 30 Nov
- **After resolution:** Update `config/brands/SC.config.json` `audience` block
- **DECISION REQUIRED**

#### Suppression: 7-day purchasers
- **Existing:** Does not exist
- **Action:** CREATE — same definition as RDD/SS, in the SC account
- **Brand isolation note:** Same concern as the Early Access segment — verify the "Placed Order" metric is SC-specific in the shared BigCommerce integration

| Field | Value |
|-------|-------|
| **Name** | `BF 2026 \| 7-Day Purchaser Suppression` |
| **Account** | SC (W2Ua5v) |
| **Condition** | Placed Order → at least once → in the last 7 days |
| **Risk** | MEDIUM — brand isolation verification required on shared store |

---

## 3. October 27 Subscription Requirements

### 3.1 Sign-Up Pop-Ups

#### RDD (retaildisplaydirect.com.au)

| Item | Status | Detail |
|------|--------|--------|
| Live forms | 2 LIVE | "G \| Sign-up Form" (VVNF2R), "Simple email signup" (U3ei4Y) |
| Routing to correct list | TO VERIFY | Expected: SgePwp ("Email List", 2,537 profiles) |
| BF teaser line | NOT ADDED | Must add: "Subscribers also get a members-only Black Friday code on 21 Nov" |
| Historical BF forms | 2 DRAFT (archived) | "G \| Black Friday Offer \| Archive" (SPUxjy), "G \| Cyber Monday Offer" (SSKDRQ) — from 2025, reusable as reference |

**Implementation steps:**
1. Open form VVNF2R in Klaviyo UI → verify it submits to list SgePwp
2. Add BF teaser line to the form's success/confirmation step: "Subscribers also get a members-only Black Friday code on 21 Nov"
3. Preview and test on retaildisplaydirect.com.au
4. Repeat for U3ei4Y if it is customer-facing (may be a simple embed, not a pop-up)
5. **Remove the BF line after 1 Dec**

| Risk | Level | Mitigation |
|------|-------|------------|
| Form change visible immediately | MEDIUM | Test in preview before publishing |
| Removing after BF | LOW | Calendar reminder for 2 Dec cleanup |

#### SS (safetysector.com.au)

| Item | Status | Detail |
|------|--------|--------|
| Live forms | NOT VERIFIED | Requires `Forms:Read` scope (currently missing) |
| Routing | NOT VERIFIED | Expected destination: one of the SS subscriber lists |
| BF teaser | NOT ADDED | Same line as RDD |

**Dependency:** API key upgrade (Section 4) must complete first for programmatic verification. Alternatively, check in the Klaviyo UI directly.

**Manual verification steps (if API unavailable):**
1. Log into Klaviyo SS account (T7SuPP)
2. Navigate to Sign-Up Forms
3. Identify LIVE form(s)
4. Check which list each form routes to
5. Add BF teaser line
6. Test on safetysector.com.au

#### SC (sectorcare.com.au)

| Item | Status | Detail |
|------|--------|--------|
| Live forms | NOT VERIFIED | Requires `Forms:Read` scope |
| Routing | NOT VERIFIED | Must resolve Rp5ZJF vs Vetxku first |
| BF teaser | NOT ADDED | Same line |

**Same dependency as SS.** Additionally blocked by SC subscriber list resolution.

#### Stack (Shopify)

| Item | Status | Detail |
|------|--------|--------|
| Platform | Shopify (separate from BigCommerce) | Different admin interface |
| Live form | NOT VERIFIED | Shopify email collection app/widget |
| Routing | NOT VERIFIED | Stack has no Klaviyo email campaigns; verify whether Klaviyo or Shopify manages the list |
| BF teaser | NOT ADDED | Same line |
| BF emails | NONE | Stack has no BF email campaigns per playbook |

**Note:** The pop-up requirement is for general subscriber growth. Stack's pop-up routes to a Stack-specific list — it must NOT route to RDD/SS/SC lists.

---

### 3.2 First-Subscription 10% Coupon

**Playbook requirement:** New subscribers get a 10% coupon, one-use-per-person, can stack with auto 5% and BF 15% code. Delivered via Welcome flow.

| Check | Platform | Status | Notes |
|-------|----------|--------|-------|
| RDD coupon exists | BigCommerce `ugqmr0qfvf` | NOT VERIFIED | Check Marketing > Promotions |
| SS/SC coupon exists | BigCommerce `498h0egvgn` | NOT VERIFIED | Shared store — needs channel-specific check |
| Stack coupon exists | Shopify | NOT VERIFIED | Separate platform |
| One-use-per-person | BigCommerce settings | NOT VERIFIED | Coupon must have "Max Uses Per Customer: 1" |
| Stacks with auto 5% | BigCommerce | **BLOCKED** | Auto discount not yet set up (Regine's task) |
| Stacks with BF 15% | BigCommerce | **BLOCKED** | BF codes not yet created (13 Nov deadline) |
| Two-code checkout | BigCommerce | **BLOCKED — Bruce Q3** | BigCommerce typically allows only one coupon code per order |

**Critical technical risk:** If BigCommerce cannot accept two coupon codes on one order, the stacking promise (10% first-sub + 15% BF) is impossible. This is Bruce Q3 — still unanswered.

**Pre-emptive test (can do now):**
1. Check if a 10% coupon promotion already exists in RDD BigCommerce
2. If it exists, check its configuration (code, one-use, allowed-with-other-coupons)
3. Create a test coupon in staging/sandbox to test two-code checkout
4. If two codes fail: report to Bruce with options (a) make first-sub non-combinable during BF, or (b) convert to an automatic rule

**Implementation steps (after Bruce confirms stacking approach):**
1. Create or verify 10% coupon in each BigCommerce store
2. Set "Max Uses Per Customer: 1"
3. Set "Can be used with other promotions: Yes"
4. Verify the coupon code is referenced in the Welcome flow email
5. Test end-to-end: signup → Welcome email received → coupon code works → one-use enforced

---

### 3.3 Welcome Flow BF Message

**Required message:** "Subscribers also get a members-only Black Friday code on 21 Nov."

#### RDD Welcome Flow

| Item | Value |
|------|-------|
| Flow ID | `RK7XtN` |
| Flow name | "Welcome Series Flow" |
| Status | **LIVE** |
| Trigger | Added to List |
| Change needed | Add BF teaser line to Email 1 content |
| Risk | MEDIUM — flow is live; change affects new subscribers immediately |
| Reversibility | YES — remove the line after 1 Dec |

**Implementation steps:**
1. Open flow `RK7XtN` in Klaviyo UI
2. Navigate to the first email action
3. Edit email content to add: "Subscribers also get a members-only Black Friday code on 21 Nov"
4. Place it prominently but not as the primary message (the Welcome content should still lead)
5. Save and verify — change is live immediately since flow is LIVE
6. Test: create a test signup → verify Welcome email arrives with BF line

**v2 flow note:** "Welcome Series Flow v2 - New Logic" (`Tc2jUU`) exists as DRAFT. The BF line goes into the LIVE flow only — do not activate v2 for BF.

#### SS Welcome Flow

| Item | Value |
|------|-------|
| Flow status | NOT VERIFIED (MCP RDD-only; needs `Flows:Read` scope) |
| Expected | SS should have a Welcome Series flow triggered by list addition |
| Change needed | Same BF teaser line |
| Dependency | API key upgrade OR manual Klaviyo UI check |

**Manual verification steps:**
1. Log into Klaviyo SS account (T7SuPP)
2. Navigate to Flows
3. Find "Welcome Series" or similar flow → check if LIVE
4. If LIVE: add BF line to Email 1
5. If DRAFT: escalate — SS Welcome flow must be LIVE by 27 Oct for the BF teaser to reach subscribers

#### SC Welcome Flow — RESTRICTED

| Item | Value |
|------|-------|
| Flow status | NOT VERIFIED |
| Restriction | **Bruce's playbook restricts SC flow work to Q1 2027** |
| Action | **DO NOT modify SC Welcome flow without Bruce's explicit approval** |

**If Bruce approves an exception:**
- Add the BF line to SC Welcome Email 1
- This is the minimal, temporary change (removed after 1 Dec)
- Does not restructure the flow

**If Bruce does NOT approve:**
- SC new subscribers during Oct 27 – Nov 21 will not see the BF teaser in their Welcome email
- Alternative: put the BF teaser in the SC pop-up success message only (form-level, not flow-level)

#### Stack Welcome Flow

| Item | Value |
|------|-------|
| Platform | Shopify |
| Status | NOT VERIFIED — separate platform |
| Note | Stack has no BF email campaigns, but the pop-up + Welcome flow should mention BF per playbook |

---

## 4. API Permission Preparation — SS and SC

### Problem

SS (T7SuPP) and SC (W2Ua5v) API keys are missing `Flows:Read` and `Forms:Read` scopes. Klaviyo API keys are **immutable** — scopes cannot be added. New keys must be created.

### Safe Steps for SS (T7SuPP)

| Step | Action | Risk | Reversible |
|------|--------|------|------------|
| 1 | Log into Klaviyo UI for SS (T7SuPP) | None | — |
| 2 | Navigate to Account > Settings > API Keys | None | — |
| 3 | Create NEW private API key named `SS-BF2026-full-read` | None — existing key untouched | Yes |
| 4 | Select scopes: Campaigns (Full), Templates (Full), Lists (Read), Segments (Read), Accounts (Read), Flows (Read), Forms (Read) | None | Key can be revoked |
| 5 | Copy key value (shown only once) | None | — |
| 6 | Open `Brands/SS/.env` in text editor | None | — |
| 7 | **BACKUP** current `SS_KLAVIYO_API_KEY` value (copy to a secure note) | None | — |
| 8 | Replace `SS_KLAVIYO_API_KEY` with new key value | LOW | Revert from backup |
| 9 | Verify: `node platform/integrations/klaviyo/verify-connectivity.js --brand SS` | None — read-only | — |
| 10 | If verification passes: revoke the OLD key in Klaviyo UI | LOW | Cannot undo — but new key is working |
| 11 | If verification fails: revert `SS_KLAVIYO_API_KEY` to backup, revoke the new key, investigate | — | — |

**Brand isolation preserved:** The new key is created in the SS Klaviyo account only. It cannot access RDD or SC data. The env var name `SS_KLAVIYO_API_KEY` is brand-prefixed, preventing cross-brand resolution.

**Do NOT:**
- Overwrite `Brands/SS/.env` automatically — manual edit only
- Use the RDD key as a substitute
- Add write scopes for Flows, Forms, Lists, or Segments (read-only is sufficient)

### Safe Steps for SC (W2Ua5v)

Identical to SS, substituting:
- Account: SC (W2Ua5v)
- Env file: `Brands/SC/.env`
- Env var: `SC_KLAVIYO_API_KEY`
- Key name: `SC-BF2026-full-read`

### After Both Keys Are Verified

Update documentary `requiredScopes` in brand configs (no runtime effect):

```json
"requiredScopes": ["Campaigns:Full", "Templates:Full", "Lists:Read", "Segments:Read", "Accounts:Read", "Flows:Read", "Forms:Read"]
```

Files to update:
- `config/brands/SS.config.json`
- `config/brands/SC.config.json`
- `config/brands/RDD.config.json` (if RDD key already has all 7 scopes)

---

## 5. Bruce's Outstanding Decisions

### Review of `bruce-clarification-request.md`

All 6 questions remain current and unanswered as of 14 October 2026.

| # | Question | Type | Urgency | Still Current? |
|---|----------|------|---------|---------------|
| 1 | Auto discount start: 19 Nov or 23 Nov? | Fact check | Before Nov setup | **YES** — no new evidence resolves this |
| 2 | "Sitewide" banner accuracy vs selected products | Fact check | Before banner design | **YES** |
| 3 | Two-code checkout: first-sub 10% + BF 15% | Technical | Before 13 Nov | **YES** — blocks coupon stacking promise |
| 4 | Playbook codes vs Lark calendar codes | Confirmation | Before code creation | **YES** — codes VIP10BF/BFRIDAY/CYBER10 conflict with RDDEARLY26/RDDBF26 |
| 5 | Missing 21 Nov + 27 Nov sends in Lark calendar | Calendar | **Before 27 Oct** | **YES** — blocks warm-up scheduling |
| 6 | SC calendar setup (not in Lark) | Calendar | **Before 27 Oct** | **YES** — blocks all SC campaign planning |

**Wording refinements (clarity only, no changes to Bruce's instructions):**

- Q3: Add note that we can pre-test with any two coupon codes in BigCommerce staging, without waiting for the actual BF codes
- Q5: Emphasise that the 21 Nov send is the customer loyalty send — the MOST IMPORTANT BF email — and has no calendar entry at all

### New Questions from Phase 2 (audience decisions)

| # | Question | Context | Urgency |
|---|----------|---------|---------|
| A1 | RDD Main BF (24 Nov) audience: which lists/segments combined? | Tq4SSq (13K) vs SgePwp (2.5K) vs union | Before 24 Nov |
| A2 | SS Last Chance (30 Nov): Engaged 240D union with customer list? | Send to both as audiences, or merge? | Before 30 Nov |
| A3 | SC primary subscriber list: Rp5ZJF or Vetxku? | Blocks all SC BF sends | **Before any SC setup** |
| A4 | RDD Last Chance: replace stale static list with dynamic 1-year segment? | RszNad is 5 months old (3K profiles, static) | Before 30 Nov |
| A5 | SC Welcome flow exception for BF teaser? | Playbook restricts SC flows to Q1 2027 | Before 27 Oct |

---

## 6. Approval-Ready Action Plan

### Phase A: Unblock (14–19 Oct) — Before SKU List

| # | Action | Brand | Resource | Change | Deadline | Dependencies | Risk | Test | Approval? |
|---|--------|-------|----------|--------|----------|-------------|------|------|-----------|
| A1 | Send Bruce clarification (6+5 questions) | All | Message | Send prepared message | **ASAP** | None | None | N/A | NO |
| A2 | Create SS API key with full-read scopes | SS | Klaviyo UI | New key, replace in .env | 17 Oct | SS Klaviyo login | LOW | verify-connectivity.js | NO |
| A3 | Create SC API key with full-read scopes | SC | Klaviyo UI | New key, replace in .env | 17 Oct | SC Klaviyo login | LOW | verify-connectivity.js | NO |
| A4 | Verify SS forms + list routing | SS | Klaviyo UI/API | Read-only check | 18 Oct | A2 complete | None | — | NO |
| A5 | Verify SC forms + list routing | SC | Klaviyo UI/API | Read-only check | 18 Oct | A3 complete | None | — | NO |
| A6 | Resolve SC subscriber list (Rp5ZJF vs Vetxku) | SC | Klaviyo UI | Read-only check | 18 Oct | A3 complete | None | — | NO |
| A7 | Verify SC sending domain DNS (DKIM/SPF) | SC | Klaviyo UI | Read-only check | 18 Oct | SC Klaviyo login | None | — | NO |
| A8 | Verify SS flows LIVE/DRAFT status | SS | Klaviyo UI/API | Read-only check | 18 Oct | A2 complete | None | — | NO |
| A9 | Check BigCommerce for existing 10% coupon | RDD/SS+SC | BigCommerce admin | Read-only check | 19 Oct | BigCommerce login | None | — | NO |
| A10 | Test two-code checkout (pre-emptive) | RDD | BigCommerce | Test order with any 2 codes | 19 Oct | BigCommerce access | None | Test order | NO |

### Phase B: October 27 Deadline Items (20–27 Oct)

| # | Action | Brand | Resource | Change | Deadline | Dependencies | Risk | Test | Approval? |
|---|--------|-------|----------|--------|----------|-------------|------|------|-----------|
| B1 | Receive SKU list v1 | All | Bruce | N/A | 20 Oct | Bruce | — | — | N/A |
| B2 | Add BF teaser to RDD pop-up(s) | RDD | Forms VVNF2R, U3ei4Y | Add text line | 27 Oct | None | MED | Preview + test signup | **YES** |
| B3 | Add BF teaser to SS pop-up | SS | SS live form(s) | Add text line | 27 Oct | A4 | MED | Preview + test signup | **YES** |
| B4 | Add BF teaser to SC pop-up | SC | SC live form(s) | Add text line | 27 Oct | A5, A6 | MED | Preview + test signup | **YES** |
| B5 | Verify/add Stack pop-up | Stack | Shopify | May need creation | 27 Oct | Shopify admin access | MED | Test on site | **YES** |
| B6 | Add BF line to RDD Welcome flow | RDD | Flow RK7XtN (LIVE) | Add text to Email 1 | 27 Oct | None | MED | Test signup → email | **YES** |
| B7 | Add BF line to SS Welcome flow | SS | SS Welcome flow | Add text to Email 1 | 27 Oct | A8 (must be LIVE) | MED | Test signup → email | **YES** |
| B8 | SC Welcome flow BF line | SC | SC Welcome flow | Add text to Email 1 | 27 Oct | **Bruce approval (A5 in §5)** | MED | Test signup → email | **YES — Bruce** |
| B9 | Verify 10% coupon active (RDD) | RDD | BigCommerce | Verify or create | 27 Oct | A9 | MED | Test purchase | **YES** |
| B10 | Verify 10% coupon active (SS/SC) | SS/SC | BigCommerce | Verify or create | 27 Oct | A9 | MED | Test purchase | **YES** |

### Phase C: Audience Segments (Can Start Now — Deadline 20 Nov)

| # | Action | Brand | Resource | Change | Deadline | Dependencies | Risk | Test | Approval? |
|---|--------|-------|----------|--------|----------|-------------|------|------|-----------|
| C1 | Create 7-day suppression segment | RDD | New segment | CREATE in Klaviyo | 20 Nov | None — can do NOW | LOW | Verify definition | NO |
| C2 | Create 7-day suppression segment | SS | New segment | CREATE in Klaviyo | 20 Nov | A2 (key upgrade) | LOW | Verify definition | NO |
| C3 | Create 7-day suppression segment | SC | New segment | CREATE in Klaviyo | 20 Nov | A3, brand isolation check | MED | Verify definition + isolation | NO |
| C4 | Create SS past-customer segment | SS | New segment | CREATE in Klaviyo | Before 21 Nov | A2 | LOW | Verify profile count | NO |
| C5 | Verify SC "SectorCare Customers" list | SC | List RKhGyB | Read-only check | Before 21 Nov | A3 | None | — | NO |
| C6 | Create SC past-customer segment (if needed) | SC | New segment | CREATE if RKhGyB inadequate | Before 21 Nov | C5, brand isolation check | MED | Verify + isolation | NO |
| C7 | Create RDD dynamic 1-year active segment | RDD | New segment | CREATE (replace stale list) | Before 30 Nov | Bruce decision (A4 in §5) | LOW | Compare count vs RszNad | NO |

---

## 7. Pre-SKU vs Post-SKU Actions

### Can proceed BEFORE October 20 (no SKU list needed)

| Action | Reason |
|--------|--------|
| A1–A10 (all Phase A unblock items) | Infrastructure, verification, and testing — no product data needed |
| B2–B8 (pop-ups and Welcome flow BF line) | Text change only — "members-only Black Friday code on 21 Nov" |
| B9–B10 (10% coupon verification) | Existing coupon, not BF-specific |
| C1–C6 (audience segments) | Audience definitions use order/engagement metrics, not product data |

### Require the October 20 SKU List

| Action | Reason |
|--------|--------|
| Hero product selection (by 24 Oct) | "Email hero OK = Y" column in SKU list |
| First warm-up email scheduling (24 Oct) | Needs hero product and category selection |
| BF email content writing (by 18 Nov) | Products, pricing, category mix all come from SKU list |
| Coupon code creation (by 13 Nov) | Codes must apply only to "Email 15% code = Y" products |
| Low-price acrylic email (9–20 Nov) | Products under $10 — from SKU list |

---

## 8. October 27 Deadline Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Bruce does not respond to Q5+Q6 before 27 Oct | MEDIUM | HIGH — 21 Nov and 27 Nov sends have no calendar entries; SC has no calendar at all | Escalate Q5+Q6 urgency in the clarification message; prepare to create calendar entries independently if approved |
| SS/SC API key upgrade delayed (no Klaviyo login access) | LOW | MEDIUM — blocks programmatic flow/form verification | Fall back to manual Klaviyo UI checks |
| Two-code checkout fails in BigCommerce | MEDIUM | HIGH — breaks the stacking promise to subscribers | Test pre-emptively with any two codes; report result to Bruce immediately |
| Stack Shopify pop-up does not exist | MEDIUM | LOW — Stack has no BF emails; pop-up is for subscriber growth only | Create a basic Shopify email capture; lower priority than RDD/SS/SC |
| SC Welcome flow restriction blocks BF teaser | HIGH (playbook says Q1 2027) | MEDIUM — SC new subscribers won't see BF preview | Use form-level success message as fallback; ask Bruce for an exception |
| SKU list v1 delayed past 20 Oct | LOW | HIGH — blocks hero selection, warm-up email, all content work | Bruce has committed to 20 Oct; cannot mitigate |

---

## 9. Summary: What Needs Approval

### From Bruce (6 original + 5 new questions)

1. Auto discount start date (19 Nov vs 23 Nov)
2. "Sitewide" banner wording accuracy
3. Two-code checkout feasibility
4. Playbook codes vs Lark calendar codes
5. Missing 21 Nov + 27 Nov sends in Lark — **urgent, before 27 Oct**
6. SC calendar setup — **urgent, before 27 Oct**
7. RDD Main BF audience composition (A1)
8. SS Last Chance audience union approach (A2)
9. SC primary subscriber list (A3) — **urgent, blocks all SC setup**
10. RDD Last Chance: dynamic segment to replace stale list (A4)
11. SC Welcome flow BF teaser exception (A5)

### From Victavios (self-approval, per Phase 1.6 action matrix)

- API key upgrades (SS + SC)
- Segment creation (7-day suppression × 3, past-customers × 1–2)
- Read-only verification of forms, flows, lists, segments
- Pre-emptive two-code checkout test

### Requires explicit user approval before execution

- All pop-up text changes (B2–B5)
- Welcome flow BF line additions (B6–B8)
- Coupon creation/modification (B9–B10)

---

_Prepared 14 October 2026. All external operations remain READ-ONLY until explicit approval._
