# BF2026 Phase 2B — Step 6 Results

**Date:** 2026-10-15
**Executed by:** Claude (automated, read-only)
**Scope:** Corrected RDD audience plan per Bruce's playbook + refined SS/SC API key scope
recommendation + progress verification

---

## 1. Corrected RDD Campaign Audience Plan

The Step 5 audience strategy is superseded. The plan below follows Bruce's official Black
Friday Playbook.

### Verified RDD Audience Inventory

| ID | Type | Name | Profile Count | Definition |
|----|------|------|---------------|------------|
| `SgePwp` | List | Email List | 2,543 | Static, double opt-in |
| `Tq4SSq` | List | Active Users in last 30 weeks | 12,986 | Static, single opt-in |
| `RJbEzz` | Segment | 60D Active Customers | 10,625 | Clicked Email OR Opened Email in 60 days |
| `SrNMNT` | Segment | RDD All Purchasers All time | 69,050 | Placed Order > 0, alltime |
| `TikLgF` | Segment | RDD BF 1-Year Active (MPP-Safe) | 10,757 | Clicked Email OR Placed Order OR Started Checkout in 365 days |
| `XYFRUs` | Segment | RDD BF 7-Day Purchaser Suppression | 223 | Placed Order >= 1 in last 7 days |

All counts are live-verified via the Klaviyo API as of 2026-10-15.

### Implementation Note: Campaign-Level Multi-Audience

No union segment is required. The platform's `buildCampaignPayload()` accepts multiple IDs
in `audiences.included` (lists + segments together) and `audiences.excluded`. Klaviyo
deduplicates recipients automatically — a profile in multiple included audiences receives
the campaign exactly once.

### Email Marketing Consent

Klaviyo enforces email marketing consent at the **campaign send level**. Profiles not
subscribed to email marketing are excluded automatically at send time, regardless of
audience membership. Purchase or checkout activity alone does not grant permission to
receive marketing. No segment-level consent condition is needed.

---

### November 21 (Friday) — Early Access and BF Preview

Two distinct audiences, separated to ensure no overlap:

#### Send A: Early Access (Past Customers)

| Setting | Value |
|---------|-------|
| **Included** | `SrNMNT` (All Purchasers All time — 69,050 profiles) |
| **Excluded** | `XYFRUs` (7-Day Purchaser Suppression — 223 profiles) |
| **Estimated sendable** | Not verified — requires Klaviyo recipient estimation job after draft creation |
| **Content** | Early access to BF deals; reward for purchase history |

**Rationale:** Per Bruce's playbook, early access goes to all past customers, not the
1-Year Active segment. `SrNMNT` captures every profile with at least one BigCommerce
"Placed Order" event across all time. This is a large audience (69,050), but after removing
unsubscribed/bounced/suppressed profiles at send time, the actual sendable count will be
significantly smaller.

#### Send B: BF Preview (Non-Purchaser Subscribers)

| Setting | Value |
|---------|-------|
| **Included** | `SgePwp` (Email List) + `Tq4SSq` (Active Users 30w) + `RJbEzz` (60D Active) |
| **Excluded** | `SrNMNT` (All Purchasers) + `XYFRUs` (7-Day Purchaser Suppression) |
| **Estimated sendable** | Not verified — requires recipient estimation |
| **Content** | BF preview / teaser; builds anticipation for non-purchasers |

**Overlap prevention:** By excluding `SrNMNT` from Send B, profiles who have ever purchased
are removed from the Preview audience. This ensures no subscriber receives both the Early
Access email and the Preview email on Nov 21. The exclusion is applied at the campaign
level via `audiences.excluded`.

**Note:** Some profiles in `SgePwp`/`Tq4SSq`/`RJbEzz` will also be in `SrNMNT` (they are
subscribers who have also purchased). The `SrNMNT` exclusion on Send B removes them,
directing them to Send A instead. Klaviyo handles this deduplication at send time.

---

### November 24 (Monday) — Main Black Friday

