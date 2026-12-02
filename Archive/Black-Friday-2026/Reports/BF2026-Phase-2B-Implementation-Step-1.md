# BF2026 Phase 2B — First Controlled Implementation Step

**Date:** 2026-10-15
**Scope:** READ-ONLY verification + corrected definitions. No live changes made.

---

## 1. SC Logo CDN URL — FINDING & FIX

### Problem

The SC BF2026 v2 design uses a **non-existent** logo URL:
```
https://d3k81ch9hvuctc.cloudfront.net/company/W2Ua5v/images/sc-logo-white.png
→ HTTP 403 Forbidden
```

### Root Cause

The BF v2 template was built with a guessed SC logo path (`/company/W2Ua5v/...`). The **approved SC weekly reference** (SC-2026-32.html) uses a completely different URL hosted under the RDD CloudFront account path:

```
https://d3k81ch9hvuctc.cloudfront.net/company/XAUdQX/images/f7015926-fe41-4710-8b2f-d8ec95626866.png
```

### Corrected URL

| Element | Value |
|---------|-------|
| **Correct SC logo URL** | `https://d3k81ch9hvuctc.cloudfront.net/company/XAUdQX/images/f7015926-fe41-4710-8b2f-d8ec95626866.png` |
| **Source** | SC-2026-32.html (approved weekly reference, line 180) |
| **Dimensions** | width="200" height="32" |
| **Dark mode** | Same URL for both `.dm-logo-light` and `.dm-logo-dark` classes |

### Fix Required

Replace the incorrect URL in `SC-BF2026-Design-Concept-v2.html` line 78:
- **Old:** `https://d3k81ch9hvuctc.cloudfront.net/company/W2Ua5v/images/sc-logo-white.png`
- **New:** `https://d3k81ch9hvuctc.cloudfront.net/company/XAUdQX/images/f7015926-fe41-4710-8b2f-d8ec95626866.png`

**Status:** Fix prepared. Awaiting approval before modifying the frozen v2 HTML.

---

## 2. RDD Placed Order Metric — VERIFIED

| Field | Value |
|-------|-------|
| **Metric ID** | `RgRdRG` |
| **Name** | Placed Order |
| **Integration** | BigCommerce (`eDPqAw`) |
| **Created** | 2025-03-11 |
| **Status** | **CONFIRMED — valid for segment definitions** |

### All Verified BigCommerce Metrics (RDD)

| Metric | ID | Use in BF segments |
|--------|----|--------------------|
| Placed Order | `RgRdRG` | 7-day purchaser suppression, VIP identification |
| Cancelled Order | `URGYSE` | Exclusion consideration |
| Refunded Order | `UeFWg3` | Exclusion consideration |
| Fulfilled Order | `WE8Sp9` | Post-purchase flow trigger |
| Ordered Product | `Xh9UZL` | Product-level targeting |
| Started Checkout | `YsyKTC` | Cart abandonment / intent signal |

### All Verified Klaviyo Email Metrics (RDD)

| Metric | ID | Apple MPP impact |
|--------|----|--------------------|
| Opened Email | `SXT8uq` | **INFLATED by Apple Mail Privacy Protection** |
| Clicked Email | `ULiZYT` | **MPP-safe — genuine engagement signal** |
| Received Email | `RbteXV` | Delivery metric, no MPP impact |
| Bounced Email | `SkS5RM` | Delivery metric |
| Marked Email as Spam | `YmaLZR` | Suppression signal |
| Unsubscribed | `Uk8eM6` | Suppression signal |

---

## 3. Corrected RDD Segment Definitions — Apple Privacy Opens Accounted For

### Why "Opened Email" is unreliable

Apple Mail Privacy Protection (MPP), enabled by default on iOS 15+ and macOS Monterey+, pre-fetches email tracking pixels via Apple's proxy servers. This means:
- **Every Apple Mail user registers an "open" regardless of whether they read the email**
- Open rates are artificially inflated (industry estimates: 40-75% of opens may be machine-generated)
- "Opened Email at least once in 365 days" will include dormant subscribers who never actually engaged

**Correction:** Use **Clicked Email** (`ULiZYT`) as the primary engagement signal. Supplement with **Placed Order** (`RgRdRG`) and **Started Checkout** (`YsyKTC`) to capture buyers who may not click email links (e.g., direct-to-site visitors who received the email).

### Segment A: 7-Day Purchaser Suppression

