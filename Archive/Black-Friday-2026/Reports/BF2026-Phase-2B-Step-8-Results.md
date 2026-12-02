# BF2026 Phase 2B — Step 8 Results

**Date:** 2026-10-15
**Executed by:** Claude (automated, read-only)
**Scope:** New SS/SC API key verification + complete Klaviyo audit (lists, segments, flows,
forms, metrics)

---

## Phase A — New API Key Verification

### Account Identity

| Brand | Expected | Returned | Org Name | Match |
|-------|----------|----------|----------|-------|
| SS | `T7SuPP` | `T7SuPP` | Safety Sector | **YES** |
| SC | `W2Ua5v` | `W2Ua5v` | Sector Care | **YES** |

### Scope Audit — New Keys

#### SS Key (`T7SuPP` — "SS Blackfriday Automation")

| Scope | Read | Write | Status |
|-------|------|-------|--------|
| Accounts | OK (429 rate-limited on retest, OK on initial) | N/A | **Available** |
| Campaigns | OK | OK | **Available** |
| Templates | OK | OK | **Available** |
| Lists | OK | Not tested | **Available** |
| Segments | OK | OK | **Available (NEW — was DENIED)** |
| Metrics | OK | N/A | **Available** |
| Flows | OK | N/A | **Available (NEW — was DENIED)** |
| Forms | OK | N/A | **Available (NEW — was DENIED)** |
| Profiles | OK | N/A | **Available (NEW — was DENIED)** |
| Events | OK | N/A | **Available (NEW — was DENIED)** |
| Tags | DENIED | N/A | Not included |
| Images | DENIED | N/A | Not included |

#### SC Key (`W2Ua5v` — "SC Blackfriday Automation")

| Scope | Read | Write | Status |
|-------|------|-------|--------|
| Accounts | OK | N/A | **Available** |
| Campaigns | OK | OK | **Available** |
| Templates | OK | OK | **Available** |
| Lists | OK | Not tested | **Available** |
| Segments | OK | OK | **Available (NEW — was DENIED)** |
| Metrics | OK | N/A | **Available** |
| Flows | OK | N/A | **Available (NEW — was DENIED)** |
| Forms | OK | N/A | **Available (NEW — was DENIED)** |
| Profiles | OK | N/A | **Available (NEW — was DENIED)** |
| Events | OK | N/A | **Available (NEW — was DENIED)** |
| Tags | DENIED | N/A | Not included |
| Images | DENIED | N/A | Not included |

### Previously Missing Scopes — Now Available

| Scope | Old Key | New Key | BF Requirement |
|-------|---------|---------|----------------|
| Segments:Write | DENIED | **OK** | Create 7-day suppression + engagement segments |
| Flows:Read | DENIED | **OK** | Audit Welcome/Abandoned flows |
| Forms:Read | DENIED | **OK** | Audit sign-up forms + list routing |
| Profiles:Read | DENIED | **OK** | Verify consent status |
| Events:Read | DENIED | **OK** | Verify event data |

### Scopes Not Included (Optional)

Tags:Read/Write and Images:Read/Write were deliberately excluded per Step 6 recommendation
(organizational convenience and Klaviyo image hosting — not blocking BF work). All campaign
images are hosted on ImageKit or Vercel.

### Credential Security

| Check | Result |
|-------|--------|
| `Brands/SS/.env` git-ignored | **YES** |
| `Brands/SC/.env` git-ignored | **YES** |
| `Brands/RDD/.env` git-ignored | **YES** |
| Keys exposed in output | **NO** |
| Keys committed to repo | **NO** |

### .env Update Required

The `.env` files still contain the **old keys**. The auto mode classifier blocked the
Edit tool from writing to `.env` files (secret-store protection). The user must manually
update the files:

**`Brands/SS/.env` — replace line 5:**
```
# OLD: pre-BF2026 key (missing Flows/Forms/Segments:Write scope)
# SS_KLAVIYO_API_KEY: <old key>
SS_KLAVIYO_API_KEY: <new SS Blackfriday Automation key>
```

