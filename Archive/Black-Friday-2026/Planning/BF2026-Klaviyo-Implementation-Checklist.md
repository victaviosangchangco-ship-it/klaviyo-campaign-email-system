# BF 2026 — Klaviyo Implementation Checklist

**Date:** 13 October 2026
**Author:** Victavios
**Purpose:** Concrete pre-implementation steps before SKU list v1 arrives (20 Oct)
**Status:** Ready for execution (read-only investigation complete)

---

## 1. API Key Replacement — SS and SC

### Why

SS (T7SuPP) and SC (W2Ua5v) API keys are missing `Flows:Read` and `Forms:Read` scopes.
Klaviyo API keys are **immutable** — scopes cannot be added to an existing key. New keys
must be created with the full scope set.

### Current scopes (confirmed Phase 1.6)

`Campaigns:Full`, `Templates:Full`, `Lists:Read`, `Accounts:Read`

### Required scopes (least-privilege for BF readiness + campaign operations)

| Scope | Purpose |
|-------|---------|
| `Campaigns:Full` | Draft creation, template assignment, campaign management |
| `Templates:Full` | Template upsert for campaign HTML |
| `Lists:Read` | Audience list enumeration and verification |
| `Segments:Read` | Segment enumeration (used by segment-service.js but not in current requiredScopes) |
| `Accounts:Read` | Account verification, sender fallback resolution |
| `Flows:Read` | Flow LIVE/DRAFT status verification (currently missing) |
| `Forms:Read` | Sign-up form verification (currently missing) |

**Do NOT add write scopes** for Flows, Forms, Lists, or Segments unless explicitly needed.
The platform's BF work is read-audit + campaign-draft only.

### Steps — Safety Sector (T7SuPP)

1. Log into Klaviyo at https://www.klaviyo.com with the SS account credentials
2. Navigate to **Account > Settings > API Keys**
3. Click **Create Private API Key**
4. Name it: `SS-BF2026-restricted` (or similar descriptive name)
5. Select these scopes ONLY:
   - `Campaigns` → Full Access
   - `Templates` → Full Access
   - `Lists` → Read Only
   - `Segments` → Read Only
   - `Accounts` → Read Only
   - `Flows` → Read Only
   - `Forms` → Read Only
6. Click **Create**
7. Copy the new key value (it is shown only once)
8. Open `Brands/SS/.env` in a text editor
9. Replace the value of `SS_KLAVIYO_API_KEY` with the new key
10. **Do NOT delete the old key yet** — keep it until the new key is verified

### Verification — Safety Sector

```bash
node platform/integrations/klaviyo/verify-connectivity.js --brand SS
```

Expected output: account ID `T7SuPP`, account name contains "Safety Sector".

Then verify the new scopes work:

```bash
node platform/integrations/klaviyo/verify-lists.js --brand SS
node platform/integrations/klaviyo/verify-segments.js --brand SS
```

If all pass, the old key can be revoked in the Klaviyo UI.

### Steps — SectorCare (W2Ua5v)

Repeat the same process for SC:

1. Log into Klaviyo with SC account credentials
2. Account > Settings > API Keys > Create Private API Key
3. Name: `SC-BF2026-restricted`
4. Same 7 scopes as SS above
5. Copy key → replace `SC_KLAVIYO_API_KEY` in `Brands/SC/.env`
6. Verify:

```bash
node platform/integrations/klaviyo/verify-connectivity.js --brand SC
node platform/integrations/klaviyo/verify-lists.js --brand SC
node platform/integrations/klaviyo/verify-segments.js --brand SC
```

### After both keys are verified

Update `requiredScopes` in the brand configs to match reality:

- `config/brands/SS.config.json` → update `requiredScopes` array
- `config/brands/SC.config.json` → update `requiredScopes` array
- `config/brands/RDD.config.json` → update `requiredScopes` array (if RDD key also has all 7)
- `platform/integrations/klaviyo/config.js` → update DEFAULTS