**Purpose:** Exclude recent buyers from promotional pressure. Applied to ALL BF sends.

```
Segment: "BF2026 — 7-Day Purchaser Suppression"
Type: Dynamic

Definition (AND):
  Placed Order (RgRdRG) at least once in the last 7 days

Applied as: EXCLUSION on every BF campaign send
```

**Notes:**
- Dynamic = auto-updates daily. A customer who bought on Nov 20 is suppressed from the Nov 21 send but eligible for Nov 27.
- 7-day window is standard for promotional suppression.
- Uses BigCommerce "Placed Order" — captures all completed purchases regardless of email engagement.

### Segment B: 1-Year Active Subscribers (MPP-Corrected)

**Purpose:** Engaged audience base. Excludes dormant subscribers who haven't genuinely interacted in 12 months.

```
Segment: "BF2026 — 1-Year Active (MPP-Safe)"
Type: Dynamic

Definition (OR — any of the following):
  Clicked Email (ULiZYT) at least once in the last 365 days
  OR
  Placed Order (RgRdRG) at least once in the last 365 days
  OR
  Started Checkout (YsyKTC) at least once in the last 365 days

AND:
  Subscribed to Email Marketing (consent = true)
  AND NOT in "BF2026 — 7-Day Purchaser Suppression"
```

**Why this is better than "Opened Email in 365 days":**
- **Clicked Email** = genuine engagement (MPP-proof)
- **Placed Order** = captures buyers who go direct-to-site after seeing the email
- **Started Checkout** = captures high-intent users who browsed but didn't complete
- Together, these three signals identify truly active subscribers without Apple MPP inflation

**Estimated impact:** The 1-year active segment will be smaller than an opens-based segment, but every profile in it represents a real human who engaged. This improves deliverability and reduces spam complaints — critical for Black Friday volume.

### Segment C: BF Union Audience (Send Audience)

**Purpose:** The actual send list for each BF campaign. Combines the active segment with marketing eligibility.

```
Segment: "BF2026 — Send Audience (RDD)"
Type: Dynamic

Definition (AND):
  In segment "BF2026 — 1-Year Active (MPP-Safe)"
  AND
  Subscribed to Email Marketing (consent = true)
  AND NOT in segment "BF2026 — 7-Day Purchaser Suppression"
  AND NOT suppressed from email
```

**Notes:**
- The 7-day exclusion is applied at this level AND at send time (belt-and-suspenders)
- "Subscribed to Email Marketing" = Klaviyo's built-in consent check
- "Not suppressed" catches bounces, spam complaints, and manual suppressions
- Each BF send (Nov 21/24/27/30) targets this segment with different content

### Segment Creation Order

1. **First:** 7-Day Purchaser Suppression (no dependencies)
2. **Second:** 1-Year Active MPP-Safe (no dependencies, but logically feeds into union)
3. **Third:** BF Union Audience (references segments 1 and 2)

---

## 4. Segment Creation Permissions — VERIFIED

The current RDD API key (`KLAVIYO_API_KEY` in `Brands/RDD/.env`) has **Segments:Read** scope confirmed — it successfully retrieved segments `SrNMNT` (All Purchasers, 69,015 profiles) and `RJbEzz` (60-Day Active) via the Klaviyo API.

**However:** Read access does not guarantee Write access. The `create_segment` endpoint requires **Segments:Write** scope. This must be tested with a dry-run or confirmed by checking the key's scope list.

**Recommended verification step:**
- Attempt to create a test segment via the API with a known-safe definition
- If 403/insufficient scope → new key needed (same procedure as SS/SC below)
- If successful → delete the test segment immediately

**Status:** Cannot verify write scope without attempting a write. Flagged for approval.

---

## 5. SS/SC Replacement API Key Procedure

### Context

Klaviyo private API key scopes **cannot be edited after creation**. The current SS and SC keys are missing critical scopes (Flows:Read, Forms:Read, and potentially Segments:Write). New replacement keys must be created.

### Procedure (per brand — repeat for SS and SC)

**Step 1: Create new key (Klaviyo UI)**
1. Log into the brand's Klaviyo account:
   - SS: Account `T7SuPP` → `https://www.klaviyo.com/settings/account/api-keys`
   - SC: Account `W2Ua5v` → `https://www.klaviyo.com/settings/account/api-keys`