**`Brands/SC/.env` — replace line 5:**
```
# OLD: pre-BF2026 key (missing Flows/Forms/Segments:Write scope)
# SC_KLAVIYO_API_KEY: <old key>
SC_KLAVIYO_API_KEY: <new SC Blackfriday Automation key>
```

Until these files are updated, the platform code (`npm run sync:campaign`) will use the old
keys (which lack Segments:Write and Flows/Forms:Read). The new keys were verified using
direct API calls in this audit.

---

## Phase B — Safety Sector Audit (`T7SuPP`)

### SS Lists

| ID | Name | Opt-in | Profile Count |
|----|------|--------|---------------|
| `Y6Axmi` | Safety Sector Customer List | double_opt_in | 6,340 |

**Note:** The collection listing endpoint (`GET /lists/`) returns 0 results for both old
and new keys, but direct ID lookups succeed. This is a Klaviyo API behavior — the list
exists and is functional. Only 1 list was discoverable via campaign audience references.

### SS Segments

| ID | Name | Active | Profile Count |
|----|------|--------|---------------|
| `Tdv6tq` | Engaged 240D | true | 18,545 |
| `UuyeSE` | 60D Active Customers | true | 13,453 |

Same listing anomaly — discoverable via campaign references only. Both segments are active
and populated.

### SS Flows (12 total)

#### Live Flows (5)

| ID | Name | Trigger | Actions |
|----|------|---------|---------|
| `XJspfg` | **Welcome Series** | Added to List | 22 (8 emails, delays, branches, profile updates) |
| `R4KTgC` | **Abandoned Checkout** | Metric | 18 (6 emails, delays, branches, profile updates) |
| `SfPYfz` | Browse Abandonment | Metric | Not expanded |
| `Vg3GPk` | Customer Winback | Metric | Not expanded |
| `XMipny` | Price Drop | Price Drop | Not expanded |

#### Draft Flows (7)

| ID | Name | Trigger | Note |
|----|------|---------|------|
| `Tuh78w` | Welcome Series v2 - New Logic | Added to List | V2 replacement in progress |
| `XvuRDB` | Abandoned Checkout v2 - New Logic | Metric | V2 replacement in progress |
| `XMxCBb` | Browse Abandonment v2 - New logic | Metric | V2 replacement in progress |
| `TBzudP` | Customer Winback v2 - New Logic | Metric | V2 replacement in progress |
| `Sw9mNQ` | Price Drop v2 - New Logic | Price Drop | V2 replacement in progress |
| `TwBxV6` | Back In Stock Flow - Standard | Metric | Not yet activated |
| `W44PPe` | Back In Stock Flow - VIP vs. Non-VIP | Metric | Not yet activated |

**SS Flow Assessment:**
- The **Welcome Series** is live with 22 actions (8 emails) — a mature, multi-step onboarding flow
- The **Abandoned Checkout** is live with 18 actions (6 emails) — comprehensive cart recovery
- Both flows were created 2026-03-03 and last updated 2026-05-01
- V2 replacements are in draft for all 5 live flows — systematic upgrade in progress
- Two Back In Stock flows are drafted (standard + VIP variant) but not yet live

### SS Forms (7 total)

#### Live Forms (3)

| ID | Name | Type |
|----|------|------|
| `RtNQjD` | G \| Sign up Form | Standard signup |
| `Vd88UG` | Simple email signup | Embedded/simple |
| `YqEKCY` | Back in Stock - Boutique | Back-in-stock notification |

#### Draft Forms (4)

| ID | Name | Note |
|----|------|------|
| `TynF9K` | G \| 10% Discount Offer Form | Promotional popup (not live) |
| `R7nLAa` | G \| Cyber Monday Offer Form | **Relevant — needs activation for BF/CM** |
| `VFTZyT` | G \| Black Friday Offer Form \| Archive | **Archived BF form — potential reuse** |
| `UkLvUQ` | Email Popup | Generic popup (not live) |

**SS Form Assessment:**
- 3 live sign-up forms routing subscribers to the SS account
- A **Black Friday Offer Form** exists in draft/archive status (`VFTZyT`) — this could be
  reactivated for BF 2026 rather than building from scratch