| Setting | Value |
|---------|-------|
| **Included** | `SgePwp` (Email List) + `Tq4SSq` (Active Users 30w) + `RJbEzz` (60D Active) |
| **Excluded** | `XYFRUs` (7-Day Purchaser Suppression) |
| **Estimated sendable** | Not verified — requires recipient estimation |
| **Content** | Main BF offer; maximum reach |

**Rationale:** Full combined audience for the primary BF send. All three source audiences
are included. The 7-day suppression removes anyone who purchased since Nov 18 (including
early-access converters from Nov 21). Consent-filtered at send time.

**Why `SrNMNT` is NOT included here:** The three source audiences (`SgePwp` + `Tq4SSq` +
`RJbEzz`) already capture active/engaged subscribers. Adding `SrNMNT` (69,050 all-time
purchasers) would include dormant purchasers who haven't engaged recently — appropriate for
the Nov 21 early-access reward but not for the main BF blast where deliverability matters.

---

### November 27 (Thursday) — Black Friday Reminder

| Setting | Value |
|---------|-------|
| **Included** | `SgePwp` (Email List) + `Tq4SSq` (Active Users 30w) + `RJbEzz` (60D Active) |
| **Excluded** | `XYFRUs` (7-Day Purchaser Suppression) |
| **Estimated sendable** | Not verified — requires recipient estimation |
| **Content** | BF reminder with fresh product categories; urgency messaging |

**Label correction:** Step 5 incorrectly labelled this "Cyber Thursday". Per Bruce's
playbook, this is a **Black Friday Reminder** — the BF sale continues through the weekend
and this send re-engages non-converters with updated product focus.

The 7-day suppression (`XYFRUs`) dynamically captures Nov 21–27 purchasers, automatically
reducing the sendable audience as conversions accumulate.

---

### November 30 (Sunday) — Cyber Monday / Last Chance

| Setting | Value |
|---------|-------|
| **Included** | `TikLgF` (1-Year Active MPP-Safe — 10,757 profiles) |
| **Excluded** | `XYFRUs` (7-Day Purchaser Suppression) |
| **Estimated sendable** | Not verified — requires recipient estimation |
| **Content** | Last chance / Cyber Monday; final urgency push |

**Rationale:** Per Bruce's playbook, the final send narrows to the `TikLgF` segment — the
most engaged audience based on MPP-safe signals (Clicked Email OR Placed Order OR Started
Checkout in 365 days). This targets profiles with genuine, verified engagement rather than
the broader list-based audiences.

The suppression segment has now accumulated a full week of purchasers (Nov 24–30), further
reducing the audience to non-converters only.

---

### Summary Table

| Date | Send | Campaign Label | Included | Excluded | Profile Counts (Live) |
|------|------|----------------|----------|----------|----------------------|
| Nov 21 | A | Early Access | `SrNMNT` | `XYFRUs` | 69,050 (pre-consent/suppression) |
| Nov 21 | B | BF Preview | `SgePwp` + `Tq4SSq` + `RJbEzz` | `SrNMNT` + `XYFRUs` | 2,543 + 12,986 + 10,625 (overlapping, pre-dedup) |
| Nov 24 | — | Main Black Friday | `SgePwp` + `Tq4SSq` + `RJbEzz` | `XYFRUs` | Same sources (pre-dedup) |
| Nov 27 | — | BF Reminder | `SgePwp` + `Tq4SSq` + `RJbEzz` | `XYFRUs` | Same sources (pre-dedup) |
| Nov 30 | — | Cyber Monday / Last Chance | `TikLgF` | `XYFRUs` | 10,757 (pre-consent/suppression) |

**Estimated sendable counts are NOT provided** — actual deduplicated, consent-filtered
recipient counts require a Klaviyo `campaign-recipient-estimation-job` after each campaign
draft is created. The profile counts above are raw audience sizes before deduplication,
consent filtering, and suppression.

---

## 2. SS/SC API Key Scope Recommendation — Refined

### Scope Audit Methodology

