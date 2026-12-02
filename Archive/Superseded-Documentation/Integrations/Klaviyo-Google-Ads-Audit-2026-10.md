# Klaviyo × Google Ads Integration Audit

**Date:** 2026-10-14
**Author:** Victavios (procurement@fastretailgroup.com.au)
**Deadline:** 2026-10-31
**Task origin:** Bruce — "Update Klaviyo integration with Google Ads"
**Status:** Phase 1 — Read-only audit complete

---

## 1. Executive Summary

The Google Ads integration is **NOT INSTALLED** on the RDD Klaviyo account (API-verified). SS and SC could not be checked via API (the current Klaviyo MCP session is RDD-only) and are marked NOT VERIFIED. No audience sync mappings, no Google Ads customer lists, and no ad-related segments exist in the RDD account.

This is a **new setup** task, not an update to an existing integration. The work is straightforward — Klaviyo's native Google Ads integration is a first-party app that syncs segments as Customer Match audiences — but it requires Google Ads account access (Lorelie's domain) and Google OAuth authorisation for each brand.

**Key finding:** Bruce's task says "update" but the reality is "install and configure from scratch" for at least RDD. SS and SC need manual verification before we know their status.

---

## 2. RDD Integration Status (Klaviyo XAUdQX)

| Item | Status | Evidence |
|------|--------|----------|
| Google Ads app installed? | **NO** | `get_applications` with `include=application-install` returned empty `included[]` for Google Ads app `01H3Z8TN2Z62YP05CYNFHNPWK8` |
| Any advertising apps installed? | **NO** | Full advertising-category app listing returned empty `included[]` |
| Google Ads customer ID connected? | **N/A** | No integration installed |
| Audience sync mappings? | **N/A** | No integration installed |
| Ad-related segments? | **NO** | Only 2 segments exist: "RDD \| All Purchasers \| All time" (BF prep, 2026-10-13) and "60D Active Customers" (2026-07-28) |
| Ad-related lists? | **NO** | 10 lists exist — all operational (Email List, Active Users, A/B Test, review ratings G\|1-5/5, purchase interval). None are Google Ads audiences |
| Errors or expired auth? | **N/A** | Nothing to error — not installed |

**Classification: NOT CONFIGURED**

### RDD — Required Changes

1. Install Klaviyo's native Google Ads integration via `https://www.klaviyo.com/integration/googleaudiences`
2. Authenticate with the RDD Google Ads account (requires Lorelie or an admin with access to the correct Google Ads customer ID)
3. Create or identify segments to sync (e.g. "RDD | All Purchasers | All time" for Customer Match, suppression segments for 7-day purchasers)
4. Configure one-to-one segment → Google Ads audience mappings
5. Verify Customer Match eligibility (list size thresholds, data quality)

---

## 3. SS Integration Status (Klaviyo T7SuPP)

| Item | Status | Evidence |
|------|--------|----------|
| Google Ads app installed? | **NOT VERIFIED** | MCP session is RDD-only; cannot query SS account via API |
| Google Ads customer ID? | **NOT VERIFIED** | — |
| Audience sync? | **NOT VERIFIED** | — |

**Classification: NOT VERIFIED**

### SS — Manual Verification Steps

1. Log in to Klaviyo at `https://www.klaviyo.com` with SS account credentials
2. Navigate to **Settings → Integrations** (or directly: `https://www.klaviyo.com/integrations`)
3. Search for "Google Ads" in the installed integrations list
4. If installed: note the connected Google Ads customer ID, check sync status, check for errors
5. If not installed: confirm classification as NOT CONFIGURED

---

## 4. SC Integration Status (Klaviyo W2Ua5v)

| Item | Status | Evidence |
|------|--------|----------|
| Google Ads app installed? | **NOT VERIFIED** | MCP session is RDD-only; cannot query SC account via API |
| Google Ads customer ID? | **NOT VERIFIED** | — |
| Audience sync? | **NOT VERIFIED** | — |

**Classification: NOT VERIFIED**

### SC — Manual Verification Steps

Same as SS (§3) but using SC account credentials.

---

## 5. Google Ads Account Mappings