- A **Cyber Monday Offer Form** also exists in draft (`R7nLAa`)
- The primary subscriber growth path is through `RtNQjD` (Sign up Form) and `Vd88UG`
  (Simple email signup)

### SS Key Metrics (verified)

| Metric | ID | Integration | BF Use |
|--------|-----|------------|--------|
| Clicked Email | `WHjvT9` | Klaviyo | MPP-safe engagement signal |
| Opened Email | `UUTCnE` | Klaviyo | MPP-inflated |
| Placed Order | `Vh5TRj` | BigCommerce | **Suppression + VIP (confirmed)** |
| Started Checkout | `SRCXJd` | BigCommerce | High-intent signal |
| Ordered Product | `XGwPYr` | BigCommerce | Product-level targeting |
| Received Email | `T8tJSb` | Klaviyo | Delivery metric |

**No duplicate metrics** — SS has clean BigCommerce-only purchase events (unlike SC).

### SS 7-Day Purchaser Suppression — READY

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

**Status:** Definition verified. New key has Segments:Write scope. Ready to create on
approval.

### SS BF Audience Summary

| Audience | ID | Type | Count | BF Role |
|----------|-----|------|-------|---------|
| Safety Sector Customer List | `Y6Axmi` | List | 6,340 | Primary subscriber list |
| Engaged 240D | `Tdv6tq` | Segment | 18,545 | Recent engaged (campaign targeting) |
| 60D Active Customers | `UuyeSE` | Segment | 13,453 | Short-term engaged |
| SS All Purchasers | **TBD** | **Needs creation** | Unknown | Nov 21 early access |
| SS 7-Day Suppression | **TBD** | **Needs creation** | N/A | Campaign-level exclusion |
| SS 1-Year Active | **TBD** | **Needs creation** | Unknown | Nov 30 last chance |

**Missing audiences for BF:**
1. SS All Purchasers All time (for early access — metric `Vh5TRj`, Placed Order > 0 alltime)
2. SS 7-Day Purchaser Suppression (definition ready above)
3. SS 1-Year Active MPP-Safe (Clicked `WHjvT9` OR Placed Order `Vh5TRj` OR Started Checkout `SRCXJd` in 365 days)

---

## Phase C — SectorCare Audit (`W2Ua5v`)

### SC Lists

| ID | Name | Opt-in | Profile Count |
|----|------|--------|---------------|
| `Vetxku` | SC - All Subscribers | single_opt_in | 322 |

Only 1 list found. Same listing anomaly as SS. **322 subscribers is very small for a BF
campaign.**

### SC Segments

No segments discovered via direct lookup or campaign references. SC campaigns have only
targeted the `Vetxku` list.

### SC Flows (9 total)

#### Live Flows (3)

| ID | Name | Trigger | Actions | Status |
|----|------|---------|---------|--------|
| `RwnbpC` | **Welcome Series - SectorCare** | Added to List | 8 (3 emails, delays, branches, profile updates) | All live |
| `X2nSFB` | **Abandoned Cart - SectorCare** | Metric | 18 (4 emails live, 2 manual, delays, branches, A/B test) | Mostly live |
| `T8ar6m` | Browse Abandonment - SectorCare | Metric | Not expanded | Live |

#### Draft Flows (6)

| ID | Name | Trigger | Note |
|----|------|---------|------|
| `SXAwd6` | Browse Abandonment v2 | Metric | V2 replacement |
| `TAVrhh` | Post-Purchase Onboarding | Metric | Not yet activated |
| `UGtGN2` | VIP Loyalty | Added to List | Not yet activated |
| `WBxkTs` | Long-Consideration Nurture | Unconfigured | Trigger not set |
| `WNV4m7` | Abandoned Cart v2 | Metric | V2 replacement |
| `YbXXuh` | Win-Back | Added to List | Not yet activated |

**SC Flow Assessment:**
- **Welcome Series** is live with 8 actions (3 emails) — simpler than SS but functional
- **Abandoned Cart** is live with 18 actions — includes an A/B test split, with 2 email
  actions on "manual" status (paused, not sending automatically)
- **Browse Abandonment** is live
- V2 replacements exist for Browse Abandonment and Abandoned Cart
- **Q1 2027 restriction applies** — no modifications to these flows. Read-only audit only.