Each scope is justified by an exact API operation the platform or BF preparation work
requires. Scopes are classified as:
- **Required** — the platform code or BF segment work will fail without it
- **Recommended** — needed for BF preparation tasks (audits, verifications)
- **Optional** — useful for future operations but not blocking any current work

### Platform Code Endpoint Inventory

From the audit of `platform/integrations/klaviyo/`:

| Endpoint | HTTP Methods | Source File | Scope |
|----------|-------------|-------------|-------|
| `GET /accounts/` | GET | `client.js`, `draft-campaign-service.js` | Accounts: Read |
| `GET/POST/PATCH /campaigns/` | GET, POST, PATCH | `draft-campaign-service.js`, `sync-campaign-draft.js` | Campaigns: Read + Write |
| `GET/PATCH /campaign-messages/` | GET, PATCH | `draft-campaign-service.js` | Campaigns: Read + Write |
| `POST /campaign-message-assign-template/` | POST | `template-service.js` | Campaigns: Write |
| `GET/POST /campaign-recipient-estimation-jobs/` | GET, POST | `recipient-estimation.js` | Campaigns: Read |
| `GET/POST/PATCH /templates/` | GET, POST, PATCH | `template-service.js` | Templates: Read + Write |
| `GET /lists/` | GET | `list-service.js` | Lists: Read |
| `GET /segments/` | GET | `segment-service.js` | Segments: Read |

The segment service is **strictly read-only** (GET only). All writes to segments in the BF
project have been performed via the MCP connector (authenticated to RDD only), not through
the platform code.

### Final Scope Recommendation

#### Required Scopes (platform will fail without these)

| # | Scope | Access Level | Exact Operation |
|---|-------|-------------|-----------------|
| 1 | **Accounts** | Read | `GET /accounts/` — connectivity check, account identity verification |
| 2 | **Campaigns** | Read + Write | `POST /campaigns/` create draft; `PATCH /campaign-messages/` set subject/preview; `POST /campaign-message-assign-template/` attach template; `GET/POST /campaign-recipient-estimation-jobs/` estimate recipients |
| 3 | **Templates** | Read + Write | `POST /templates/` create HTML template; `PATCH /templates/{id}/` update template; `GET /templates/` resolve existing templates |
| 4 | **Lists** | Read | `GET /lists/` resolve audience list names to IDs for draft targeting |
| 5 | **Segments** | Read | `GET /segments/` resolve audience segment names to IDs for draft targeting |

#### Recommended Scopes (BF preparation tasks)

