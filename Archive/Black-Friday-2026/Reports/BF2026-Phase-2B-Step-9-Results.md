# BF2026 Phase 2B — Step 9 Results

**Date:** 2026-10-15
**Executed by:** Claude (automated, read-only)
**Scope:** API migration readiness, SC form audit, SS/SC suppression preparation

---

## Task 1 — API Configuration Migration Readiness

### How the Platform Consumes .env Keys

The SS and SC Klaviyo API keys are loaded through a single, consistent path:

1. **Config files** define the env var name and file path:
   - SS: `config/brands/SS.config.json` → `apiKeyEnvVar: "SS_KLAVIYO_API_KEY"`, `envPath: "Brands/SS/.env"`
   - SC: `config/brands/SC.config.json` → `apiKeyEnvVar: "SC_KLAVIYO_API_KEY"`, `envPath: "Brands/SC/.env"`

2. **`platform/common/env.js`** — `parseEnvFile()` reads the colon-space format;
   `resolveVar()` checks `process.env` first, then file. Process env takes precedence.

3. **`platform/integrations/klaviyo/config.js`** — `loadKlaviyoConfig(brandCode)` calls
   `parseEnvFile` + `resolveVar` and exposes `hasApiKey: Boolean` (never the value).

4. **Consumers** — every Klaviyo-touching module resolves the key the same way:
   - `sync-campaign-draft.js` — upsert template + create/update draft
   - `verify-draft-campaign.js` — verify draft state
   - `verify-html-upload.js` — verify template content
   - `verify-connectivity.js` — connectivity health check
   - `verify-lists.js` — list validation
   - `verify-segments.js` — segment validation
   - `live-orchestrator.js` — the main pipeline entry point

5. **Safety guard** — `safety.js` scans all Klaviyo modules for send/schedule references.
   The guard is scope-independent — it blocks send capability at the source level, not at
   the API key level. Replacing a key does not affect this guard.

### Impact of Key Replacement on Existing Automation

| System | Current key usage | Impact of replacement |
|--------|-------------------|----------------------|
| Weekly campaign engine (`npm run campaign`) | Reads key from `.env` at runtime | **None** — key is resolved fresh each run |
| `npm run sync:campaign` | Reads key from `.env` at runtime | **None** — same resolution path |
| Brand isolation tests | Use fake keys (`pk_fake_ss`) | **None** — tests never read real `.env` |
| BigCommerce product source | Uses `Brands/_shared/.env` (separate file) | **Not affected** |
| Lark calendar integration | Uses root `.env` (separate file) | **Not affected** |

**No cached key state exists.** Every platform operation resolves the key fresh from disk
at invocation time. Replacing the key in the `.env` file takes effect on the next run
without any restart, cache flush, or config reload.

### Single Variable — No BF-Specific Variable Needed

Each brand's `.env` file contains exactly **one variable** (the Klaviyo API key). The
platform resolves it by a single, brand-prefixed name (`SS_KLAVIYO_API_KEY` /
`SC_KLAVIYO_API_KEY`). There is no benefit to a separate BF-specific variable because:

1. The old keys lack `Segments:Write` — they cannot create BF suppression segments at all
2. The new keys are strict supersets (same scopes + 5 more)
3. Both old and new keys have `Campaigns:Full` and `Templates:Full` — existing weekly
   automation works identically with either key
4. There is no "fallback" codepath — the platform reads exactly one key per brand

### Git Tracking Verification

| File | In `.gitignore` | Verified |
|------|-----------------|----------|
| `Brands/SS/.env` | YES (via `Brands/**/.env`) | Confirmed |
| `Brands/SC/.env` | YES (via `Brands/**/.env`) | Confirmed |
| `Brands/RDD/.env` | YES (via `Brands/**/.env`) | Confirmed |
| `Brands/_shared/.env` | YES (via `Brands/**/.env`) | Confirmed |

### Migration Recommendation: SAFE — Direct Replacement

**It is safe to replace the existing keys.** A separate BF-specific variable is not
preferable because the platform has no mechanism to switch between two keys for the same
brand, and adding one would require code changes with no benefit.

### Safe Migration Procedure

