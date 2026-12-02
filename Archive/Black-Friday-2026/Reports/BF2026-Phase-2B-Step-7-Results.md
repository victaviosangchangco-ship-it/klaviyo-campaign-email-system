# BF2026 Phase 2B — Step 7 Results

**Date:** 2026-10-15
**Executed by:** Claude (automated, read-only)
**Scope:** SS/SC API key verification + audience readiness audit + BF preparation status

---

## Phase A — Credential Verification

### Key Configuration Status

All three brand `.env` files exist and contain their expected API key variable:

| Brand | Env File | Env Var | Key Present | Format |
|-------|----------|---------|-------------|--------|
| RDD | `Brands/RDD/.env` | `KLAVIYO_API_KEY` | YES | `VARNAME: value` (colon-space) |
| SS | `Brands/SS/.env` | `SS_KLAVIYO_API_KEY` | YES | `VARNAME: value` (colon-space) |
| SC | `Brands/SC/.env` | `SC_KLAVIYO_API_KEY` | YES | `VARNAME: value` (colon-space) |

The platform uses its own env parser (`platform/common/env.js` — `parseEnvFile` /
`resolveVar`) which supports the colon-space format. Standard `dotenv` would NOT parse
these files.

### Account Identity Verification

Both keys connect and return the correct account:

| Brand | Expected Account | Returned Account | Org Name | Status |
|-------|-----------------|-----------------|----------|--------|
| SS | `T7SuPP` | `T7SuPP` | Safety Sector | **MATCH** |
| SC | `W2Ua5v` | `W2Ua5v` | Sector Care | **MATCH** |

### Scope Audit — Existing Keys

Each scope was tested via live API calls (read-only GETs, and malformed POSTs that return
400/422 to prove write access without creating resources).

#### SS Key (`T7SuPP`)

| Scope | Read | Write | Status |
|-------|------|-------|--------|
| Accounts | OK | N/A | Available |
| Campaigns | OK | OK | Available |
| Templates | OK | OK | Available |
| Lists | OK (by ID) | Not tested | Available (see listing note below) |
| Segments | OK (by ID) | **DENIED** | **Read-only — Write missing** |
| Metrics | OK | N/A | Available |
| Flows | **DENIED** | N/A | **Missing** |
| Forms | **DENIED** | N/A | **Missing** |
| Profiles | **DENIED** | N/A | **Missing** |
| Events | **DENIED** | N/A | **Missing** |
| Tags | **DENIED** | N/A | **Missing** |
| Images | **DENIED** | N/A | **Missing** |

#### SC Key (`W2Ua5v`)

| Scope | Read | Write | Status |
|-------|------|-------|--------|
| Accounts | OK | N/A | Available |
| Campaigns | OK | OK | Available |
| Templates | OK | OK | Available |
| Lists | OK (by ID) | Not tested | Available (see listing note below) |
| Segments | OK (by ID) | **DENIED** | **Read-only — Write missing** |
| Metrics | OK | N/A | Available |
| Flows | **DENIED** | N/A | **Missing** |
| Forms | **DENIED** | N/A | **Missing** |
| Profiles | **DENIED** | N/A | **Missing** |
| Events | **DENIED** | N/A | **Missing** |
| Tags | **DENIED** | N/A | **Missing** |
| Images | **DENIED** | N/A | **Missing** |

#### List/Segment Listing Anomaly

Both SS and SC keys return empty results from `GET /lists/` and `GET /segments/` (the
collection listing endpoints), but **direct ID lookups work** (`GET /lists/{id}/` and
`GET /segments/{id}/` both return 200 with full data). This means:

- The keys have sufficient scope to **resolve** audiences by ID (required for campaign drafts)
- The collection listing endpoint requires a different scope level or the current scope
  grants only ID-based access, not enumeration
- Campaign draft creation uses ID-based resolution and **will work** with these keys
- A full audience enumeration audit requires either a broader key or manual Klaviyo UI review

### Verified Scopes on Existing Keys (Both SS and SC)

**Available:** Accounts:Read, Campaigns:Full, Templates:Full, Lists:Read (by ID),
Segments:Read (by ID), Metrics:Read

**Missing:** Segments:Write, Flows:Read, Forms:Read, Profiles:Read, Events:Read, Tags:Read,
Images:Read

### Key Replacement Verdict

**Replacement keys ARE still required** for BF preparation work:
- **Segments:Write** — needed to create SS/SC 7-day purchaser suppression segments
- **Flows:Read** — needed to audit Welcome flows
- **Forms:Read** — needed to audit sign-up forms
- **Profiles:Read** — needed to verify consent status

