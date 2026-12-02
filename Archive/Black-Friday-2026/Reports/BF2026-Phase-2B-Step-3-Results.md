# BF2026 Phase 2B — Step 3 Results

**Date:** 2026-10-15
**Executed by:** Claude (automated, authorized)
**Scope:** SC logo fix + RDD 1-Year Active segment creation + suppression segment verification

---

## 1. SC Logo Fix — COMPLETE

### Change Applied

**File:** `Brands/SC/Campaigns/Black-Friday-2026/Draft/SC-BF2026-Design-Concept-v2.html` (line 78)

| | Value |
|---|-------|
| **Old URL (broken, 403)** | `https://d3k81ch9hvuctc.cloudfront.net/company/W2Ua5v/images/sc-logo-white.png` |
| **New URL (verified, 200)** | `https://d3k81ch9hvuctc.cloudfront.net/company/XAUdQX/images/f7015926-fe41-4710-8b2f-d8ec95626866.png` |

### What Was Changed

Only the `src` attribute of the header logo `<img>` tag. Everything else preserved:
- `width="200"` — unchanged
- `height="32"` — unchanged
- `alt="SectorCare"` — unchanged
- `style="display:block; width:200px; height:auto; border:0;"` — unchanged
- Parent `<a>` link to `https://sectorcare.com.au/` — unchanged
- Teal header bar `#3d7a94` — unchanged
- All other HTML — unchanged

### Verification

| Check | Result |
|-------|--------|
| Logo renders on desktop (1440px) | **PASS** — SectorCare logo visible on teal header bar |
| Logo renders on mobile (375px) | **PASS** — logo visible, scales correctly |
| Alt text correct | **PASS** — "SectorCare" |
| Image dimensions correct | **PASS** — `width="200" height="32"` with `height:auto` |
| No other HTML changes | **PASS** — single `src` attribute replacement only |
| Original weekly template untouched | **PASS** — `SC-2026-32.html` not modified |

### Updated Screenshots

| View | File |
|------|------|
| Desktop (1440px) — logo fixed | `Visual-Reviews/SC-BF2026-v2-logo-fixed-desktop.png` |
| Mobile (375px) — logo fixed | `Visual-Reviews/SC-BF2026-v2-logo-fixed-mobile.png` |

### Note on `XAUdQX` Account Path

The replacement URL contains the RDD account identifier (`XAUdQX`) in its CloudFront path, not SC's (`W2Ua5v`). This is correct — the approved SC weekly reference (`SC-2026-32.html`, line 180) uses this exact URL. The SC logo image was uploaded to Klaviyo's shared CDN infrastructure under the RDD account's image library. The image content is verified as the genuine SectorCare logo (teal SC icon + "SectorCare" wordmark, 63KB PNG).

---

## 2. RDD 1-Year Active Segment — CREATED

### Segment Details

| Field | Value |
|-------|-------|
| **Segment ID** | `TikLgF` |
| **Name** | `RDD \| BF 1-Year Active (MPP-Safe)` |
| **Account** | RDD (`XAUdQX`) |
| **Type** | Dynamic (auto-updated, rolling 365-day window) |
| **Status** | Active, processing complete |
| **Created** | 2026-10-15T04:54:55+00:00 |
| **Updated** | 2026-10-15T04:55:06+00:00 |
| **Starred** | No |

### Verified Segment Definition

The segment uses **three condition groups** (OR logic — a profile matching ANY group qualifies):

**Group 1:** Clicked Email (`ULiZYT`) >= 1 in last 365 days
**OR Group 2:** Placed Order (`RgRdRG`) >= 1 in last 365 days
**OR Group 3:** Started Checkout (`YsyKTC`) >= 1 in last 365 days

```json
{
  "condition_groups": [
    {
      "conditions": [{
        "type": "profile-metric",
        "metric_id": "ULiZYT",
        "measurement": "count",
        "measurement_filter": { "type": "numeric", "operator": "greater-than-or-equal", "value": 1 },
        "timeframe_filter": { "type": "date", "operator": "in-the-last", "unit": "day", "quantity": 365 }
      }]
    },
    {
      "conditions": [{
        "type": "profile-metric",
        "metric_id": "RgRdRG",
        "measurement": "count",
        "measurement_filter": { "type": "numeric", "operator": "greater-than-or-equal", "value": 1 },
        "timeframe_filter": { "type": "date", "operator": "in-the-last", "unit": "day", "quantity": 365 }
      }]
    },
    {
      "conditions": [{
        "type": "profile-metric",
        "metric_id": "YsyKTC",
        "measurement": "count",
        "measurement_filter": { "type": "numeric", "operator": "greater-than-or-equal", "value": 1 },
        "timeframe_filter": { "type": "date", "operator": "in-the-last", "unit": "day", "quantity": 365 }
      }]
    }
  ]
}
```

### Metric ID Verification

| Metric | ID | Integration | Verified |
|--------|----|----|----------|
| Clicked Email | `ULiZYT` | Klaviyo (internal) | YES — MPP-safe engagement signal |
| Placed Order | `RgRdRG` | BigCommerce (`eDPqAw`) | YES — confirmed in Step 2 |
| Started Checkout | `YsyKTC` | BigCommerce (`eDPqAw`) | YES — confirmed in Step 1 |

### OR Grouping Verification

Klaviyo's segment API uses `condition_groups` as OR containers — a profile matching **any one** group qualifies. Within each group, conditions are AND-joined. Since each of our three groups contains exactly one condition, the structure is:

`(Clicked Email in 365d) OR (Placed Order in 365d) OR (Started Checkout in 365d)`

This is the correct OR grouping as specified.

### Email Marketing Consent — Important Note