This is documentation only (no runtime effect) but keeps configs accurate.

---

## 2. Existing Audiences — Verified Inventory

### RDD (Account XAUdQX)

**Lists:**
| ID | Name | BF Role |
|----|------|---------|
| SgePwp | Email List | Main BF audience candidate (broadest list) |
| Tq4SSq | Active Users in last 30 weeks | — |
| RszNad | Active in the last one year (clone) | **Last Chance (30 Nov)** |

**Segments:**
| ID | Name | BF Role |
|----|------|---------|
| SrNMNT | RDD \| All Purchasers \| All time | **Early Access (21 Nov)** — verify definition |
| RJbEzz | 60D Active | — |

**Missing:**
- 7-day purchaser suppression segment → **CREATE**
- Decision needed: Main BF (24 Nov) = "Email List" (SgePwp) alone, or a combined segment?

### SS (Account T7SuPP)

**Lists:**
| ID | Name | BF Role |
|----|------|---------|
| QWJ2Rr | All | — |
| TvB2sC | Email List | — |
| Y6Axmi | Safety Sector Customer List | **Last Chance** (union component) |
| S6wERj | Rdd Customer List | **IGNORE** — setup artifact, not real SS data |
| SNbT7E | unsuscribed list | **IGNORE** — migration artifact |
| SuWqm4 | New List 01/08 | **IGNORE** — test artifact |
| TGJvmP | Role Accounts (Cautious) | — |

**Segments:**
| ID | Name | BF Role |
|----|------|---------|
| Tdv6tq | Engaged 240D | **Last Chance (30 Nov)** (union component) |
| UuyeSE | 60D Active Customers | **Main BF (24 Nov)** |

**Missing:**
- All-time purchaser segment → **CREATE** (Early Access)
- 7-day purchaser suppression segment → **CREATE**
- Decision needed: Last Chance = Tdv6tq alone, union with Y6Axmi, or send to both?

### SC (Account W2Ua5v)

**Lists (9 total, live audit 13 Oct):**
| ID | Name | BF Role |
|----|------|---------|
| Rp5ZJF | All Subscribers | **Primary subscriber list candidate** |
| Vetxku | SC - All Subscribers | **Primary subscriber list candidate** (brand-prefixed = likely intended primary) |
| RKhGyB | SectorCare Customers | **Early Access candidate** (if all purchasers) |
| TBZWeJ | SectorCare Subscribers | — |
| TqLX9s | Email List | — |
| VQdTgy | Text Messaging List | — (SMS, not email) |
| W43eEe | SectorCare B2B Contacts | — (B2B-specific) |
| WQEzTm | NDIS Enquiries | — (NDIS-specific) |
| Xy2wrD | Preview List | — (internal testing) |

**Segments:**
| ID | Name | BF Role |
|----|------|---------|
| Rs8XaC | SC - VIP Eligible | — |
| TiVTA2 | SC - Winback Eligible | — |

**Missing:**
- Verify RKhGyB vs need for new past-customer segment → **VERIFY** then potentially CREATE
- Resolve Rp5ZJF vs Vetxku (see Section 3)
- 7-day purchaser suppression segment → **CREATE**

---

## 3. SC Subscriber List Resolution (Rp5ZJF vs Vetxku)

### What we know (live audit 13 Oct)

Two lists with overlapping names exist in the SC account:

| ID | Name | Codebase references | Campaign usage |
|----|------|---------------------|----------------|
| Rp5ZJF | All Subscribers | BF reports only | None found |
| Vetxku | SC - All Subscribers | BF reports only | None found |

Neither is set in SC.config.json (audience is null). Neither appears in any SC campaign HTML.
Profile counts are unavailable via API (requires Klaviyo UI).