The existing keys support campaign draft creation (the platform's core function) but not the
BF audit and segment creation tasks.

---

## Phase B — SS and SC Readiness Audit

### SS Account (`T7SuPP`) — Safety Sector

#### Audiences (verified via direct ID lookup)

| ID | Type | Name | Profile Count | Opt-in |
|----|------|------|---------------|--------|
| `Y6Axmi` | List | Safety Sector Customer List | 6,340 | double_opt_in |
| `Tdv6tq` | Segment | Engaged 240D | 18,665 | N/A (dynamic) |
| `UuyeSE` | Segment | 60D Active Customers | 13,454 | N/A (dynamic) |

**Note:** Additional lists/segments may exist but are not discoverable via the current key's
collection listing endpoint. The three IDs above were found by checking campaign audience
references and project memory.

#### Key Metrics (verified)

| Metric | ID | Integration | BF Use |
|--------|-----|------------|--------|
| Clicked Email | `WHjvT9` | Klaviyo | MPP-safe engagement signal |
| Opened Email | `UUTCnE` | Klaviyo | MPP-inflated (use with caution) |
| Placed Order | `Vh5TRj` | BigCommerce | Purchaser suppression + VIP |
| Started Checkout | `SRCXJd` | BigCommerce | High-intent signal |
| Ordered Product | `XGwPYr` | BigCommerce | Product-level targeting |
| Received Email | `T8tJSb` | Klaviyo | Delivery metric |

**Total metrics in account:** 58

#### Prepared SS 7-Day Purchaser Suppression Definition

```json
{
  "data": {
    "type": "segment",
    "attributes": {
      "name": "SS | BF 7-Day Purchaser Suppression",
      "definition": {
        "condition_groups": [{
          "conditions": [{
            "type": "profile-metric",
            "metric_id": "Vh5TRj",
            "measurement": "count",
            "measurement_filter": {
              "type": "numeric",
              "operator": "greater-than-or-equal",
              "value": 1
            },
            "timeframe_filter": {
              "type": "date",
              "operator": "in-the-last",
              "unit": "day",
              "quantity": 7
            }
          }]
        }]
      }
    }
  }
}
```

**Requires:** Segments:Write scope (missing on current key)

#### SS Campaign History

10 campaigns sent, most recent: `SS-2026-38` (sent, using segments `Tdv6tq` + list
`Y6Axmi`). Default sender: `hello@safetysector.com.au`. The brand config specifies
`sales@safetysector.com.au` (confirmed as verified sending domain).

#### SS BF Audience Recommendation

| BF Send | Included | Excluded |
|---------|----------|----------|
| Nov 21 Early Access | SS equivalent of All Purchasers (to be created, or identify existing) | 7-Day Suppression (to be created) |
| Nov 21 Preview | `Y6Axmi` (Customer List) + `Tdv6tq` (Engaged 240D) | All Purchasers + 7-Day Suppression |
| Nov 24 Main BF | `Y6Axmi` + `Tdv6tq` + `UuyeSE` (60D Active) | 7-Day Suppression |
| Nov 27 BF Reminder | `Y6Axmi` + `Tdv6tq` + `UuyeSE` | 7-Day Suppression |
| Nov 30 Last Chance | SS 1-Year Active (to be created) | 7-Day Suppression |

**Missing SS audiences for BF:**
1. SS All Purchasers All time (for early access — may already exist but undiscoverable)
2. SS 7-Day Purchaser Suppression (definition prepared above)
3. SS 1-Year Active MPP-Safe (for Nov 30 last chance)

#### SS Sign-up Forms and Welcome Flow

**Cannot be audited** — Forms:Read and Flows:Read scopes are missing on the current key.
These require the replacement key.

---

### SC Account (`W2Ua5v`) — SectorCare

#### Audiences (verified via direct ID lookup)

| ID | Type | Name | Profile Count | Opt-in |
|----|------|------|---------------|--------|
| `Vetxku` | List | SC - All Subscribers | 322 | single_opt_in |

**Note:** SC has a significantly smaller subscriber base than SS or RDD. Only one audience
was found via campaign references. Additional lists/segments may exist but are
undiscoverable via the current key.

#### Key Metrics (verified)

| Metric | ID | Integration | BF Use |
|--------|-----|------------|--------|
| Clicked Email | `RGYjYm` | Klaviyo | MPP-safe engagement signal |
| Opened Email | `XHh38r` | Klaviyo | MPP-inflated (use with caution) |
| Placed Order | `THesCu` | BigCommerce | Purchaser suppression + VIP |
| Placed Order | `VitPAK` | Zapier | **Duplicate — Zapier integration** |
| Started Checkout | `UHFQTL` | BigCommerce | High-intent signal |
| Started Checkout | `SqWh4x` | Zapier | **Duplicate — Zapier integration** |
| Received Email | `VUR9BW` | Klaviyo | Delivery metric |

**Total metrics in account:** 49

**SC has duplicate Placed Order and Started Checkout metrics** from both BigCommerce and
Zapier integrations. For BF segments, use the **BigCommerce** metrics (`THesCu` for Placed
Order, `UHFQTL` for Started Checkout) to match the RDD pattern and ensure data consistency.

#### Prepared SC 7-Day Purchaser Suppression Definition

```json
{
  "data": {
    "type": "segment",
    "attributes": {
      "name": "SC | BF 7-Day Purchaser Suppression",
      "definition": {
        "condition_groups": [{
          "conditions": [{
            "type": "profile-metric",
            "metric_id": "THesCu",
            "measurement": "count",
            "measurement_filter": {
              "type": "numeric",
              "operator": "greater-than-or-equal",
              "value": 1
            },
            "timeframe_filter": {
              "type": "date",
              "operator": "in-the-last",
              "unit": "day",
              "quantity": 7
            }
          }]
        }]
      }
    }
  }
}
```

**Requires:** Segments:Write scope (missing on current key)

#### SC Campaign History

9 campaigns sent, most recent: `SC | New Product Launch | Everyday Support` (sent, using
list `Vetxku`). Default sender: `sales@sectorcare.com.au`. The brand config has
`fromEmail: null` (To be confirmed) — but the account's default sender is confirmed as
`sales@sectorcare.com.au`.

#### SC Audience Size Concern

SC's only known list has **322 profiles**. This is a very small audience for a Black Friday
campaign. Considerations:

1. There may be additional lists/segments not discoverable with the current key
2. The subscriber base may genuinely be small (SC is a newer/smaller brand)
3. A warm-up campaign before BF is especially important for SC to build the list
4. The Oct 27 pop-up sign-up form deadline is critical for SC audience growth

#### SC BF Audience Recommendation

| BF Send | Included | Excluded |
|---------|----------|----------|
| Nov 24 Main BF | `Vetxku` (All Subscribers, 322) + any additional lists/segments found after key upgrade | 7-Day Suppression (to be created) |

**Note:** With only 322 known subscribers, the Nov 21 early access / preview split may not
be practical for SC. Consider a single BF send on Nov 24 unless additional audiences are
discovered after the key upgrade.

#### SC Sign-up Forms and Welcome Flow

**Cannot be audited** — Forms:Read and Flows:Read scopes are missing on the current key.

**Important — Q1 2027 SectorCare flow-fix restriction:** Per project context, SC flow
modifications are restricted until Q1 2027. If the Welcome flow audit reveals issues, flag
them for clarification rather than attempting fixes. The audit itself (read-only) does not
conflict with this restriction.

---

## Key Comparison: All Three Brands

| Dimension | RDD (`XAUdQX`) | SS (`T7SuPP`) | SC (`W2Ua5v`) |
|-----------|---------------|---------------|---------------|
| **API key status** | Full access (via MCP) | Partial (missing 6 scopes) | Partial (missing 6 scopes) |
| **Known lists** | 2 (SgePwp: 2,543 + Tq4SSq: 12,986) | 1 (Y6Axmi: 6,340) | 1 (Vetxku: 322) |
| **Known segments** | 4 (incl. 2 BF segments) | 2 (Tdv6tq: 18,665 + UuyeSE: 13,454) | 0 known |
| **BF suppression** | Created (`XYFRUs`, 223) | Prepared (not created) | Prepared (not created) |
| **BF 1-Year Active** | Created (`TikLgF`, 10,757) | Not prepared | Not prepared |
| **All Purchasers** | Exists (`SrNMNT`, 69,050) | Unknown (key can't enumerate) | Unknown |
| **Placed Order metric** | `RgRdRG` (BigCommerce) | `Vh5TRj` (BigCommerce) | `THesCu` (BigCommerce) |
| **Clicked Email metric** | `ULiZYT` (Klaviyo) | `WHjvT9` (Klaviyo) | `RGYjYm` (Klaviyo) |
| **Duplicate metrics** | None | None | YES (Zapier duplicates) |
| **Default sender** | `sales@retaildisplaydirect.com.au` | `hello@safetysector.com.au` | `sales@sectorcare.com.au` |
| **Subscriber base** | ~15,000+ (estimated union) | ~18,000+ (Engaged 240D) | ~322 (known) |
| **Welcome flow** | Not audited | Cannot audit (scope) | Cannot audit (scope) |
| **Sign-up forms** | Not audited | Cannot audit (scope) | Cannot audit (scope) |

---

## Phase C — Blockers and Required Actions

### Immediate Blockers

| # | Blocker | Affects | Resolution |
|---|---------|---------|------------|
| 1 | **SS/SC API keys missing Segments:Write** | Cannot create SS/SC BF suppression segments | Replace keys (manual procedure in Step 6 report) |
| 2 | **SS/SC API keys missing Flows:Read** | Cannot audit Welcome flows | Same key replacement |
| 3 | **SS/SC API keys missing Forms:Read** | Cannot audit sign-up forms | Same key replacement |
| 4 | **SS/SC API keys missing Profiles:Read** | Cannot verify consent status | Same key replacement |
| 5 | **SC audience size (322)** | BF campaign reach very limited | Warm-up + pop-up form critical |
| 6 | **SC duplicate metrics (Zapier)** | Risk of double-counting in segment definitions | Use BigCommerce metrics only |

### Deadlines at Risk

| Deadline | Task | Status | Risk |
|----------|------|--------|------|
| **Oct 20** | Bruce's SKU list (v1) | Pending | 5 days — external dependency |
| **Oct 24** | Warm-up campaign ready | **AT RISK** — requires SS/SC key upgrade first | 9 days |
| **Oct 27** | Pop-up sign-up form deadline | **AT RISK** — requires Forms:Read to audit | 12 days |
| **Nov 21** | Early Access send | Requires audiences + content + artwork | 37 days |

### Recommended First Live Implementation (After Key Replacement)

**Priority order:**

1. **Replace SS and SC API keys** (manual, Step 6 procedure — 10 scopes each)
2. **Re-run this audit** with new keys to discover all lists, segments, forms, and flows
3. **Audit Welcome flows** (read-only) for both SS and SC
4. **Audit sign-up forms** and verify subscriber routing
5. **Create SS 7-Day Purchaser Suppression** (definition prepared above — `Vh5TRj` metric)
6. **Create SC 7-Day Purchaser Suppression** (definition prepared above — `THesCu` metric)
7. **Create SS/SC All Purchasers segments** (for early access targeting)
8. **Create SS/SC 1-Year Active MPP-Safe segments** (for Nov 30 last chance)
9. **Address SC audience size** — verify if additional audiences exist; plan warm-up

---

## Existing Progress Verification

| Item | Status | Verified |
|------|--------|---------|
| `XYFRUs` (RDD 7-Day Suppression) | Active, 223 profiles | GET via MCP — correct definition |
| `TikLgF` (RDD 1-Year Active) | Active, 10,757 profiles | GET via MCP — OR logic confirmed |
| `SrNMNT` (RDD All Purchasers) | Active, 69,050 profiles | GET via MCP — alltime definition |
| `RJbEzz` (RDD 60D Active) | Active, 10,625 profiles | GET via MCP — Clicked OR Opened |
| RDD BF designs (v1 + v2) | Unchanged | File listing verified |
| SS BF designs (v1 + v2) | Unchanged | File listing verified |
| SC BF designs (v1 + v2) | Unchanged (logo fixed Step 3) | File listing verified |
| Weekly campaigns | Not modified | No write operations performed |
| Lark calendars | Not modified | No calendar operations performed |

---

## What Was NOT Changed

- No segments created, modified, or deleted
- No campaigns created or modified
- No API keys rotated or revoked
- No flows or forms modified
- No Lark calendars modified
- No BF HTML designs modified
- No promotional codes created
- No credentials exposed in output
- No campaigns deployed or scheduled

---

_Phase 2B Step 7 completed 2026-10-15. Read-only. SS and SC keys verified (correct accounts,
partial scopes). Both accounts have active campaign history. SS has 3 known audiences
(18,665 engaged subscribers). SC has 1 known audience (322 subscribers — BF reach concern).
Key replacement still required for Segments:Write + Flows/Forms/Profiles:Read. Suppression
segment definitions prepared for both brands. Next action: manual API key replacement._