```
1. Back up the existing file:
   copy Brands\SS\.env Brands\SS\.env.bak
   copy Brands\SC\.env Brands\SC\.env.bak

2. Edit each file — replace line 5 only:
   Brands\SS\.env:  SS_KLAVIYO_API_KEY: <new SS Blackfriday Automation key>
   Brands\SC\.env:  SC_KLAVIYO_API_KEY: <new SC Blackfriday Automation key>

3. Verify connectivity:
   node platform/integrations/klaviyo/verify-connectivity.js SS
   node platform/integrations/klaviyo/verify-connectivity.js SC

4. Run test suite:
   npm test

5. Verify existing weekly automation:
   npm run sync:campaign -- --brand SS --dry-run
   npm run sync:campaign -- --brand SC --dry-run

6. If any step fails, restore from backup:
   copy Brands\SS\.env.bak Brands\SS\.env
   copy Brands\SC\.env.bak Brands\SC\.env
```

**Do NOT delete the `.env.bak` files** — they contain the old keys as fallback until
BF is fully shipped.

---

## Task 2 — SectorCare Sign-up Form Readiness

### Form `TNqr7f` — Current State

| Field | Value |
|-------|-------|
| **Name** | SectorCare Signup - $20 Off |
| **Status** | **draft** (NOT live) |
| **Type** | Popup |
| **AB Test** | No |
| **Created** | 2026-04-19 |
| **Last Updated** | 2026-04-19 (never modified since creation) |
| **Versions** | 3 popup versions, all in draft |

### Form Versions

| Version ID | Type | Status | Last Updated |
|------------|------|--------|--------------|
| 25551871 | popup | draft | 2026-04-19 |
| 25552130 | popup | draft | 2026-04-19 |
| 25978713 | popup | draft | 2026-04-19 |

All three versions are popup variants, all in draft. None has been published. The form
was created on 2026-04-19 and has never been modified — it has sat untouched for ~6 months.

### Subscriber List Destination

The SC account has only one list: **`Vetxku` — "SC - All Subscribers"** (322 profiles,
`single_opt_in`). Given that this is SC's only list and the form feeds the account, new
sign-ups from `TNqr7f` would route to `Vetxku`.

### Opt-in Configuration

The `Vetxku` list uses **single opt-in** — subscribers are added immediately without email
confirmation. For BF:
- **Pro:** Lower friction → faster list growth in the pre-BF window
- **Con:** Lower quality (no verification of email address)
- **Recommendation:** Accept single opt-in for BF speed. Consider upgrading to double
  opt-in post-BF if deliverability becomes a concern.

### SC Existing Segments (NEW — Not Discovered in Step 8)

The segment listing endpoint now works with corrected field names. SC has **2 existing
segments** that were not discoverable in the Step 8 audit:

| ID | Name | Active | Created |
|----|------|--------|---------|
| `Rs8XaC` | SC - VIP Eligible | true | 2026-04-20 |
| `TiVTA2` | SC - Winback Eligible | true | 2026-04-19 |

These segments were likely created alongside the form and flows in April 2026. Their
existence means SC already has audience segmentation infrastructure — the VIP segment
could be relevant for BF early-access targeting.

### Missing Elements Before Publishing

| Element | Status | Blocker? |
|---------|--------|----------|
| Popup creative/layout | 3 draft versions exist — need review | **YES — must review content** |
| List routing to `Vetxku` | Likely configured (only list) — verify in UI | Verify |
| Email consent checkbox | Cannot inspect definition via API | **Verify in Klaviyo UI** |
| Mobile responsiveness | Cannot test via API — requires Klaviyo preview | **Verify in UI** |
| Desktop appearance | Cannot test via API — requires Klaviyo preview | **Verify in UI** |
| "$20 Off" coupon code MOVE20 | PROPOSED status — not confirmed in BigCommerce | **Blocker if form promises it** |
| Privacy Policy link | `https://sectorcare.com.au/privacy-policy/` (HTTP 200) | OK |
| Trigger rules (timing, page targeting) | Cannot inspect via API | Verify in UI |

### Coupon Compatibility

The form is named "SectorCare Signup - $20 Off", which implies it promises a $20 discount
coupon on sign-up. This aligns with SC's standard offer (MOVE20: $20 off $200+). However:

1. **MOVE20 is PROPOSED** — it must be created and activated in BigCommerce before the
   form can be published
2. If the form's coupon delivery mechanism (via Welcome flow or immediate display) is
   broken, subscribers sign up but never receive the promised discount
3. The Welcome Series flow (`RwnbpC`) is live with 3 emails — verify it includes the
   MOVE20 code delivery

### Recommended Black Friday Teaser Line

Without assuming unconfirmed discounts, the form could include a BF teaser such as:

> **"Sign up now for early access to our biggest sale of the year."**

This commits to nothing specific while creating urgency. The actual BF discount details
would be confirmed in the BF playbook. Alternative options:

- "Be the first to know when Black Friday deals go live."
- "Join our list for exclusive Black Friday early access."

### SC Form Action Items