**Naming convention suggests Vetxku** ("SC - All Subscribers") is the intended primary — the
"SC -" prefix indicates deliberate brand-scoped creation. "All Subscribers" (Rp5ZJF) may be
Klaviyo's auto-created default list. However, naming alone is not proof.

### How to resolve (manual Klaviyo UI check)

1. Log into Klaviyo SC account (W2Ua5v)
2. Navigate to **Audience > Lists & Segments**
3. For each list, check:
   - **Profile count** (which is larger?)
   - **Created date** (which came first?)
   - **Last updated** (which is actively receiving subscribers?)
   - **Opt-in settings** (single opt-in vs double opt-in)
4. Check **Flows > Welcome Series** — which list triggers it?
5. Check **Sign-up Forms** — which list do forms route to?
6. Check any existing SC campaigns — which list was used as audience?

### Decision criteria

- The primary list is the one that: (a) triggers the Welcome flow, (b) receives form signups,
  and (c) has been used in recent campaigns.
- The other is likely a duplicate or renamed copy. If unused, it can be archived.
- **Do not delete either list** until the primary is confirmed.

### After resolution

Update `config/brands/SC.config.json`:
```json
"audience": {
  "name": { "value": "<winning list name>", "confidence": "Confirmed" },
  "id": { "value": "<winning list ID>", "confidence": "Confirmed" }
}
```

---

## 4. SC Sending Configuration

### Current state (verified 13 Oct 2026 via live API)

- `config/brands/SC.config.json` has `sender.fromEmail: null`
- Code fallback: `resolveSender()` in `draft-campaign-service.js` calls `GET /accounts/`
  and reads `default_sender_email`
- **Live verification (today):** `verify-draft-campaign.js --brand SC` confirmed:
  - From email: `sales@sectorcare.com.au` (account default)
  - From label: `SectorCare`
  - Reply-to: `sales@sectorcare.com.au`
  - Source: `account-default` (config sender is null, fallback to account)
- SC account W2Ua5v is live and accessible

### Remaining manual verification (Klaviyo UI)

The API fallback confirms the sender works for draft creation. For full sending assurance,
verify domain DNS in the Klaviyo UI:

1. Log into Klaviyo SC account (W2Ua5v)
2. Navigate to **Account > Settings > Domains**
3. Check sending domain verification status for `sectorcare.com.au`:
   - DKIM: verified?
   - SPF: verified?
   - Domain alignment: verified?

### After UI verification

Update `config/brands/SC.config.json`:
```json
"sender": {
  "fromEmail": { "value": "sales@sectorcare.com.au", "confidence": "Confirmed" },
  "fromName": { "value": "SectorCare", "confidence": "Confirmed" },
  "replyToEmail": { "value": "sales@sectorcare.com.au", "confidence": "Confirmed" }
}
```

If domain DNS is NOT verified: flag for action — the sender works for draft creation but
emails may have deliverability issues without verified DKIM/SPF.

---

## 5. Proposed Segment Definitions

### 5A. Seven-Day Purchaser Suppression (all 3 brands)

**Create in:** RDD (XAUdQX), SS (T7SuPP), SC (W2Ua5v)

**Segment name:** `BF 2026 | 7-Day Purchaser Suppression`

**Definition (Klaviyo Segment Builder):**
```
What someone has done (or not done)
  → Placed Order
  → at least once
  → in the last 7 days
```

**Type:** Dynamic (auto-updates — anyone who ordered in the rolling 7-day window is
automatically included/excluded)

**Usage:** Added as an exclusion segment on every BF send from 21 Nov onwards.

**Brand isolation:** Each brand's segment is created in its own Klaviyo account. The "Placed
Order" metric comes from that brand's BigCommerce integration, so it's automatically
brand-specific.