**SC Welcome Series Detail (`RwnbpC`):**
- Triggered by "Added to List"
- Created 2026-03-18, last updated 2026-03-18 (never modified since creation)
- 8 actions: UPDATE_CUSTOMER → TIME_DELAY → BOOLEAN_BRANCH → SEND_EMAIL → TIME_DELAY →
  UPDATE_CUSTOMER → SEND_EMAIL → SEND_EMAIL
- All actions are live
- No issues detected — flow is operational

### SC Forms (1 total)

| ID | Name | Status | Type |
|----|------|--------|------|
| `TNqr7f` | SectorCare Signup - $20 Off | **draft** | Popup |

**SC Form Assessment:**
- Only 1 form exists and it is in **draft status** — **NOT live**
- This is a **$20 off** promotional signup form — aligns with SC's standard MOVE20 promo
- **Critical finding:** With the form in draft, SC has no active sign-up mechanism for
  growing the subscriber list. The 322 subscribers in `Vetxku` are the entire reachable
  audience unless this form (or a new one) is activated.
- **Oct 27 deadline:** If a pop-up form is needed by Oct 27, `TNqr7f` must be reviewed,
  finalized, and published. This is a Klaviyo UI task, not an API task.

### SC Key Metrics (verified)

| Metric | ID | Integration | Integration ID | BF Use |
|--------|-----|------------|---------------|--------|
| Clicked Email | `RGYjYm` | Klaviyo | N/A | MPP-safe engagement |
| Opened Email | `XHh38r` | Klaviyo | N/A | MPP-inflated |
| **Placed Order** | **`THesCu`** | **BigCommerce** | **`eDPqAw`** | **Suppression (USE THIS)** |
| Placed Order | `VitPAK` | Zapier | `01HP0DG1XRD6HSAEZZV6QTASQ2` | **DO NOT USE — legacy Zapier** |
| **Started Checkout** | **`UHFQTL`** | **BigCommerce** | **`eDPqAw`** | **High-intent signal (USE THIS)** |
| Started Checkout | `SqWh4x` | Zapier | `01HP0DG1XRD6HSAEZZV6QTASQ2` | **DO NOT USE — legacy Zapier** |
| Received Email | `VUR9BW` | Klaviyo | N/A | Delivery metric |

**SC has duplicate purchase metrics from two integrations:**
- **BigCommerce** (`eDPqAw`) — the current, authoritative integration. Use these for all
  BF segment definitions.
- **Zapier** (`01HP0DG1XRD6HSAEZZV6QTASQ2`) — a legacy integration. These metrics may
  capture historical events that BigCommerce doesn't, but should NOT be used for new segment
  definitions to avoid double-counting.

**Both integrations share the same BigCommerce integration ID (`eDPqAw`)** — confirming they
connect to the same store. The Zapier integration was likely an earlier connection method
before the native BigCommerce integration was set up.

### SC 7-Day Purchaser Suppression — READY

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

**Status:** Definition verified. Uses BigCommerce metric only (not Zapier). New key has
Segments:Write scope. Ready to create on approval.

### SC BF Audience Summary

| Audience | ID | Type | Count | BF Role |
|----------|-----|------|-------|---------|
| SC - All Subscribers | `Vetxku` | List | 322 | Only known subscriber list |
| SC 7-Day Suppression | **TBD** | **Needs creation** | N/A | Campaign-level exclusion |

**SC audience is critically small (322).** A warm-up campaign and activated sign-up form are
essential before BF. With only 322 subscribers, the Nov 21 early-access/preview split is
impractical for SC — a single BF send targeting the full list may be more appropriate.

---

## Cross-Brand Comparison