2. Click "Create Private API Key"
3. Name: `BF2026-Full-Scope-<BRAND>` (e.g., `BF2026-Full-Scope-SS`)
4. Select ALL required scopes:
   - **Campaigns:** Read, Write
   - **Templates:** Read, Write
   - **Lists:** Read
   - **Segments:** Read, Write
   - **Profiles:** Read
   - **Metrics:** Read
   - **Flows:** Read ← currently missing
   - **Forms:** Read ← currently missing
   - **Tags:** Read, Write
   - **Images:** Read, Write
   - **Events:** Read
   - **Catalogs:** Read ← currently missing on SC
5. Click "Create Key" and **immediately copy the key** (it's shown only once)

**Step 2: Update local .env (never committed to git)**
1. Open `Brands/<CODE>/.env`
2. Comment out (do not delete) the old key:
   ```
   # OLD_SS_KLAVIYO_API_KEY=pk_xxxx (pre-BF2026, missing Flows/Forms scope)
   ```
3. Add the new key:
   ```
   SS_KLAVIYO_API_KEY=pk_yyyy
   ```
4. Save. The `.env` file is git-ignored — no commit needed.

**Step 3: Verify the new key**
```bash
npm test  # full suite (332 tests) to confirm no regressions
```

**Step 4: Deactivate the old key (AFTER verification)**
1. Return to Klaviyo API Keys settings
2. Find the old key
3. Click "Revoke" or "Delete"
4. Confirm the old key is deactivated

**IMPORTANT:**
- Do NOT rotate keys automatically — this is a manual, human-gated process
- Do NOT deactivate the old key before verifying the new one works
- Do NOT commit API keys to git under any circumstances
- The old key's comment in `.env` serves as an audit trail

### Timeline

This can be done immediately for SS and SC — it requires only Klaviyo admin access, no code changes. The procedure is identical for both brands.

---

## 6. Summary of Verified Findings

| # | Item | Status | Detail |
|---|------|--------|--------|
| 1 | SC logo CDN URL | **FIX READY** | Wrong URL in BF v2 (403). Correct URL found in approved weekly. Fix awaiting approval |
| 2 | RDD Placed Order metric | **VERIFIED** | `RgRdRG` confirmed as BigCommerce "Placed Order" |
| 3 | RDD Clicked Email metric | **VERIFIED** | `ULiZYT` confirmed — MPP-safe engagement signal |
| 4 | RDD Opened Email metric | **VERIFIED (with caveat)** | `SXT8uq` exists but inflated by Apple MPP — do NOT use as sole engagement signal |
| 5 | Corrected segment definitions | **PREPARED** | 3 segments defined with MPP-safe criteria |
| 6 | Segment creation permissions | **PARTIALLY VERIFIED** | Read confirmed; Write scope unconfirmed without a test write |
| 7 | SS/SC API key upgrade | **PROCEDURE DOCUMENTED** | Create new keys (cannot edit existing); step-by-step procedure ready |

---

## 7. Recommended First Live Implementation Action

### Action: Create the RDD 7-Day Purchaser Suppression segment

**Why this first:**
- Simplest segment (single condition: Placed Order in last 7 days)
- No dependencies on other segments
- Uses the verified `RgRdRG` metric
- Low risk — it's a dynamic suppression segment, not a send list
- Immediately useful for regular weekly campaigns too, not just BF
- Tests the API key's Segments:Write permission in a real, useful way
- If the write fails (insufficient scope), we know immediately and can create a new RDD key using the same SS/SC procedure above

**Definition to create:**
```json
{
  "name": "BF2026 — 7-Day Purchaser Suppression",
  "definition": {
    "condition_groups": [{
      "conditions": [{
        "type": "profile-metric",
        "metric": { "id": "RgRdRG" },
        "measurement": "count",
        "operator": "greater-or-equal",
        "value": 1,
        "timeframe": { "key": "last", "value": 7, "unit": "day" }
      }]
    }]
  }
}
```

**Awaiting your approval before executing.**

---

## 8. What This Does NOT Do

- ❌ Does not modify any BF v2 HTML design (frozen)
- ❌ Does not create any Klaviyo segments, campaigns, or flows
- ❌ Does not rotate or modify any API keys
- ❌ Does not modify Lark calendars
- ❌ Does not create coupon codes or assume discount figures
- ❌ Does not send, schedule, or activate anything

---

_Phase 2B Step 1 completed 2026-10-15. All findings are READ-ONLY verifications. Awaiting approval for: (1) SC logo URL fix in v2 HTML, (2) RDD 7-day suppression segment creation._
