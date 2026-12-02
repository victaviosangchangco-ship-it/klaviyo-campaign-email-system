# BF2026 Phase 2B — Step 5 Results

**Date:** 2026-10-15
**Executed by:** Claude (automated, read-only)
**Scope:** RDD audience strategy + SS/SC API key requirements + next implementation plan

---

## 1. RDD Audience Strategy — Campaign-Level Approach

### Why a Separate Union Segment Is NOT Necessary

The user correctly flagged that Klaviyo's `profile-group-membership` condition type restricts
`group_ids` to **list IDs only** — dynamic segment IDs are not supported in that condition.
This makes the proposed "BF Union Audience" segment unworkable as originally designed (it
would need to reference `RJbEzz`, a dynamic segment, via `group_ids`).

**However, the problem is already solved at the campaign level.** The platform's draft
campaign service (`platform/integrations/klaviyo/draft-campaign-service.js`) supports
multiple audience IDs in the `audiences.included` array. Both lists and segments can be
included together. Klaviyo deduplicates overlapping recipients automatically — a profile
appearing in multiple included audiences receives the campaign exactly once.

**Recommendation: Use campaign-level multi-audience targeting. Do not create a union segment.**

This is simpler, uses a proven code path, and avoids the `profile-group-membership`
limitation entirely.

### How It Works

The campaign payload builder (`buildCampaignPayload()`) accepts:
- `includedAudienceIds` — array of list and/or segment IDs
- `excludedAudienceIds` — array of list and/or segment IDs (default: empty)

```js
audiences: {
  included: ['SgePwp', 'Tq4SSq', 'RJbEzz'],   // lists + segments together
  excluded: ['XYFRUs']                           // 7-day purchaser suppression
}
```

Klaviyo sends to the UNION of all included audiences, MINUS all excluded audiences, with
automatic profile deduplication.

### Email Marketing Consent

Klaviyo enforces email marketing consent at the **campaign send level** — profiles who are
not subscribed to email marketing are automatically excluded at send time, regardless of
audience membership. This applies to all audience types (lists and segments).

**No segment-level consent condition is needed.** The campaign send gate handles it.

Purchase or checkout activity alone does NOT grant permission to receive marketing — consent
is enforced separately by Klaviyo's platform.

### Available RDD Audiences

| ID | Type | Name | Profile Count | Opt-in |
|----|------|------|---------------|--------|
| `SgePwp` | List | Email List | 2,543 | double_opt_in |
| `Tq4SSq` | List | Active Users in last 30 weeks | 12,986 | single_opt_in |
| `RJbEzz` | Segment | 60D Active Customers | Unknown | N/A (dynamic) |
| `TikLgF` | Segment | RDD BF 1-Year Active (MPP-Safe) | 10,757 | N/A (dynamic) |
| `XYFRUs` | Segment | RDD BF 7-Day Purchaser Suppression | 223 | N/A (dynamic) |

---

## 2. Recommended RDD Audience Setup Per BF Send

### November 21 (Friday) — Early Access

**Purpose:** Reward highest-value subscribers with early access to BF deals.

| Setting | Value |
|---------|-------|
| **Included** | `TikLgF` (1-Year Active MPP-Safe — 10,757 profiles) |
| **Excluded** | `XYFRUs` (7-Day Purchaser Suppression) |
| **Estimated sendable** | ~10,500 (after consent + suppression filtering) |

**Rationale:** The 1-Year Active segment captures genuinely engaged profiles (clicked email,
purchased, or started checkout in 365 days). This is a premium, high-intent audience — ideal
for early access. Using this segment alone (not the full union) creates a meaningful
distinction between early-access recipients and the broader Nov 24 audience.

**Alternative (if marketing prefers a narrower VIP):** Intersect `TikLgF` with purchase
history — e.g., profiles in `TikLgF` who also Placed Order in the last 180 days. This would
require a new segment (not yet created).

---

### November 24 (Monday) — Main Black Friday

**Purpose:** Maximum reach to all qualifying subscribers.

| Setting | Value |
|---------|-------|
| **Included** | `SgePwp` (Email List) + `Tq4SSq` (Active Users 30w) + `RJbEzz` (60D Active) |
| **Excluded** | `XYFRUs` (7-Day Purchaser Suppression) |
| **Estimated sendable** | ~13,000–15,000 unique (after dedup + consent + suppression) |

**Rationale:** All three source audiences combined provide maximum BF reach. Klaviyo
deduplicates overlapping profiles. The 7-day suppression excludes customers who already
purchased this week (including early-access converters from Nov 21).

**Why not include `TikLgF` too?** `TikLgF` likely overlaps almost entirely with the three
sources above (it's based on engagement signals that would place profiles in at least one of
the three). Including it adds no meaningful reach but does no harm either. Optional.

---

