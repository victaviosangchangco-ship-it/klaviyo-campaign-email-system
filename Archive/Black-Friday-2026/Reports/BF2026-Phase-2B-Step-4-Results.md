# BF2026 Phase 2B — Step 4 Results

**Date:** 2026-10-15
**Executed by:** Claude (automated, authorized)
**Scope:** TikLgF segment logic correction + union audience preparation + suppression verification

---

## 1. Segment Logic Correction — TikLgF — FIXED

### Problem

The `TikLgF` segment ("RDD | BF 1-Year Active (MPP-Safe)") was created in Step 3 with **three separate `condition_groups`**, each containing one condition. Per Klaviyo's API semantics:

- **Separate `condition_groups`** = AND between groups
- **Multiple `conditions` within one group** = OR between conditions

The original structure required a profile to satisfy ALL THREE conditions (Clicked Email AND Placed Order AND Started Checkout in 365 days). The intended logic is OR — a profile matching ANY ONE qualifies.

### Evidence

The existing "60D Active Customers" segment (`RJbEzz`) confirms the correct pattern: it uses a **single `condition_group`** with two conditions (Clicked Email OR Opened Email) inside it — OR logic.

### Fix Applied

Moved all 3 conditions into a single `condition_group`:

**Before (wrong — AND logic):**
```
condition_groups[0].conditions[0] = Clicked Email 365d    ← Group 1
condition_groups[1].conditions[0] = Placed Order 365d     ← Group 2
condition_groups[2].conditions[0] = Started Checkout 365d ← Group 3
= Profile must satisfy ALL THREE (AND)
```

**After (correct — OR logic):**
```
condition_groups[0].conditions[0] = Clicked Email 365d
condition_groups[0].conditions[1] = Placed Order 365d
condition_groups[0].conditions[2] = Started Checkout 365d
= Profile must satisfy ANY ONE (OR)
```

### Pre-Update Checks

| Check | Result |
|-------|--------|
| Segment not used in any campaign | CONFIRMED (no campaign relationships) |
| Segment not used in any flow | CONFIRMED (no flow-trigger relationships) |
| ID preserved | YES — `TikLgF` unchanged |
| Name preserved | YES — `RDD \| BF 1-Year Active (MPP-Safe)` unchanged |

### Post-Update Verification (fresh GET)

| Field | Value |
|-------|-------|
| **Segment ID** | `TikLgF` |
| **Name** | `RDD \| BF 1-Year Active (MPP-Safe)` |
| **Status** | Active |
| **Processing** | Complete (`is_processing: false`) |
| **Profile count** | **10,757** |
| **Updated** | 2026-10-15T05:04:17+00:00 |
| **Structure** | 1 condition_group, 3 conditions (OR) |

### Definition Verified (from fresh GET)

```json
{
  "condition_groups": [{
    "conditions": [
      {
        "type": "profile-metric",
        "metric_id": "ULiZYT",
        "measurement": "count",
        "measurement_filter": { "type": "numeric", "operator": "greater-than-or-equal", "value": 1 },
        "timeframe_filter": { "type": "date", "operator": "in-the-last", "unit": "day", "quantity": 365 }
      },
      {
        "type": "profile-metric",
        "metric_id": "RgRdRG",
        "measurement": "count",
        "measurement_filter": { "type": "numeric", "operator": "greater-than-or-equal", "value": 1 },
        "timeframe_filter": { "type": "date", "operator": "in-the-last", "unit": "day", "quantity": 365 }
      },
      {
        "type": "profile-metric",
        "metric_id": "YsyKTC",
        "measurement": "count",
        "measurement_filter": { "type": "numeric", "operator": "greater-than-or-equal", "value": 1 },
        "timeframe_filter": { "type": "date", "operator": "in-the-last", "unit": "day", "quantity": 365 }
      }
    ]
  }]
}
```

**Translation:** Profile has Clicked Email (ULiZYT) >= 1 in 365 days **OR** Placed Order (RgRdRG) >= 1 in 365 days **OR** Started Checkout (YsyKTC) >= 1 in 365 days.

### Impact of Correction

The profile count went from unknown (segment was still processing at Step 3) to **10,757 profiles**. Under the old AND logic, only profiles who had done all three actions in 365 days would qualify — a much smaller, artificially restricted group. The corrected OR logic captures the full intended engaged audience.

---

## 2. Union Audience Preparation — RESEARCH COMPLETE (NOT CREATED)

### Source Audience Verification

| # | ID | Type | Name | Opt-in | Profile Count | Status |
|---|-----|------|------|--------|---------------|--------|
| 1 | `SgePwp` | **List** | Email List | double_opt_in | 2,543 | Active |
| 2 | `Tq4SSq` | **List** | Active Users in last 30 weeks | single_opt_in | 12,986 | Active |
| 3 | `RJbEzz` | **Segment** | 60D Active Customers | N/A (dynamic) | Unknown | Active |