| # | Scope | Access Level | Exact Operation | Why Not Full |
|---|-------|-------------|-----------------|--------------|
| 6 | **Segments** | Write (upgrade #5 to Full) | `POST /segments/` create BF suppression segments for SS/SC; `PATCH /segments/{id}/` correct definitions | Write is needed only for BF segment creation; once segments exist, Read suffices for ongoing campaign drafts |
| 7 | **Flows** | Read | `GET /flows/` audit Welcome flows; `GET /flow-actions/` check flow triggers | No writes planned — audit only |
| 8 | **Forms** | Read | `GET /forms/` audit sign-up forms; verify subscriber routing | No writes planned — audit only |
| 9 | **Profiles** | Read | `GET /profiles/` verify segment membership; check consent status | No writes planned |
| 10 | **Metrics** | Read | `GET /metrics/` verify metric IDs for segment definitions (Placed Order, Clicked Email etc.) | No writes planned |

#### Optional Scopes (future operations, not currently blocking)

| # | Scope | Access Level | When Needed |
|---|-------|-------------|-------------|
| 11 | **Tags** | Read + Write | Organizational tagging of BF campaigns/segments. Useful but not blocking. |
| 12 | **Images** | Read + Write | Upload campaign images to Klaviyo's image library. Currently images are hosted on ImageKit (primary) or Vercel (legacy). Only needed if switching to Klaviyo-hosted images. |
| 13 | **Events** | Read | Verify event data. Not currently used by any platform code or BF task. |
| 14 | **Catalogs** | Read | Audit Klaviyo product catalog feed. Products are resolved via BigCommerce API directly, not through Klaviyo catalogs. Only needed if a catalog sync audit is planned. |

### Recommended Key Configuration

**For immediate BF work (10 scopes):**

| Scope | Level |
|-------|-------|
| Accounts | Read |
| Campaigns | Full Access |
| Templates | Full Access |
| Lists | Read |
| Segments | Full Access |
| Profiles | Read |
| Metrics | Read |
| Flows | Read |
| Forms | Read |
| Events | Read |

**Rationale for removing Tags and Images from the required list:**
- **Tags:** Organizational convenience only. BF campaigns can be tagged manually in the
  Klaviyo UI if desired. Not blocking any automation.
- **Images:** All campaign images are hosted on ImageKit (primary) or Vercel (legacy). No
  platform code uploads images to Klaviyo. Can be added later if the hosting strategy changes.

**Rationale for keeping Segments at Full Access (not Read-only):**
- SS and SC each need a 7-day purchaser suppression segment (equivalent to RDD's `XYFRUs`).
- Potentially need additional engagement segments for BF audience targeting.
- Segments:Write is required for `POST /segments/` and `PATCH /segments/{id}/`.
- Once BF segments are created, ongoing campaign drafts only need Segments:Read, but the
  scope cannot be downgraded on an existing key (Klaviyo key scopes are immutable after
  creation).

---

## 3. Manual Key Replacement Procedure

### Prerequisites

- Admin access to each Klaviyo account
- Access to the local project `.env` files

### Step-by-Step (repeat for SS and SC)

**Step 1: Create the new key**

1. Log into the brand's Klaviyo account:
   - **SS:** Account `T7SuPP` → Settings → API Keys
   - **SC:** Account `W2Ua5v` → Settings → API Keys
2. Click **"Create Private API Key"**
3. Name: `BF2026-SS` or `BF2026-SC`
4. Select scopes:

| Scope | Level |
|-------|-------|
| Accounts | Read |
| Campaigns | Full Access |
| Events | Read |
| Flows | Read |
| Forms | Read |
| Lists | Read |
| Metrics | Read |
| Profiles | Read |
| Segments | Full Access |
| Templates | Full Access |

5. Click **"Create Key"** — copy immediately (shown once only)

**Step 2: Update the `.env` file**

For **SS** — edit `Brands/SS/.env`:
```
# Previous key (pre-BF2026, missing Flows/Forms/Segments scope)
# SS_KLAVIYO_API_KEY=pk_previous_key
SS_KLAVIYO_API_KEY=pk_new_key
```

For **SC** — edit `Brands/SC/.env`:
```
# Previous key (pre-BF2026, missing Flows/Forms/Segments/Catalogs scope)
# SC_KLAVIYO_API_KEY=pk_previous_key
SC_KLAVIYO_API_KEY=pk_new_key
```

`.env` files are git-ignored. Never commit credentials.

**Step 3: Verify the new key**

```bash
npm test
```

All tests should pass (tests are mocked, but credential resolution is validated).

For a live check:
```bash
npm run sync:campaign -- --brand SS --dry-run
npm run sync:campaign -- --brand SC --dry-run
```

**Step 4: Verify new scopes via MCP (optional)**

If the Klaviyo MCP connector is reconfigured for SS or SC:
- `get_account_details` → confirms correct account identity
- `get_lists` → Lists:Read confirmed
- `get_segments` → Segments:Read confirmed
- `get_flows` → Flows:Read confirmed (the previously missing scope)
- `get_forms` → Forms:Read confirmed (the previously missing scope)

**Step 5: Deactivate the old key (ONLY after full verification)**

1. Return to the Klaviyo API Keys settings page
2. Find and revoke the old key
3. Confirm it no longer works

**Do NOT deactivate the old key before verifying the new key across all operations.**

---

## 4. Progress Verification — All Existing Work Intact

| Item | Status | Verification |
|------|--------|-------------|
| `XYFRUs` (7-Day Purchaser Suppression) | **Active**, not processing, 223 profiles | GET confirmed — definition: Placed Order >= 1 in last 7 days |
| `TikLgF` (1-Year Active MPP-Safe) | **Active**, not processing, 10,757 profiles | GET confirmed — 1 group, 3 conditions (OR logic correct) |
| `SrNMNT` (All Purchasers All time) | **Active**, not processing, 69,050 profiles | GET confirmed — Placed Order > 0, alltime |
| `RJbEzz` (60D Active Customers) | **Active**, not processing, 10,625 profiles | GET confirmed — Clicked OR Opened Email in 60 days |
| RDD BF v1 + v2 designs | **Unchanged** | Files present in `Brands/RDD/Campaigns/Black-Friday-2026/Draft/` |
| SS BF v1 + v2 designs | **Unchanged** | Files present in `Brands/SS/Campaigns/Black-Friday-2026/Draft/` |
| SC BF v1 + v2 designs | **Unchanged** (logo fixed in Step 3) | Files present in `Brands/SC/Campaigns/Black-Friday-2026/Draft/` |
| Weekly campaigns | **Not modified** | No changes to any `Brands/*/Campaigns/Weekly/` files |
| Lark calendars | **Not modified** | No calendar operations performed |

---

## 5. Blockers

| Blocker | Owner | Deadline | Impact |
|---------|-------|----------|--------|
| SS/SC API key replacement | Admin (manual UI) | Before Oct 24 | Blocks SS/SC form/flow audit and segment creation |
| Bruce's SKU list (v1) | Bruce | Oct 20 | Blocks product grid population for all brands |
| Hero artwork | Design / Regine | TBD | Blocks production content assembly |
| Revised BF playbook (discounts) | Bruce | TBD | Blocks discount finalization |
| Oct 24 warm-up campaign content | Marketing | Oct 24 | Requires SS/SC key + audience setup |
| Oct 27 pop-up sign-up form | Marketing | Oct 27 | Requires SS/SC key + form audit |

---

## 6. Next Implementation Action

**Immediate (no dependencies):**
1. SS and SC API key replacement (manual procedure above)

**After key replacement (Phase 2C):**
2. Audit SS sign-up forms (Forms:Read)
3. Verify SS subscriber-list routing (Lists:Read)
4. Verify SS Welcome flow (Flows:Read)
5. Create SS 7-Day Purchaser Suppression segment (Segments:Write)
6. Identify SS campaign audiences (Lists:Read + Segments:Read)
7. Repeat steps 2–6 for SC

**After Bruce's SKU list (Oct 20):**
8. Verify products in BigCommerce (stock, visibility, pricing)
9. Populate BF product grids for all three brands

---

## 7. Corrections Applied to Step 5

| Step 5 Error | Correction |
|-------------|------------|
| Nov 21 used `TikLgF` for early access | Corrected: `SrNMNT` (All Past Customers) per Bruce's playbook |
| Nov 21 was a single send | Corrected: Two sends — Early Access (past customers) + BF Preview (non-purchasers) with overlap prevention |
| Nov 27 labelled "Cyber Thursday" | Corrected: "Black Friday Reminder" per Bruce's playbook |
| Nov 30 used full combined audience | Corrected: `TikLgF` only per Bruce's playbook |
| Estimated recipient counts presented as ranges | Corrected: Counts marked as "Not verified — requires recipient estimation" |
| 12 API scopes recommended without justification | Corrected: 10 scopes with exact operation justification; Tags and Images moved to optional |

---

## 8. What Was NOT Changed

- No segments created, modified, or deleted
- No campaigns created or modified
- No API keys rotated or revoked
- No Lark calendars modified
- No BF HTML designs modified
- No promotional codes created
- No SS or SC account changes
- No campaigns deployed or scheduled
- No weekly campaigns or flows modified

---

_Phase 2B Step 6 completed 2026-10-15. Read-only. Corrected RDD audience plan per Bruce's
playbook (5 sends across 4 dates). Refined SS/SC API key scopes to 10 (from 12). All
existing segments and designs verified intact. Next action: SS/SC API key replacement
(manual, immediate)._