**Verification after creation:**
- Check that the segment populates (may have 0 profiles if no orders in 7 days — that's OK)
- Confirm the metric is "Placed Order" (not "Ordered Product" which is per-item, not per-order)
- Confirm the timeframe is "in the last 7 days" (rolling, not fixed date)

### 5B. All-Time Purchasers — SS

**Create in:** SS (T7SuPP)

**Segment name:** `SS | All Purchasers | All Time`

**Definition:**
```
What someone has done (or not done)
  → Placed Order
  → at least once
  → over all time
```

**Usage:** Early Access audience (21 Nov) — all past SS customers.

### 5C. All-Time Purchasers — SC (if needed)

**Create in:** SC (W2Ua5v) — **only if** "SectorCare Customers" (RKhGyB) does NOT contain
all past purchasers.

**Segment name:** `SC | All Purchasers | All Time`

**Definition:** Same as SS above.

**Decision required:** Check RKhGyB in the Klaviyo UI first. If it's a manually-maintained list
(not a dynamic segment based on Placed Order), it may be incomplete. In that case, create the
segment.

### 5D. RDD Past-Customer Segment — Verify

**Existing:** "RDD | All Purchasers | All time" (SrNMNT) — created 13 Oct 2026.

**Verify in Klaviyo UI:**
1. Navigate to Audience > Segments > SrNMNT
2. Confirm definition is: Placed Order → at least once → over all time
3. Confirm profile count is reasonable (should be > 0)

---

## 6. October 27 Execution Checklist

### 6A. Sign-Up Pop-Ups (all 4 sites)

| # | Action | Account | Status |
|---|--------|---------|--------|
| 1 | Verify RDD pop-up routes to "Email List" (SgePwp) | RDD (XAUdQX) | TO DO |
| 2 | Verify SS has a live pop-up routing to correct list | SS (T7SuPP) | TO DO — needs `Forms:Read` scope |
| 3 | Verify SC has a live pop-up routing to correct list | SC (W2Ua5v) | TO DO — needs `Forms:Read` scope |
| 4 | Verify Stack has a live pop-up (Shopify) | Stack | TO DO — separate platform |
| 5 | Add BF teaser line to all 4 pop-ups: "Subscribers also get a members-only Black Friday code on 21 Nov" | All | TO DO |
| 6 | Test: new signup → correct list → Welcome flow triggers | All | TO DO |

**Dependency:** SS/SC form verification requires the `Forms:Read` scope upgrade (Task 1).

### 6B. First-Subscription 10% Coupon

| # | Action | Where | Status |
|---|--------|-------|--------|
| 1 | Check if 10% coupon exists in BigCommerce (RDD store) | BigCommerce `ugqmr0qfvf` > Marketing > Promotions | TO DO |
| 2 | Check if 10% coupon exists in BigCommerce (SS/SC shared store) | BigCommerce `498h0egvgn` > Marketing > Promotions | TO DO |
| 3 | Verify one-use-per-person restriction | BigCommerce coupon settings | TO DO |
| 4 | Test stacking: 10% coupon + BF 15% code on same order | BigCommerce checkout | **BLOCKED** — needs BF codes created first (11/13 deadline) |
| 5 | Test stacking: 10% coupon + auto 5% discount on same order | BigCommerce checkout | **BLOCKED** — needs auto discount set up |
| 6 | Check Stack (Shopify) 10% coupon | Shopify admin | TO DO |

**Technical concern:** BigCommerce typically allows only ONE coupon code per order. If the 10%
first-sub coupon is a code (not an automatic rule), stacking with the BF code may be impossible.
This is Bruce Q3 — awaiting response.

### 6C. Welcome Flow BF Line

| # | Action | Account | Status |
|---|--------|---------|--------|
| 1 | Add BF teaser to RDD Welcome flow Email 1 | RDD (XAUdQX) | TO DO — flow is LIVE |
| 2 | Verify SS Welcome flow exists and is LIVE | SS (T7SuPP) | TO DO — needs `Flows:Read` scope |
| 3 | Add BF teaser to SS Welcome flow Email 1 | SS (T7SuPP) | TO DO |
| 4 | Verify SC Welcome flow exists | SC (W2Ua5v) | TO DO — needs `Flows:Read` scope |
| 5 | SC flow modifications restricted per playbook Q1 2027 | SC (W2Ua5v) | **BLOCKED** — do NOT modify SC flows |
| 6 | Check Stack Welcome flow (Shopify) | Stack | TO DO |

**SC restriction:** Bruce's playbook restricts SC flow work to Q1 2027 backlog. Do not alter
SC flows for BF. If a BF line is needed in SC's Welcome flow, get Bruce's explicit approval
first.

**Temporary change:** The BF line must be removed after 1 Dec. Do not restructure flows.

### 6D. Audience & Suppression Readiness

| # | Action | Account | Deadline |
|---|--------|---------|----------|
| 1 | Verify RDD SrNMNT segment definition | RDD | Before 21 Nov |
| 2 | Create SS past-customer segment | SS | Before 21 Nov |
| 3 | Verify SC RKhGyB list (or create segment) | SC | Before 21 Nov |
| 4 | Create 7-day suppression segment (RDD) | RDD | Before 20 Nov |
| 5 | Create 7-day suppression segment (SS) | SS | Before 20 Nov |
| 6 | Create 7-day suppression segment (SC) | SC | Before 20 Nov |

---

## 7. Dependencies Requiring Bruce's Decision

These are the 6 questions from `bruce-clarification-request.md` plus 3 new audience questions:

| # | Question | Impact | Urgency |
|---|----------|--------|---------|
| B1 | Auto discount start: 19 Nov or 23 Nov? | Stacking rules, early access design | Before Nov setup |
| B2 | "Sitewide" banner accuracy vs selected products | Banner copy | Before banner design |
| B3 | Two-code checkout: first-sub 10% + BF 15% | Coupon stacking promise | Before 13 Nov |
| B4 | Playbook codes vs Lark calendar codes | Which codes to create | Before code creation |
| B5 | Missing 21 Nov + 27 Nov sends in Lark | Calendar completeness | **Before 27 Oct** |
| B6 | SC calendar setup (not in Lark) | SC campaign planning | **Before 27 Oct** |
| A1 | RDD Main BF (24 Nov): "Email List" alone or combined segment? | Audience size | Before 24 Nov |
| A2 | SS Last Chance (30 Nov): "Engaged 240D" alone or union with customer list? | Audience composition | Before 30 Nov |
| A3 | SC primary subscriber list: Rp5ZJF or Vetxku? | All SC BF sends | **Before any SC setup** |

**B5, B6, and A3 are the most time-sensitive.** B5 and B6 block the 27 Oct warm-up timeline.
A3 blocks all SC audience configuration.

---

## 8. Safe Implementation Order

### Week of 13–19 Oct (this week)

| Step | Action | Risk | Reversible? |
|------|--------|------|-------------|
| 1 | **Send Bruce clarification** (6 questions) | None | N/A |
| 2 | **Create SS API key** (Klaviyo UI) | Low — old key stays active | Yes — revert to old key |
| 3 | **Verify SS key** (`verify-connectivity.js --brand SS`) | None — read-only | N/A |
| 4 | **Create SC API key** (Klaviyo UI) | Low — old key stays active | Yes — revert to old key |
| 5 | **Verify SC key** (`verify-connectivity.js --brand SC`) | None — read-only | N/A |
| 6 | **Resolve SC subscriber list** (UI check of Rp5ZJF vs Vetxku) | None — read-only | N/A |
| 7 | **Verify SC sending domain** (UI check) | None — read-only | N/A |

### Week of 20–26 Oct

| Step | Action | Risk | Reversible? |
|------|--------|------|-------------|
| 8 | **Receive SKU list v1** (from Bruce, expected 20 Oct) | N/A | N/A |
| 9 | **Verify RDD SrNMNT segment** (UI check) | None | N/A |
| 10 | **Create SS past-customer segment** (UI) | Low | Yes — delete segment |
| 11 | **Create SC past-customer segment** (if needed, UI) | Low | Yes — delete segment |
| 12 | **Verify pop-ups** (all 4 sites) | None — read-only check | N/A |
| 13 | **Add BF teaser to pop-ups** (Klaviyo UI) | Medium — visible to users | Yes — remove text |
| 14 | **Add BF line to Welcome flows** (RDD, SS — NOT SC) | Medium — visible to new subscribers | Yes — remove text |
| 15 | **Verify 10% coupon** (BigCommerce check) | None — read-only | N/A |

### Week of 27 Oct – 2 Nov (Oct 27 deadline)

| Step | Action | Risk | Reversible? |
|------|--------|------|-------------|
| 16 | **Oct 27 checkpoint:** pop-ups live, coupon active, Welcome flow updated | — | — |
| 17 | **Begin warm-up emails** (first BF teaser in weekly cadence) | Low | N/A |

### Week of 10–20 Nov

| Step | Action | Risk | Reversible? |
|------|--------|------|-------------|
| 18 | **Create 7-day suppression segments** (all 3 brands, Klaviyo UI) | Low | Yes — delete segments |
| 19 | **Create BF coupon codes** in BigCommerce (13 Nov deadline) | Medium | Yes — delete codes |
| 20 | **Test all codes** (18 Nov deadline) | None — test orders | N/A |
| 21 | **Final segment verification** (20 Nov) | None | N/A |

---

## 9. Validation Checks (Post-Implementation)

### After API key replacement (Steps 2–5)

```bash
# SS verification
node platform/integrations/klaviyo/verify-connectivity.js --brand SS
node platform/integrations/klaviyo/verify-lists.js --brand SS
node platform/integrations/klaviyo/verify-segments.js --brand SS

# SC verification
node platform/integrations/klaviyo/verify-connectivity.js --brand SC
node platform/integrations/klaviyo/verify-lists.js --brand SC
node platform/integrations/klaviyo/verify-segments.js --brand SC
```

Confirm: correct account ID returned, all lists/segments visible, no 403 errors.

### After segment creation (Steps 10–11, 18)

For each new segment:
1. Open in Klaviyo UI → confirm definition matches Section 5
2. Check profile count is reasonable (> 0 for past-customer; may be 0 for 7-day suppression)
3. Confirm segment is "Dynamic" (not static/manual)
4. Confirm metric is "Placed Order" (not "Ordered Product")

### After SC list resolution (Step 6)

1. Confirm chosen list has profiles
2. Confirm chosen list is the one triggered by sign-up forms
3. Confirm chosen list is the one used in Welcome flow
4. Update SC.config.json with correct audience name and ID

### After sending domain verification (Step 7)

1. Confirm `sales@sectorcare.com.au` is the default sender
2. Confirm DKIM and SPF are verified for `sectorcare.com.au`
3. Update SC.config.json with confirmed sender values

---

## 10. First Concrete Action

**Action:** Create a replacement API key for Safety Sector (T7SuPP) in the Klaviyo UI.

**Account:** Safety Sector — log in at https://www.klaviyo.com with SS credentials.

**Path:** Account > Settings > API Keys > Create Private API Key

**Scopes:** Campaigns (Full), Templates (Full), Lists (Read), Segments (Read),
Accounts (Read), Flows (Read), Forms (Read)

**Then:** Copy the key → paste into `Brands/SS/.env` as `SS_KLAVIYO_API_KEY` → run
`node platform/integrations/klaviyo/verify-connectivity.js --brand SS` to confirm.

This unblocks the SS flow and form verification needed for the October 27 checklist,
and it's the lowest-risk action with the highest downstream impact.

---

_Prepared 13 October 2026. All external operations remain READ-ONLY until explicit approval._