**Key finding:** `SgePwp` and `Tq4SSq` are both **lists** (static), while `RJbEzz` is a **dynamic segment**. This matters for how they can be referenced in a union audience definition.

### Supported Method for Combining Audiences

Klaviyo's segment builder supports the `profile-group-membership` condition type, which can reference both lists and segments via `group_ids`. To create a union audience:

**Proposed BF Union Audience definition:**

```
Segment: "RDD | BF Union Audience"
Type: Dynamic

Definition:
  condition_groups: [
    {
      conditions: [
        // OR: member of any of these three source audiences
        { type: "profile-group-membership", group_ids: ["SgePwp"] },    // Email List
        { type: "profile-group-membership", group_ids: ["Tq4SSq"] },    // Active Users 30 weeks
        { type: "profile-group-membership", group_ids: ["RJbEzz"] }     // 60D Active Customers
      ]
    },
    {
      conditions: [
        // AND: must have email marketing consent
        { type: "profile-marketing-consent", consent: "subscribed", channel: "email" }
      ]
    }
  ]
```

**Logic:** (In SgePwp OR In Tq4SSq OR In RJbEzz) AND (Subscribed to Email Marketing)

The 7-day purchaser suppression (`XYFRUs`) is applied at the **campaign send level** as an exclusion segment, not baked into the union audience definition. This is the correct approach because:
1. The suppression window shifts daily (rolling 7 days)
2. Different BF sends may want different suppression windows
3. Klaviyo's campaign builder natively supports exclusion segments

### Important: Consent Model

The union audience explicitly requires `profile-marketing-consent` = subscribed for email. This ensures:
- Purchase activity alone (Placed Order / Started Checkout) does NOT grant send permission
- Only profiles who actively opted into email marketing are included
- Klaviyo's send-level consent check provides a second enforcement layer

### Opt-in Process Difference

| Source | Opt-in Type | Implication |
|--------|-------------|-------------|
| `SgePwp` (Email List) | **double_opt_in** | Highest quality — confirmed via email verification |
| `Tq4SSq` (Active Users 30w) | **single_opt_in** | Standard — subscribed without email confirmation |
| `RJbEzz` (60D Active) | N/A | Dynamic segment — members inherited from their original list subscription |

Both opt-in types are valid for marketing sends. The `profile-marketing-consent` condition in the union audience ensures only currently-subscribed profiles are included, regardless of original opt-in method.

### Per-Send Audience Strategy (November BF Schedule)

| Date | Send | Audience | Suppression |
|------|------|----------|-------------|
| **Nov 21 (Fri)** | Early Access | Subset of union — high-value segment only (e.g., `TikLgF` 1-Year Active intersected with purchasers). Alternatively: union audience targeted with early-access messaging. | `XYFRUs` (7-day purchasers) |
| **Nov 24 (Mon)** | Main Black Friday | **Full BF Union Audience** — all combined sources with consent | `XYFRUs` (7-day purchasers) |
| **Nov 27 (Thu)** | Mid-BF / Cyber | Union audience, potentially excluding Nov 24 openers/clickers (fatigue control) | `XYFRUs` + optional engagement-based suppression |
| **Nov 30 (Sun)** | Last Chance | Union audience — final urgency push | `XYFRUs` (7-day purchasers) |

**Nov 21 Early Access distinction:** The early-access send is typically a smaller, higher-value audience to create exclusivity. Options:
- Use `TikLgF` (1-Year Active, 10,757 profiles) as the early-access audience directly
- Use a subset of the union audience filtered by purchase history
- The exact early-access criteria should be decided by the marketing team

**Nov 24 Main BF:** The full union audience with suppression. This is the primary high-volume send.

**Nov 27 + 30:** Same union audience base, but consider engagement-based fatigue management — profiles who clicked the Nov 24 email may not need the Nov 27 reminder, while non-openers might benefit from a different subject line.

### Estimated Reach

| Source | Profiles | Overlap Expected |
|--------|----------|-----------------|
| SgePwp (Email List) | 2,543 | High — likely a subset of Tq4SSq |
| Tq4SSq (Active Users 30w) | 12,986 | Largest source |
| RJbEzz (60D Active) | Unknown | Likely overlaps significantly with Tq4SSq |

**Estimated union (deduplicated):** Likely **13,000–15,000** unique profiles before consent filtering. After removing unsubscribed/bounced/suppressed, the sendable audience for the main Nov 24 send is estimated at **10,000–13,000** profiles.

The 7-day purchaser suppression (`XYFRUs`, currently 223 profiles) removes a small fraction. As BF approaches and more purchases occur, this number will grow — by design.

### Action Required Before Creation

1. **Confirm the union audience definition** — are all three sources correct?
2. **Decide early-access criteria** for Nov 21 (subset of union, or separate segment?)
3. **Approve creation** — the segment can be created in one API call