### November 27 (Thursday) — Mid-BF / Cyber Thursday

**Purpose:** Re-engage non-converters and reach remaining audience.

| Setting | Value |
|---------|-------|
| **Included** | `SgePwp` + `Tq4SSq` + `RJbEzz` (same as Nov 24) |
| **Excluded** | `XYFRUs` (7-Day Purchaser Suppression — now includes Nov 21 + Nov 24 converters) |
| **Estimated sendable** | ~12,500–14,500 (reduced by Nov 21–24 purchasers) |

**Rationale:** Same broad audience, but the rolling 7-day suppression naturally excludes
anyone who purchased after Nov 21 (captured by the dynamic rolling window). No manual
audience adjustment needed — the suppression segment auto-updates.

**Fatigue consideration:** If email fatigue is a concern, consider creating an additional
exclusion for "Clicked Nov 24 email but did not purchase" or reducing to `TikLgF` only.
This is a marketing decision, not a technical requirement.

---

### November 30 (Sunday) — Last Chance

**Purpose:** Final urgency push before BF ends.

| Setting | Value |
|---------|-------|
| **Included** | `SgePwp` + `Tq4SSq` + `RJbEzz` (same as Nov 24) |
| **Excluded** | `XYFRUs` (7-Day Purchaser Suppression — now includes all Nov 24–30 converters) |
| **Estimated sendable** | ~12,000–14,000 (further reduced by mid-BF purchasers) |

**Rationale:** Broadest audience with maximum urgency. The suppression segment has been
accumulating purchasers all week, so only non-converters remain. This is the right audience
for a "last chance" message.

---

### Summary Table

| Date | Send | Included | Excluded | Est. Reach |
|------|------|----------|----------|------------|
| Nov 21 | Early Access | `TikLgF` | `XYFRUs` | ~10,500 |
| Nov 24 | Main BF | `SgePwp` + `Tq4SSq` + `RJbEzz` | `XYFRUs` | ~13,000–15,000 |
| Nov 27 | Cyber | `SgePwp` + `Tq4SSq` + `RJbEzz` | `XYFRUs` | ~12,500–14,500 |
| Nov 30 | Last Chance | `SgePwp` + `Tq4SSq` + `RJbEzz` | `XYFRUs` | ~12,000–14,000 |

The suppression `XYFRUs` auto-shrinks the sendable audience each day as new purchases occur
— this is by design and requires no manual intervention.

---

## 3. Is a Separate RDD Union Segment Necessary?

**No.** A union segment is unnecessary because:

1. **Campaign-level multi-audience is already supported** — the platform's `audiences.included`
   array accepts multiple list + segment IDs together.
2. **Klaviyo deduplicates automatically** — a profile in multiple included audiences receives
   the campaign once.
3. **The `profile-group-membership` condition type does not support segment IDs** — only list
   IDs. Since `RJbEzz` is a segment, a union segment referencing it would require
   workarounds (duplicating its conditions inline), adding complexity with no benefit.
4. **Campaign-level exclusion is the correct pattern for suppression** — `XYFRUs` belongs in
   `audiences.excluded`, not baked into a union segment where it would be less flexible.
5. **Consent enforcement happens at send time** — Klaviyo's platform-level consent check
   covers all audience types, making a segment-level consent condition redundant.

**Recommendation: Drop the union segment from the BF plan. Use campaign-level audience
configuration exclusively.**

---

## 4. SS and SC Replacement API Key Requirements

### Current State

The existing `requiredScopes` in all three brand configs lists only 4 scopes:
```
Campaigns:Full, Templates:Full, Lists:Read, Accounts:Read
```

This is **incomplete**. The platform code also calls the Segments API, and BF preparation
work requires additional scopes.

### Platform Code Scope Audit

The platform's Klaviyo integration code (`platform/integrations/klaviyo/`) makes API calls
to these endpoints:

| Endpoint | Methods | Required Scope |
|----------|---------|----------------|
| `/api/accounts/` | GET | Accounts: Read |
| `/api/campaigns/` | GET, POST, PATCH | Campaigns: Read + Write |
| `/api/campaign-messages/` | GET, PATCH | Campaigns: Read + Write |
| `/api/campaign-message-assign-template/` | POST | Campaigns: Write |
| `/api/campaign-recipient-estimation-jobs/` | GET, POST | Campaigns: Read |
| `/api/campaign-recipient-estimations/` | GET | Campaigns: Read |
| `/api/templates/` | GET, POST, PATCH | Templates: Read + Write |
| `/api/lists/` | GET | Lists: Read |
| `/api/lists/{id}/` | GET | Lists: Read |
| `/api/segments/` | GET | Segments: Read |
| `/api/segments/{id}/` | GET | Segments: Read |