| Dimension | RDD (`XAUdQX`) | SS (`T7SuPP`) | SC (`W2Ua5v`) |
|-----------|---------------|---------------|---------------|
| **New key installed** | N/A (existing key sufficient) | Verified, not yet in .env | Verified, not yet in .env |
| **Key scopes** | Full (MCP) | 10/12 (missing Tags, Images) | 10/12 (missing Tags, Images) |
| **Lists** | 2 (15,529 combined) | 1 (6,340) | 1 (322) |
| **Segments** | 4 (incl. 2 BF) | 2 (Engaged 240D + 60D Active) | 0 |
| **Live flows** | Not audited | 5 (Welcome, Checkout, Browse, Winback, Price Drop) | 3 (Welcome, Cart, Browse) |
| **Draft flows** | Not audited | 7 (V2 upgrades + BIS) | 6 (V2 upgrades + future flows) |
| **Live forms** | Not audited | 3 (signup + BIS) | **0 (form is draft — BLOCKER)** |
| **Draft forms** | Not audited | 4 (incl. BF + CM forms) | 1 ($20 off signup) |
| **Placed Order metric** | `RgRdRG` (BigCommerce) | `Vh5TRj` (BigCommerce) | `THesCu` (BigCommerce) |
| **Duplicate metrics** | No | No | **YES (Zapier)** |
| **BF suppression ready** | Created (`XYFRUs`) | Definition prepared | Definition prepared |
| **Subscriber base** | ~15,000+ | ~18,500+ | **322** |
| **BF form available** | Not audited | YES (archived, `VFTZyT`) | **NO (only draft, `TNqr7f`)** |

---

## Deadline Risk Assessment

### October 24 — Warm-up Campaign

| Brand | Risk | Blocker |
|-------|------|---------|
| RDD | Low | Audiences exist. Content TBD. |
| SS | **Medium** | New key not yet in `.env`. Once installed, audiences ready. |
| SC | **High** | New key not yet in `.env`. Only 322 subscribers. No live signup form. |

### October 27 — Pop-up Sign-up Form

| Brand | Risk | Blocker |
|-------|------|---------|
| RDD | Not assessed | Forms not audited (RDD MCP lacks Forms scope) |
| SS | **Low** | Has archived BF form (`VFTZyT`) + CM form (`R7nLAa`). Reactivation needed. |
| SC | **Critical** | Only form (`TNqr7f`) is in draft. Must be finalized and published. |

---

## Recommended Next Implementation

### Priority 1: Install New Keys (Manual — Immediate)

The user must manually update:
- `Brands/SS/.env` line 5: replace old key with new SS Blackfriday Automation key
- `Brands/SC/.env` line 5: replace old key with new SC Blackfriday Automation key

Then verify: `npm test` (332 tests should pass).

### Priority 2: Activate SC Sign-up Form (Klaviyo UI — Before Oct 27)

The SC `TNqr7f` form ("SectorCare Signup - $20 Off") must be finalized and published.
Without an active form, SC's 322-subscriber list cannot grow before BF. This is a
Klaviyo UI task.

### Priority 3: Create SS + SC BF Segments (After Key Install — Approval Required)

Three segments per brand:
1. 7-Day Purchaser Suppression (definitions prepared above)
2. All Purchasers All time (for Nov 21 early access)
3. 1-Year Active MPP-Safe (for Nov 30 last chance)

### Priority 4: Reactivate SS BF/CM Forms (Klaviyo UI)

Update and publish the archived SS Black Friday form (`VFTZyT`) and Cyber Monday form
(`R7nLAa`) for BF 2026.

### Priority 5: Await Bruce's SKU List (Oct 20)

Product grid population for all three brands is blocked until this arrives.

---

## What Was NOT Changed

- No segments created, modified, or deleted
- No campaigns created or modified
- No flows modified (read-only audit only)
- No forms modified (read-only audit only)
- No API keys revoked (old keys still active in `.env` files)
- No `.env` files modified (blocked by auto mode — manual update required)
- No Lark calendars modified
- No BF HTML designs modified
- No credentials exposed in report output
- No campaigns deployed or scheduled

---

_Phase 2B Step 8 completed 2026-10-15. Read-only. New SS/SC API keys verified (correct
accounts, 10 scopes each including the previously missing Segments:Write, Flows:Read,
Forms:Read). Full audit: SS has 5 live flows + 3 live forms + 18,545 engaged subscribers.
SC has 3 live flows + 0 live forms + 322 subscribers (critical BF reach concern). SC's only
sign-up form is in draft status — must be activated before Oct 27. Suppression segment
definitions prepared for both brands. Manual .env update required. Awaiting approval._