---

## 3. Suppression Segment XYFRUs — VERIFIED

| Field | Value |
|-------|-------|
| **Segment ID** | `XYFRUs` |
| **Name** | `RDD \| BF 7-Day Purchaser Suppression` |
| **Status** | Active |
| **Processing** | Complete (`is_processing: false`) |
| **Profile count** | **223** |
| **Created** | 2026-10-15T04:48:40+00:00 |
| **Updated** | 2026-10-15T04:48:54+00:00 |

### Definition Confirmed

```
Placed Order (RgRdRG) >= 1 in last 7 days
```

Rolling 7-day window. Dynamic. No campaign or flow relationships — ready for campaign-level exclusion use.

**223 profiles** currently in the suppression window — RDD had 223 purchasers in the past 7 days. This is a healthy, expected number.

---

## 4. Complete RDD Audience Inventory

### Segments

| # | Segment | ID | Definition | Profile Count | Status |
|---|---------|-----|-----------|---------------|--------|
| 1 | 60D Active Customers | `RJbEzz` | Clicked OR Opened Email in 60 days | Unknown | Active |
| 2 | RDD All Purchasers All time | `SrNMNT` | Placed Order > 0 alltime | ~69,015 | Active |
| 3 | RDD BF 7-Day Purchaser Suppression | `XYFRUs` | Placed Order >= 1 in last 7 days | 223 | Active |
| 4 | **RDD BF 1-Year Active (MPP-Safe)** | **`TikLgF`** | **Clicked Email OR Placed Order OR Started Checkout in 365 days** | **10,757** | **Active (FIXED this step)** |

### Lists

| # | List | ID | Opt-in | Profile Count | Status |
|---|------|----|--------|---------------|--------|
| 1 | Email List | `SgePwp` | double_opt_in | 2,543 | Active |
| 2 | Active Users in last 30 weeks | `Tq4SSq` | single_opt_in | 12,986 | Active |

### Verified Metrics (RDD)

| Metric | ID | Integration | MPP Impact |
|--------|-----|------------|-----------|
| Clicked Email | `ULiZYT` | Klaviyo | MPP-safe |
| Opened Email | `SXT8uq` | Klaviyo | INFLATED by Apple MPP |
| Placed Order | `RgRdRG` | BigCommerce (eDPqAw) | N/A |
| Started Checkout | `YsyKTC` | BigCommerce (eDPqAw) | N/A |
| Received Email | `RbteXV` | Klaviyo | N/A |

---

## 5. Errors and Issues

| Issue | Severity | Resolution |
|-------|----------|------------|
| TikLgF AND/OR logic was wrong | **Critical** | **FIXED** — moved 3 conditions into 1 group (OR). Verified via fresh GET. |
| Step 3 report incorrectly stated condition_groups = OR | **Documentation** | Corrected in this report. The Step 3 report's section "OR Grouping Verification" was wrong — it stated that `condition_groups` are OR containers. They are AND containers; conditions within a group are OR. |

---

## 6. What Was NOT Changed

- No new segments created (union audience is PREPARED, not created)
- No existing segments deleted
- No campaigns, flows, or lists modified
- No SS or SC accounts touched
- No promotional codes created
- No Lark calendars modified
- No API keys rotated
- No campaigns deployed or scheduled

---

## 7. Corrections to Previous Reports

### Step 3 Report — Section 2 "OR Grouping Verification"

The Step 3 report stated:
> "Klaviyo's segment API uses `condition_groups` as OR containers — a profile matching any one group qualifies."

**This is incorrect.** The correct semantics are:
- `condition_groups` = **AND** between groups
- `conditions` within a group = **OR** between conditions

The Step 3 report's JSON showing three separate condition_groups was therefore an AND structure, not OR. This Step 4 corrected the live segment to use the proper single-group structure.

---

## 8. Recommended Next Steps

### Immediate (awaiting approval)

1. **Create RDD BF Union Audience** — definition prepared above, ready for one API call
2. **Decide Nov 21 early-access audience criteria** — use TikLgF directly, or a custom subset?

### Short-term

3. **Create SS/SC replacement API keys** (manual UI procedure, documented in Step 1)
4. **Await Bruce's SKU list** (due 2026-10-20, 5 days)
5. **Await hero artwork** from Design/Regine

### Pre-send

6. **Import BF campaign drafts** to Klaviyo (after content + artwork ready)
7. **Client-matrix rendering test** (Gmail, Apple Mail, Outlook)
8. **Pre-flight product/link verification** on all three brands

---

_Phase 2B Step 4 completed 2026-10-15. One live change: TikLgF AND→OR logic corrected (10,757 profiles). Union audience definition prepared (not created). Suppression segment XYFRUs verified (223 profiles). Awaiting approval for union audience creation._