**Not used in platform code** (but needed for BF preparation via MCP connector):
- Flows: Read (audit Welcome flows, check flow triggers)
- Forms: Read (audit sign-up forms, verify subscriber routing)
- Segments: Write (create BF segments — currently done via MCP, but useful for automation)
- Profiles: Read (verify segment membership, check consent status)
- Metrics: Read (verify metric IDs for segment definitions)
- Events: Read (verify event data for targeting)

### Required Scopes for Replacement Keys

**Minimum (platform code only):**

| Scope | Level | Reason |
|-------|-------|--------|
| Accounts | Read | Account identity verification |
| Campaigns | Read + Write | Create/update draft campaigns, recipient estimation |
| Templates | Read + Write | Create/update HTML templates, assign to campaigns |
| Lists | Read | Resolve audience list names/IDs |
| Segments | Read | Resolve audience segment names/IDs |

**Recommended (platform + BF preparation):**

| Scope | Level | Reason |
|-------|-------|--------|
| Accounts | Read | Account identity verification |
| Campaigns | Read + Write | Create/update draft campaigns |
| Templates | Read + Write | Create/update HTML templates |
| Lists | Read | Resolve audience lists |
| Segments | Read + Write | Resolve + create BF segments |
| Profiles | Read | Verify segment membership, consent status |
| Metrics | Read | Verify metric IDs for segment definitions |
| Flows | Read | Audit Welcome flows, check flow triggers |
| Forms | Read | Audit sign-up forms, verify subscriber routing |
| Events | Read | Verify event data |
| Tags | Read + Write | Tag BF campaigns/segments for organization |
| Images | Read + Write | Upload/manage campaign images |

**Note on Catalogs scope:** Not required unless the BF project needs to audit the Klaviyo
product catalog feed. BigCommerce products are resolved directly via the BigCommerce API,
not through Klaviyo's catalog. Include Catalogs:Read only if a catalog sync audit is planned.

---

## 5. Manual API Key Replacement Procedure

### Prerequisites

- Admin access to the SS Klaviyo account (`T7SuPP`)
- Admin access to the SC Klaviyo account (`W2Ua5v`)
- Access to the local project directory (for `.env` file updates)

### Procedure (repeat for each brand: SS and SC)

**Step 1: Create the new private API key**

1. Log into the brand's Klaviyo account:
   - **SS:** `https://www.klaviyo.com/settings/account/api-keys` (account `T7SuPP`)
   - **SC:** `https://www.klaviyo.com/settings/account/api-keys` (account `W2Ua5v`)
2. Click **"Create Private API Key"**
3. Name the key: `BF2026-Full-Scope-SS` or `BF2026-Full-Scope-SC`
4. Select the following scopes:

   | Scope | Access |
   |-------|--------|
   | Accounts | Read |
   | Campaigns | Full Access (Read + Write) |
   | Events | Read |
   | Flows | Read |
   | Forms | Read |
   | Images | Full Access (Read + Write) |
   | Lists | Read |
   | Metrics | Read |
   | Profiles | Read |
   | Segments | Full Access (Read + Write) |
   | Tags | Full Access (Read + Write) |
   | Templates | Full Access (Read + Write) |

5. Click **"Create Key"**
6. **Immediately copy the full key** — it is shown only once and cannot be retrieved later

**Step 2: Update the local `.env` file**

The `.env` files are git-ignored and contain only the API key. Never commit them.

For **SS** — edit `Brands/SS/.env`:
```
# OLD: pre-BF2026 key, missing Flows/Forms/Segments scope
# SS_KLAVIYO_API_KEY=pk_old_key_here
SS_KLAVIYO_API_KEY=pk_new_key_here
```

For **SC** — edit `Brands/SC/.env`:
```
# OLD: pre-BF2026 key, missing Flows/Forms/Segments/Catalogs scope
# SC_KLAVIYO_API_KEY=pk_old_key_here
SC_KLAVIYO_API_KEY=pk_new_key_here
```

**Step 3: Verify the new key works**

```bash
npm test
```

All 332 tests should pass. The test suite validates credential resolution and brand
isolation but does not make live Klaviyo API calls (mocked).

For a live verification, run the connectivity check:
```bash
# SS
node -e "process.env.SS_KLAVIYO_API_KEY && console.log('SS key loaded')"

# Verify account identity (read-only, safe)
npm run sync:campaign -- --brand SS --dry-run
```

Repeat for SC.

**Step 4: Verify via MCP connector (optional but recommended)**

If the Klaviyo MCP connector is reconfigured for SS or SC, run a simple read-only check:
- `get_account_details` — confirms the key resolves to the correct account
- `get_lists` — confirms Lists:Read scope
- `get_segments` — confirms Segments:Read scope
- `get_flows` — confirms Flows:Read scope (the currently missing scope)
- `get_forms` — confirms Forms:Read scope (the currently missing scope)

**Step 5: Deactivate the old key (AFTER full verification)**