Per Bruce's BF 2026 Playbook (line 170), Lorelie manages **four** Google Ads accounts:

| Brand | Google Ads Owner | Google Ads Customer ID | Correct Klaviyo Account |
|-------|-----------------|----------------------|------------------------|
| RDD | Lorelie | **UNKNOWN — needs Lorelie** | XAUdQX |
| Safety Sector | Lorelie | **UNKNOWN — needs Lorelie** | T7SuPP |
| SectorCare | Lorelie | **UNKNOWN — needs Lorelie** | W2Ua5v |
| Stack | Lorelie | **UNKNOWN — needs Lorelie** | N/A (no Klaviyo emails) |

**CRITICAL:** Each Klaviyo brand must connect ONLY to its own Google Ads account. Brand isolation (CLAUDE.md §6) applies to Google Ads exactly as it does to Klaviyo API keys. Never connect RDD's Klaviyo to SS's Google Ads account or vice versa.

Google Ads customer IDs are not available via Klaviyo API or project files. Lorelie must provide them.

---

## 6. Audience Synchronization Status

**Current state: No syncs exist for any brand (RDD confirmed; SS/SC unverified).**

### What Klaviyo's Google Ads Integration Supports

Based on the Klaviyo marketplace listing and official documentation:

- **Segment sync:** Klaviyo segments sync as Google Ads Customer Match audiences
- **One-to-one mapping:** Each Klaviyo segment maps to exactly one Google Ads audience
- **Supported data:** Email addresses (primary), phone numbers, names — hashed before transmission
- **Sync frequency:** Automatic, ongoing (Klaviyo pushes updates as segment membership changes)
- **Direction:** One-way: Klaviyo → Google Ads only

### Recommended Audiences to Sync (per BF Playbook)

| Audience Purpose | Klaviyo Source | Google Ads Use | Brand |
|-----------------|---------------|----------------|-------|
| Past customers (retargeting) | "RDD \| All Purchasers \| All time" (SrNMNT) | Customer Match list for remarketing | RDD |
| 7-day purchasers (suppression) | New segment needed | Exclusion audience | All 3 |
| Active subscribers | Existing engagement lists | Lookalike seed / remarketing | All 3 |

**Note:** The BF playbook (line 209) mentions "uploaded Klaviyo lists" for Meta retargeting audiences. A native Klaviyo → Google Ads sync eliminates the need for manual CSV exports — this is a significant operational improvement over manual uploads.

---

## 7. Customer Match Readiness

| Requirement | RDD Status | SS/SC Status |
|-------------|-----------|--------------|
| Google Ads account in good standing | Needs Lorelie confirmation | Needs Lorelie confirmation |
| Customer Match policy compliance | Assumed (ecommerce, first-party data) | Same |
| Minimum audience size (1,000 matched) | Likely met (active email list) | Needs verification |
| Email data quality (valid, hashed) | Klaviyo handles hashing automatically | Same |
| Google Ads conversion tracking | Needs Lorelie confirmation | Needs Lorelie confirmation |

---

## 8. Consent and Privacy Considerations

| Concern | Status |
|---------|--------|
| Customer consent for ad targeting | Subscribers opted in to marketing; Google Customer Match requires consent for data use in ads — verify privacy policy covers this |
| Australian Privacy Act compliance | Email addresses are personal information under the APPs; sharing with Google for ad targeting requires either consent or a permitted purpose |
| Privacy policy coverage | RDD: `retaildisplaydirect.com.au/privacy-policy/` — **REVIEW NEEDED** to confirm it covers sharing data with advertising platforms |
| | SS: `safetysector.com.au/privacy-policy/` — **REVIEW NEEDED** |
| | SC: `sectorcare.com.au/privacy-policy/` — **REVIEW NEEDED** |
| Data residency | Klaviyo and Google both process data outside Australia; standard for both platforms |
| Unsubscribe handling | Profiles suppressed in Klaviyo automatically leave synced segments → automatically removed from Google Ads audiences |

**Action required:** Bruce or legal should confirm that each brand's privacy policy permits sharing subscriber email addresses with Google for Customer Match advertising before enabling any sync.