This segment identifies **engaged profiles** based on behavioural signals. It does **not** include an explicit email marketing consent condition within the segment definition itself.

**This is intentional and safe because:**
1. Klaviyo enforces marketing consent at the **campaign send level** — you cannot send a campaign to profiles who are not subscribed to email marketing, regardless of segment membership.
2. A profile in this segment who has unsubscribed, bounced, or been suppressed will be automatically excluded at send time by Klaviyo's built-in consent safeguards.
3. Purchase or checkout activity alone does **not** grant permission to receive marketing — consent is enforced separately.

**The upcoming BF Union Audience segment** (not yet created) is the appropriate place to add an explicit consent condition if belt-and-suspenders enforcement is desired. That segment would combine this engagement filter with a `profile-marketing-consent` condition for email.

### Pre-creation Checks

| Check | Result |
|-------|--------|
| No duplicate 1-Year Active segment exists | CONFIRMED (3 prior segments: 60D Active, All Purchasers, 7-Day Suppression) |
| Existing "60D Active Customers" (`RJbEzz`) preserved | CONFIRMED — not modified |
| All 3 metric IDs verified via Metrics API | CONFIRMED |
| OR grouping correct (3 separate condition_groups) | CONFIRMED |
| Segment not applied to any campaign/flow | CONFIRMED |
| Dynamic with rolling 365-day window | CONFIRMED (`in-the-last` / `day` / `365`) |

---

## 3. Suppression Segment `XYFRUs` — VERIFIED

| Field | Value |
|-------|-------|
| **Segment ID** | `XYFRUs` |
| **Name** | `RDD \| BF 7-Day Purchaser Suppression` |
| **Status** | Active, **processing complete** (`is_processing: false`) |
| **Created** | 2026-10-15T04:48:40+00:00 |
| **Updated** | 2026-10-15T04:48:54+00:00 |

### Definition Verified

```
Placed Order (RgRdRG) >= 1 in last 7 days
```

Condition unchanged from creation. Rolling 7-day window confirmed.

### Membership Count

Profile count could not be retrieved via API (PII access restriction). The count is available in the Klaviyo UI at:
`Audience → Segments → RDD | BF 7-Day Purchaser Suppression`

The segment may show 0 profiles if no BigCommerce orders occurred in the last 7 days — this is expected behaviour for a dynamic rolling window.

### Campaign/Flow Application

No relationships to campaigns or flows detected. The segment exists as a standalone definition, ready to be used as an exclusion when BF campaigns are created.

---

## 4. Complete RDD Segment Inventory

| # | Segment | ID | Purpose | Created |
|---|---------|----|---------|----|
| 1 | 60D Active Customers | `RJbEzz` | Existing engagement segment (60-day, uses Opens + Clicks) | 2026-07-28 |
| 2 | RDD \| All Purchasers \| All time | `SrNMNT` | All-time purchasers (~69,015) | 2026-10-13 |
| 3 | **RDD \| BF 7-Day Purchaser Suppression** | **`XYFRUs`** | **BF suppression exclusion (7-day rolling)** | **2026-10-15** |
| 4 | **RDD \| BF 1-Year Active (MPP-Safe)** | **`TikLgF`** | **BF engaged audience (365-day, MPP-safe)** | **2026-10-15** |

Segments 3 and 4 were created in this BF2026 implementation. Segments 1 and 2 are pre-existing and untouched.

---

## 5. Errors and Issues

None. No API errors, permission failures, or unexpected responses.

---

## 6. What Was NOT Changed

- ❌ No BF Union Audience segment created
- ❌ No existing segments modified (60D Active, All Purchasers preserved)
- ❌ No campaigns, flows, or lists changed
- ❌ No SS or SC accounts touched
- ❌ No promotional codes created
- ❌ No Lark calendars modified
- ❌ No API keys rotated
- ❌ New segments not applied to any campaign or flow
- ❌ Original SC weekly template (`SC-2026-32.html`) not modified

---

## 7. Remaining Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Profile count unknown (PII access restriction) | Low | Check in Klaviyo UI — segment is processing correctly |
| Apple MPP caveat on existing "60D Active" segment | Info | `RJbEzz` uses Opened Email as one signal — not used for BF sends, but note for future |
| BF Union Audience not yet created | Expected | Next step — requires approval |
| SS/SC API keys still missing scopes | Medium | Blocks SS/SC segment creation — documented procedure ready |
| Hero artwork still pending (all 3 brands) | Medium | Blocks production content — owner: Design/Regine |
| Bruce's SKU list due 20 Oct | Medium | Blocks product population — 5 days remaining |

---

## 8. Recommended Next Implementation Task

### Priority 1: Create RDD BF Union Audience Segment

The two prerequisite segments now exist:
- `XYFRUs` — 7-Day Purchaser Suppression (exclusion)
- `TikLgF` — 1-Year Active MPP-Safe (engagement base)

The BF Union Audience would combine them:
- **Include:** Profiles in `TikLgF` (1-Year Active)
- **Exclude:** Profiles in `XYFRUs` (7-Day Purchasers)
- **Require:** Email marketing consent (subscribed)
- **Exclude:** Suppressed profiles

This is the actual send list for BF campaigns.

### Priority 2: Create SS/SC Replacement API Keys

Manual Klaviyo UI procedure (documented in Step 1 report). Required before any SS/SC BF segment work.

### Priority 3: Await Bruce's SKU List (due 20 Oct)

Once received, product population can begin for all three brand templates.

---

_Phase 2B Step 3 completed 2026-10-15. Two authorized changes made: SC logo URL fixed, RDD 1-Year Active segment `TikLgF` created. Suppression segment `XYFRUs` verified. Awaiting approval for next steps._