1. Return to `https://www.klaviyo.com/settings/account/api-keys`
2. Find the old key (the one commented out in `.env`)
3. Click **"Revoke"** or **"Delete"**
4. Confirm deactivation

**IMPORTANT:**
- Do NOT deactivate the old key until the new key is fully verified
- Do NOT revoke keys automatically via API — this is a manual, human-gated process
- Keep the old key's comment in `.env` as an audit trail
- Klaviyo API key scopes **cannot be edited** after creation — a new key is always required
  for scope changes

### Timeline

This can be done immediately. It requires only Klaviyo admin UI access and a text editor
for the `.env` files. No code changes needed. The procedure is identical for both brands.

---

## 6. Next Implementation Tasks (After Key Verification)

### Sequence — respecting Bruce's instructions

**Phase 2C: SS and SC BF Preparation** (after new keys are installed)

| Step | Task | Prerequisite | Deadline |
|------|------|-------------|----------|
| 1 | **Audit SS sign-up forms** | SS key with Forms:Read | Before Oct 24 warm-up |
| 2 | **Verify SS subscriber-list routing** | SS key with Lists:Read | Before Oct 24 warm-up |
| 3 | **Verify SS Welcome flow** | SS key with Flows:Read | Before Oct 24 warm-up |
| 4 | **Create SS 7-Day Purchaser Suppression** | SS key with Segments:Write + Metrics:Read | Before Oct 27 |
| 5 | **Identify SS campaign audiences** | SS key with Lists:Read + Segments:Read | Before Oct 27 |
| 6 | **Repeat steps 1–5 for SC** | SC key with same scopes | Before Oct 27 |

**Phase 2D: Content Preparation** (after Bruce's SKU list, due Oct 20)

| Step | Task | Prerequisite |
|------|------|-------------|
| 7 | Populate RDD BF product grids | Bruce's SKU list + BigCommerce verification |
| 8 | Populate SS BF product grids | Bruce's SKU list + BigCommerce verification |
| 9 | Populate SC BF product grids | Bruce's SKU list + BigCommerce verification |
| 10 | Await hero artwork from Design/Regine | External dependency |

### What NOT to do (per Bruce's instructions)

- Do NOT change Lark calendars
- Do NOT rebuild the three BF HTML designs (frozen)
- Do NOT finalize discounts before the revised playbook
- Do NOT invent promotional SKUs
- Do NOT create campaigns or schedule sends
- Do NOT modify existing weekly templates or flows

### Key Deadlines

| Date | Deadline | Status |
|------|----------|--------|
| **Oct 20** | Bruce's SKU list (v1) | Pending (5 days) |
| **Oct 24** | Warm-up campaign ready | Requires SS/SC key upgrade + form/flow audit |
| **Oct 27** | Pop-up sign-up form deadline | Requires SS/SC key upgrade + form audit |
| **Nov 21** | Early Access send (RDD) | Requires content + artwork + audience setup |
| **Nov 24** | Main BF send (all brands) | Requires everything above + product verification |
| **Nov 27** | Cyber / Mid-BF send | Content variant of Nov 24 |
| **Nov 30** | Last Chance send | Content variant of Nov 24 |

### Critical Path

```
TODAY (Oct 15)
  ↓
SS/SC API key replacement (manual, immediate)
  ↓
SS/SC form + flow + audience audit (Oct 16–23)
  ↓
Bruce's SKU list arrives (Oct 20)
  ↓
Product verification + grid population (Oct 20–24)
  ↓
Oct 24 warm-up ready
  ↓
Oct 27 pop-up form verified
  ↓
Hero artwork arrives (TBD — Design/Regine)
  ↓
Content assembly + QA (Nov 1–14)
  ↓
Nov 21 Early Access send
```

---

## 7. Errors and Issues

None. This step was read-only — no live changes made.

---

## 8. What Was NOT Changed

- No segments created, modified, or deleted
- No campaigns created or modified
- No API keys rotated or revoked
- No Lark calendars modified
- No BF HTML designs rebuilt
- No promotional codes created
- No SS or SC account changes
- No campaigns deployed or scheduled

---

## 9. Corrections to Step 3 Report

The Step 3 report's proposed union audience definition used `profile-group-membership` with
`group_ids` referencing `RJbEzz` (a dynamic segment). Per the user's technical check,
Klaviyo's API restricts `group_ids` to **list IDs only**. The union segment approach is
therefore not viable as designed.

**Resolution:** Campaign-level multi-audience targeting replaces the union segment entirely.
This is documented in Section 1 above.

---

_Phase 2B Step 5 completed 2026-10-15. Read-only. RDD audience strategy finalized
(campaign-level, no union segment needed). SS/SC API key requirements documented (12 scopes).
Manual replacement procedure provided. Next implementation: SS/SC key upgrade → form/flow
audit → audience identification._