---

## 9. Confirmed Issues

| # | Issue | Severity | Brand |
|---|-------|----------|-------|
| 1 | Google Ads integration not installed | **Blocker** | RDD (confirmed) |
| 2 | Google Ads customer IDs unknown | **Blocker** | All 3 |
| 3 | SS/SC integration status unverified | **Medium** | SS, SC |
| 4 | No audience sync segments designed | **Medium** | All 3 |
| 5 | Privacy policy ad-targeting coverage unconfirmed | **Medium** | All 3 |
| 6 | MCP access limited to RDD only | **Low** | SS, SC |

---

## 10. Blockers and Required Permissions

| Blocker | Who Can Resolve | Priority |
|---------|----------------|----------|
| Google Ads customer IDs for each brand | **Lorelie** | P1 — blocks everything |
| Google Ads OAuth consent during Klaviyo install | **Lorelie** (or whoever has Google Ads admin access) | P1 — blocks installation |
| SS/SC Klaviyo manual verification | **Victavios** (needs SS/SC Klaviyo login) | P1 — determines scope |
| Privacy policy review for ad data sharing | **Bruce / Legal** | P2 — blocks go-live |
| BF audience segment design (suppression, retargeting) | **Victavios + Bruce** | P2 — can design before install |

---

## 11. Recommended Implementation Plan

### Phase A: Unblock (Week of 14 Oct) — Victavios + Lorelie

1. **Victavios:** Manually check SS and SC Klaviyo accounts for existing Google Ads integration (see §3–4 verification steps)
2. **Lorelie:** Provide the Google Ads customer ID for each brand (RDD, SS, SC, Stack)
3. **Lorelie:** Confirm Google Ads account admin access is available for OAuth during Klaviyo setup
4. **Bruce:** Confirm privacy policy covers ad-platform data sharing (or flag for legal review)

### Phase B: Install (Week of 21 Oct) — Victavios + Lorelie

5. For each confirmed brand:
   - Navigate to `https://www.klaviyo.com/integration/googleaudiences` while logged into that brand's Klaviyo account
   - Click Install → authenticate with the correct brand's Google Ads account (Lorelie present for OAuth)
   - Verify connection is healthy
6. Document the connected Google Ads customer ID for each brand

### Phase C: Configure Audiences (Week of 21–28 Oct) — Victavios

7. Create or identify segments for sync:
   - All purchasers (retargeting seed)
   - 7-day purchasers (BF suppression — aligns with BF playbook)
   - Engaged subscribers (lookalike seed)
8. Map each segment to a Google Ads audience (one-to-one)
9. Enable sync and verify initial audience population in Google Ads

### Phase D: Verify (Week of 28 Oct) — Victavios + Lorelie