1. **Review form content in Klaviyo UI** — inspect all 3 versions visually
2. **Verify list routing** — confirm sign-ups go to `Vetxku`
3. **Verify consent configuration** — email marketing consent must be collected
4. **Confirm MOVE20 coupon** — create in BigCommerce if the form promises it
5. **Test on mobile** — popup must be dismissible and not block the page
6. **Add BF teaser line** if desired (optional pre-publish edit)
7. **Publish the best version** — choose one of the 3 drafts

**Deadline: October 27.** The form has been in draft for 6 months. Publishing is a
Klaviyo UI task (not automatable via API in this project).

---

## Task 3 — SS and SC Suppression Implementation

### Metric Verification

#### SS — Placed Order `Vh5TRj`

| Field | Value |
|-------|-------|
| Metric name | Placed Order |
| Integration | **BigCommerce** (id: `eDPqAw`, key: `bigcommerce`) |
| Category | eCommerce |
| Duplicate risk | **None** — SS has no Zapier integration for purchase events |

**Confirmed:** `Vh5TRj` is the correct and only Placed Order metric for SS.

#### SC — Placed Order `THesCu`

| Field | Value |
|-------|-------|
| Metric name | Placed Order |
| Integration | **BigCommerce** (id: `eDPqAw`, key: `bigcommerce`) |
| Category | eCommerce |

#### SC — Placed Order `VitPAK` (Zapier — DO NOT USE)

| Field | Value |
|-------|-------|
| Metric name | Placed Order |
| Integration | **Zapier** (id: `01HP0DG1XRD6HSAEZZV6QTASQ2`, key: `01HP0DG1XRD6HSAEZZV6QTASQ2`) |
| Category | Workflow Automation |

**Both SC metrics share the same name "Placed Order" but come from different integrations.**
The BigCommerce integration (`eDPqAw`) is the same integration ID used by SS — confirming
they share one BigCommerce store. The Zapier integration is a separate, legacy data path.

### SC Duplicate Metric Risk Analysis

| Scenario | Risk | Mitigation |
|----------|------|------------|
| Suppression segment uses `VitPAK` (Zapier) instead of `THesCu` (BigCommerce) | Zapier may not fire for every purchase, or may fire with different timing → incomplete suppression | **Always use `THesCu`** |
| Suppression segment uses `THesCu` (BigCommerce) | BigCommerce fires reliably on actual purchase completion | **Correct approach** |
| Both metrics used in one segment (OR) | Could over-suppress if Zapier fires for non-purchase events | **Do not combine** |
| Zapier fires but BigCommerce doesn't | Extremely unlikely — BigCommerce is the native integration | Monitor post-BF |

**Decision: Use `THesCu` (BigCommerce) exclusively for SC suppression.** The Zapier metric
`VitPAK` must never be referenced in BF segment definitions.

### Existing Suppression Segments Check

| Brand | Existing suppression segment? | Result |
|-------|-------------------------------|--------|
| RDD | YES — `XYFRUs` (7-Day Purchaser Suppression, 223 profiles) | Already created (Step 3) |
| SS | **No** — only `Tdv6tq` (Engaged 240D) and `UuyeSE` (60D Active) exist | **Needs creation** |
| SC | **No** — only `Rs8XaC` (VIP Eligible) and `TiVTA2` (Winback Eligible) exist | **Needs creation** |

No equivalent suppression segments exist for SS or SC.

### SS 7-Day Purchaser Suppression — Definition

```json
{
  "data": {
    "type": "segment",
    "attributes": {
      "name": "SS | BF 7-Day Purchaser Suppression",
      "definition": {
        "condition_groups": [
          {
            "conditions": [
              {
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
              }
            ]
          }
        ]
      }
    }
  }
}
```

**Logic:** Profile has Placed Order (BigCommerce `Vh5TRj`) >= 1 in last 7 days.
Rolling window. Dynamic. Single condition group, single condition.

### SC 7-Day Purchaser Suppression — Definition

```json
{
  "data": {
    "type": "segment",
    "attributes": {
      "name": "SC | BF 7-Day Purchaser Suppression",
      "definition": {
        "condition_groups": [
          {
            "conditions": [
              {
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
              }
            ]
          }
        ]
      }
    }
  }
}
```

**Logic:** Profile has Placed Order (BigCommerce `THesCu`) >= 1 in last 7 days.
Uses BigCommerce metric ONLY — Zapier metric `VitPAK` is deliberately excluded.

### Suppression Readiness Summary