10. Confirm audiences appear in Google Ads (Lorelie's side)
11. Confirm Customer Match rates are acceptable (>50% match rate expected for quality email lists)
12. Confirm suppression audiences work (7-day purchasers excluded)
13. Document final state in this report

---

## 12. Questions Requiring Bruce or Lorelie

### For Bruce

1. Does "update Klaviyo integration with Google Ads" mean install the native Klaviyo → Google Ads audience sync for all three brands, or is there a more specific requirement?
2. Should Stack be included? (Stack has a Google Ads account per the BF playbook but no Klaviyo emails.)
3. Is this task BF-specific (audience prep for Nov campaigns) or a permanent operational integration?
4. Has legal confirmed privacy policy coverage for sharing subscriber data with Google for Customer Match?

### For Lorelie

5. What are the Google Ads customer IDs for RDD, SS, SC (and Stack if in scope)?
6. Who has admin-level access to each Google Ads account? (Required for OAuth during Klaviyo integration setup.)
7. Is there any existing audience data in Google Ads that was previously uploaded manually from Klaviyo? (To avoid duplication.)
8. Are there specific audiences Lorelie wants synced from Klaviyo for her BF campaigns?

---

## 13. Testing and Verification Checklist

### Post-Installation

- [ ] Google Ads integration shows "Connected" in Klaviyo Settings → Integrations (per brand)
- [ ] Correct Google Ads customer ID displayed in the integration settings
- [ ] No error banners or expired-auth warnings
- [ ] At least one segment mapped and syncing

### Post-Sync

- [ ] Synced audience appears in Google Ads → Audience Manager (Lorelie verifies)
- [ ] Audience size is within expected range (compare Klaviyo segment size vs Google matched count)
- [ ] Customer Match rate ≥ 50% (healthy threshold for email-based matching)
- [ ] Suppression audience (7-day purchasers) is correctly excluding recent buyers
- [ ] No cross-brand contamination (RDD audience only in RDD Google Ads, etc.)

### Ongoing Health

- [ ] Weekly check: integration status remains "Connected"
- [ ] Segment membership changes propagate to Google Ads within 24–48 hours
- [ ] No "audience too small" warnings in Google Ads (minimum ~1,000 matched profiles)

---

## 14. October 31 Deadline Plan

| Date | Action | Owner | Depends On |
|------|--------|-------|------------|
| **14 Oct** | Audit complete (this document) | Victavios | — |
| **15–16 Oct** | Manual SS/SC Klaviyo checks; send questions to Bruce + Lorelie | Victavios | — |
| **17 Oct** | Lorelie provides Google Ads customer IDs | Lorelie | Questions received |
| **18 Oct** | Bruce confirms scope (all 3 brands? BF-specific?) and privacy clearance | Bruce | Questions received |
| **21–22 Oct** | Install Google Ads integration in each confirmed Klaviyo account | Victavios + Lorelie | Customer IDs + OAuth access |
| **23–24 Oct** | Create BF audience segments; configure sync mappings | Victavios | Installation complete |
| **27–28 Oct** | Verify audiences in Google Ads; confirm match rates | Victavios + Lorelie | Sync active |
| **29–30 Oct** | Final documentation; close blockers | Victavios | Verification complete |
| **31 Oct** | Deadline — integration live and verified | All | — |

**Risk:** The critical path runs through Lorelie (Google Ads customer IDs + OAuth access). If Lorelie is unavailable before 21 Oct, the timeline compresses significantly. Escalate to Bruce early if needed.

---

## Appendix A: Klaviyo Google Ads App Details

| Field | Value |
|-------|-------|
| App ID | `01H3Z8TN2Z62YP05CYNFHNPWK8` |
| Developer | Klaviyo (native/first-party) |
| Category | Advertising |
| Install URL | `https://www.klaviyo.com/integration/googleaudiences` |
| Preferences URL | `https://www.klaviyo.com/integration/googleaudiences` |
| Help article | `https://help.klaviyo.com/hc/en-us/articles/6353315757211` |
| Academy course | `https://academy.klaviyo.com/en-us/courses/grow-your-business-with-klaviyos-google-ads-integration` |
| Segment targeting guide | `https://academy.klaviyo.com/en-us/courses/identify-segments-to-target-with-paid-advertising/1570036` |

## Appendix B: RDD Klaviyo Account Summary

| Field | Value |
|-------|-------|
| Account ID | XAUdQX |
| Organization | Retail Display Direct |
| Industry | Ecommerce, Office Supplies |
| Timezone | Australia/Sydney |
| Currency | AUD |
| Default sender | hello@retaildisplaydirect.com.au |
| Segments (total) | 2 |
| Lists (total) | 10+ |
| Advertising integrations installed | 0 |

## Appendix C: Audit Methodology

- **Klaviyo MCP (RDD):** `get_account_details`, `get_applications` (Google filter + advertising category + application-install include), `get_application` (Google Ads detail), `get_segments`, `get_lists` — all read-only
- **Repository search:** Grep for "google ads/adwords/gads" across all project files — only BF playbook references found
- **Brand configs:** `config/brands/{RDD,SS,SC}.config.json` reviewed — no Google Ads fields present
- **BF Playbook:** Lorelie's Google Ads section (lines 168–189) reviewed for coordination context
- **Limitations:** MCP is RDD-only; SS (T7SuPP) and SC (W2Ua5v) could not be API-queried; Google Ads account access unavailable

---

_Audit performed 2026-10-14. Read-only — no integrations were installed, modified, or connected._