| Brand | Metric | Key has Segments:Write | Definition ready | Existing segment | Status |
|-------|--------|------------------------|------------------|------------------|--------|
| RDD | `RgRdRG` | YES (MCP) | N/A | **`XYFRUs` (live, 223)** | Done |
| SS | `Vh5TRj` | YES (new key) | YES | None | **Ready to create** |
| SC | `THesCu` | YES (new key) | YES | None | **Ready to create** |

---

## Task 4 — Next Actions and Blockers

### Critical Path — October 24 (Warm-up Campaign)

| # | Action | Owner | Blocker? | Dependency |
|---|--------|-------|----------|------------|
| 1 | **Install new SS/SC API keys** in `.env` files | User (manual) | **YES** — platform uses old keys | None |
| 2 | Verify connectivity post-install | Automated | — | #1 |
| 3 | Create SS suppression segment | Claude (on approval) | — | #1 |
| 4 | Create SC suppression segment | Claude (on approval) | — | #1 |
| 5 | Prepare warm-up campaign content | Content team | YES | — |
| 6 | Design warm-up email template | Design/Regine | YES | — |

### Critical Path — October 27 (Pop-up Form Deadline)

| # | Action | Owner | Blocker? | Dependency |
|---|--------|-------|----------|------------|
| 1 | **Review SC form `TNqr7f` in Klaviyo UI** | Bruce/User | **YES** | None |
| 2 | **Confirm MOVE20 coupon in BigCommerce** | Bruce/User | **YES** | None |
| 3 | Verify form routes to `Vetxku` list | User (UI check) | — | #1 |
| 4 | Verify consent collection | User (UI check) | — | #1 |
| 5 | Test mobile popup | User (UI check) | — | #1 |
| 6 | Add BF teaser line (optional) | User (UI edit) | — | #1 |
| 7 | **Publish form** | User (UI) | — | #1–#6 |
| 8 | Review SS BF form `VFTZyT` for reactivation | User (UI) | — | None |

### Blockers Summary

| Blocker | Severity | Owner | Deadline |
|---------|----------|-------|----------|
| **SS/SC .env keys not updated** | Critical | User | Immediate |
| **SC form `TNqr7f` still in draft** | Critical | User/Bruce | Oct 27 |
| **SC MOVE20 coupon unconfirmed in BigCommerce** | High | Bruce | Before form publish |
| **SC subscriber list = 322 profiles** | High | Marketing | Ongoing growth needed |
| **SC sender `fromEmail` not confirmed** | Medium | Bruce | Before first SC campaign |
| **Bruce's SKU list not yet received** | High | Bruce | Oct 20 |
| **BF hero artwork not yet received** | High | Design/Regine | Before HTML build |
| **SC `Rs8XaC` (VIP Eligible) and `TiVTA2` (Winback Eligible) not yet inspected** | Low | Next step | Before BF audience planning |

### New Discovery: SC Segments

Step 8 reported 0 SC segments. The corrected API query reveals **2 existing segments**:
- `Rs8XaC` — "SC - VIP Eligible" (active, created 2026-04-20)
- `TiVTA2` — "SC - Winback Eligible" (active, created 2026-04-19)

These were created alongside the SC flows and form in April 2026. Their definitions should
be inspected in the next step to determine if the VIP segment is usable for BF early-access
targeting — which would be valuable given SC's small (322) subscriber base.

### Recommended Next Authorized Live Change

**Step 10 — Create SS and SC Suppression Segments**

Once the user confirms:
1. New API keys are installed in `.env` files
2. Approval to create segments is granted

Execute:
```
POST /api/segments/ (SS account) → SS | BF 7-Day Purchaser Suppression
POST /api/segments/ (SC account) → SC | BF 7-Day Purchaser Suppression
```

Both definitions are prepared above and verified against the correct BigCommerce metrics.
The new keys have `Segments:Write` scope. This is the minimum viable live change to
unblock BF audience configuration.

---

## What Was NOT Changed

- No API credentials modified (old keys still in `.env` files)
- No segments created
- No forms published or modified
- No flows modified
- No campaigns created or scheduled
- No Lark calendars modified
- No BigCommerce changes
- No credentials exposed

---

_Phase 2B Step 9 completed 2026-10-15. Key replacement is SAFE (direct swap, no BF-specific
variable needed). SC form `TNqr7f` has been in draft for 6 months — 3 popup versions, all
untouched. Two previously undiscovered SC segments found (`Rs8XaC` VIP Eligible, `TiVTA2`
Winback Eligible). SS/SC suppression definitions prepared with verified BigCommerce metrics.
SC Zapier duplicate metrics documented and excluded. Three critical blockers: .env key
install, SC form publish, MOVE20 coupon confirmation. Awaiting approval._
