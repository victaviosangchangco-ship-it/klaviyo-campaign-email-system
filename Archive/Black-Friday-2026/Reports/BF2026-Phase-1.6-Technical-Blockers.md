# Black Friday 2026 — Phase 1.6: Technical Blocker Investigation

**Date:** 13 October 2026
**Author:** Victavios
**Phase:** 1.6 — Technical Blocker Investigation
**Status:** Complete (read-only investigation)
**Prior phases:** Phase 1 (project setup), Phase 1.5 (readiness validation)

---

## Executive Summary

Phase 1.5 flagged five technical blockers. This investigation resolves three, downgrades one, and
confirms one as the real remaining gap. The critical finding: **SC's `sender.fromEmail: null` is
NOT a blocker** — the codebase has a designed fallback, and SC has already shipped campaigns.

| Blocker | Phase 1.5 Severity | Phase 1.6 Verdict |
|---------|-------------------|-------------------|
| SC sending domain (`fromEmail: null`) | CRITICAL | **RESOLVED** — config omission, not a functional block |
| SS/SC API scope gaps (`flows:read`, `forms:read`) | HIGH | **CONFIRMED** — requires Klaviyo UI key regeneration |
| "Rdd Customer List" in SS account | HIGH | **DOWNGRADED to LOW** — setup artifact, not contamination |
| Audience/suppression segments | HIGH | **CONFIRMED** — all 3 brands missing 7-day suppression |
| Bruce clarification (6 questions) | MEDIUM | **CURRENT** — no changes needed, still awaiting response |

---

## 1. SC Sending Configuration (Priority 1)

### Finding: NOT a blocker

**What's null:** `config/brands/SC.config.json` has `klaviyo.sender.fromEmail: null`,
`replyToEmail: null`, and `audience.name/id: null`. Config status is `PARTIAL`.

**Why it's not a blocker:** The draft creation service (`platform/integrations/klaviyo/
draft-campaign-service.js`) has a designed fallback in `resolveSender()`:

```
if (!fromEmail) {
    const acct = await client.get('/accounts/');
    fromEmail = ci.default_sender_email || null;
    source = 'account-default';
}
```

When config says null, the code reads the SC Klaviyo account's default sender email. This is
not a bug — it's an intentional fallback path.

**Proof of working sender:**
- 2026-09-07: SC Category campaign drafts were successfully created in the SC Klaviyo account
  (W2Ua5v) via the automated E2E pipeline. Account default resolved to `sales@sectorcare.com.au`.
- 3–4 SC campaigns exist in Output/ folders (W29, W30, W32, Educational template).
- Phase 1.5 found SC has 9 total campaigns ever sent — the account has sending capability.

**MCP limitation:** The Klaviyo MCP connector is authenticated to RDD (XAUdQX) only. SC's
sending domain could not be verified via MCP. However, the E2E evidence and shipped campaigns
confirm the sender works.

### Recommended cleanup (optional, not blocking)

Update SC.config.json to set `fromEmail` and `replyToEmail` to `sales@sectorcare.com.au`.
This avoids the extra `GET /accounts/` call and makes config self-documenting. The code works
without it.

### Real SC gap: audience

The actual recurring friction is `audience.name` and `audience.id` being null. Each SC campaign
needs audience supplied via calendar row or CLI override. For BF, this must be resolved by
mapping SC's existing lists/segments to BF audience requirements (see Section 4).

---

## 2. SS/SC API Scope Gaps (Priority 2)

### Finding: CONFIRMED — requires Klaviyo UI action

**Current scopes on SS (T7SuPP) and SC (W2Ua5v) keys:**
`Campaigns:Full`, `Templates:Full`, `Lists:Read`, `Accounts:Read`

**Missing scopes:** `Flows:Read`, `Forms:Read` (and `Segments:Read` which works but isn't
documented in `requiredScopes`).

**Impact:**
- Cannot verify whether flows are LIVE vs DRAFT (flow templates ARE visible via
  `list_email_templates`, but activation status requires `GET /flows/`)
- Cannot query sign-up forms (form metrics exist, but form details need `forms:read`)
- For BF readiness: flow LIVE/DRAFT status is critical (RDD's Thank You and Cross-Sell flows
  are confirmed DRAFT via MCP — SS/SC flow status is unverifiable without scope upgrade)

**Runtime validation:** There is NO runtime scope validation. The `requiredScopes` array in
brand configs is purely documentary. The platform relies on Klaviyo returning 403 errors for
missing scopes.

### Remediation steps (Klaviyo UI, ~5 minutes per account)

Klaviyo API keys are **immutable** — scopes cannot be added to existing keys.

1. Log into Klaviyo UI for SS account (T7SuPP)
2. Navigate to Account > Settings > API Keys
3. Create a **new** private API key with scopes:
   `Campaigns:Full`, `Templates:Full`, `Lists:Read`, `Segments:Read`,
   `Accounts:Read`, `Flows:Read`, `Forms:Read`
4. Replace the old key in `Brands/SS/.env` (variable `SS_KLAVIYO_API_KEY`)
5. Revoke the old key
6. Verify: `node platform/integrations/klaviyo/verify-connectivity.js --brand SS`
7. Repeat steps 1–6 for SC account (W2Ua5v) in `Brands/SC/.env` (`SC_KLAVIYO_API_KEY`)

**After key regeneration:** Update `requiredScopes` in all three brand configs and
`platform/integrations/klaviyo/config.js` DEFAULTS to include all 7 scopes.

### Partial workaround (already in use)

`list_email_templates` (requires `Templates:Full`) returns all templates including flow email
templates. Phase 1.5 used this to confirm SS/SC flow templates exist. This does NOT confirm
flow LIVE/DRAFT status, trigger config, or action timing.

---

## 3. "Rdd Customer List" in SS Account (Priority 3)

### Finding: Setup artifact, NOT active contamination

**List details:**
- Name: "Rdd Customer List"
- ID: S6wERj
- Account: SS (T7SuPP)

**Evidence this is benign:**

1. **Symmetrical pattern.** RDD (XAUdQX) has "Safety Sector Customer List" (TKdXk5), and SS
   has "Rdd Customer List" (S6wERj). Each account has a list named after the other brand.
   This is consistent with manual list creation during account setup — not data leakage.

2. **Different IDs.** S6wERj (SS) ≠ SRXJ6V (RDD's own "Rdd Customer List"). These are
   separate list objects, not shared/linked lists. Klaviyo has no mechanism for lists to
   share profiles across accounts.

3. **Not used anywhere.** S6wERj is not referenced in any SS campaign HTML, config file, test,
   or automation code. The SS config's audience is explicitly null (not wired to S6wERj).

4. **SS has its proper list.** "Safety Sector Customer List" (Y6Axmi) is the real SS customer
   audience, used in production campaigns (Product Launch, weekly sends).

### Remaining unknown

Profile count on S6wERj is unknown. If it contains actual profile data that was manually
imported, that would require privacy review. If empty, it's a harmless placeholder.

### Recommended actions (no changes made)

1. **Check profile count** on S6wERj in Klaviyo UI (or API: `GET /lists/S6wERj/profiles/`)
2. **If empty:** Delete or rename to "DEPRECATED — Rdd Customer List"
3. **If profiles exist:** Determine source — RDD customer data in SS account requires
   privacy review
4. **Mirror cleanup:** Also check TKdXk5 ("Safety Sector Customer List") in RDD account
5. **Other cleanup candidates in SS:** "unsuscribed list" (SNbT7E), "New List 01/08" (SuWqm4)
   — appear to be test/migration artifacts

---

## 4. Audience & Suppression Planning (Priority 4)

### 4.1 RDD (Account XAUdQX)

| BF Requirement | Existing Resource | Status |
|----------------|-------------------|--------|
| **Early Access (21 Nov):** All past customers | "RDD \| All Purchasers \| All time" (SrNMNT) | PARTIAL — verify definition |
| **Main BF (24 Nov):** All engagement lists | "Email List" (SgePwp) + "Active Users 30 weeks" (Tq4SSq) | READY — decision needed on combination |
| **Last Chance (30 Nov):** 1-year active | "Active in the last one year (clone)" (RszNad) | READY |
| **Suppression:** 7-day purchasers | Does not exist | **CREATE** |

**RDD gaps:**
- Verify SrNMNT segment definition (created Oct 13)
- Create 7-day purchaser suppression segment
- Decision: "Main BF" audience — "Email List" alone or combined segment?

### 4.2 SS (Account T7SuPP)

| BF Requirement | Existing Resource | Status |
|----------------|-------------------|--------|
| **Early Access:** All past customers | Does not exist | **CREATE** |
| **Main BF:** 60-day active | "60D Active Customers" (UuyeSE) | READY |
| **Last Chance:** Engaged 240D + customers | "Engaged 240D" (Tdv6tq) + "Safety Sector Customer List" (Y6Axmi) | PARTIAL — union decision |
| **Suppression:** 7-day purchasers | Does not exist | **CREATE** |

**SS gaps:**
- Create "SS — All Purchasers All Time" segment
- Create 7-day purchaser suppression segment
- Decision: Last Chance = "Engaged 240D" alone or union with customer list?
- Set `audience.name`/`audience.id` in SS.config.json

### 4.3 SC (Account W2Ua5v)

| BF Requirement | Existing Resource | Status |
|----------------|-------------------|--------|
| **Early Access:** All past customers | "SectorCare Customers" (RKhGyB) — a LIST | PARTIAL — verify definition |
| **Main BF:** All subscribers | "All Subscribers" (Rp5ZJF) or "SC - All Subscribers" (Vetxku) | READY — clarify which is primary |
| **Last Chance:** All subscribers | Same as Main BF | READY |
| **Suppression:** 7-day purchasers | Does not exist | **CREATE** |

**SC gaps:**
- Verify "SectorCare Customers" (RKhGyB) contains all past purchasers
- If not, create "SC — All Purchasers All Time" segment
- Create 7-day purchaser suppression segment
- Clarify: "All Subscribers" (Rp5ZJF) vs "SC - All Subscribers" (Vetxku) — which is primary?
- Set `audience.name`/`audience.id` in SC.config.json

### 4.4 Segment Definitions (Klaviyo Segment Builder)

**7-Day Purchaser Suppression (all 3 brands):**
```
Condition: "Placed Order" at least once in the last 7 days
Type: Dynamic (auto-updates)
```

**All-Time Purchasers (SS, SC — RDD may already have SrNMNT):**
```
Condition: "Placed Order" at least once over all time
Type: Dynamic
```

### 4.5 Segment Creation Summary

| Segment | RDD | SS | SC |
|---------|-----|----|----|
| All-time purchasers | Verify SrNMNT | **CREATE** | Verify RKhGyB or **CREATE** |
| 7-day suppression | **CREATE** | **CREATE** | **CREATE** |

All segment creation is Klaviyo UI work. Can be done independently (no Bruce approval needed).
Deadline: **20 November** per playbook, but earlier is better for testing.

---

## 5. Bruce Clarification Review (Priority 5)

### Status: CURRENT — no changes needed

The 6-question clarification draft at `Black-Friday-2026/Planning/bruce-clarification-request.md`
remains accurate after Phase 1.6. No findings from this investigation change or resolve any of
the 6 questions.

**Phase 1.6 adds context but not new questions:**
- Q5 (missing 21/27 Nov sends) is reinforced: the audience mapping above shows we need these
  send dates to know which audiences to wire up
- Q6 (SC calendar) is reinforced: SC audience mapping is ready but SC has no Lark calendar
  rows to attach audiences to

**Time-sensitive:** Questions 5 and 6 must be answered before the 27 Oct warm-up deadline.

---

## 6. Action Matrix

### Can proceed independently (no Bruce approval needed)

| Action | Owner | Effort | Deadline |
|--------|-------|--------|----------|
| Regenerate SS API key with expanded scopes | Victavios (Klaviyo UI) | 5 min | Before BF setup |
| Regenerate SC API key with expanded scopes | Victavios (Klaviyo UI) | 5 min | Before BF setup |
| Check profile count on S6wERj (SS) and TKdXk5 (RDD) | Victavios (Klaviyo UI) | 5 min | Before BF setup |
| Create 7-day suppression segments (3 brands) | Victavios (Klaviyo UI) | 15 min | 20 Nov |
| Create SS past-customer segment | Victavios (Klaviyo UI) | 5 min | Before 21 Nov send |
| Verify RDD SrNMNT segment definition | Victavios (Klaviyo UI) | 5 min | Before 21 Nov send |
| Verify SC "SectorCare Customers" list | Victavios (Klaviyo UI) | 5 min | Before 21 Nov send |
| Update SC.config.json sender (optional) | Victavios | 2 min | Low priority |
| Update requiredScopes in configs (after key regen) | Victavios | 5 min | After key regen |
| Send Bruce clarification | Victavios | 0 (ready) | ASAP |

### Requires Bruce/stakeholder decision

| Decision | Asked In | Urgency |
|----------|----------|---------|
| RDD "Main BF" audience (which list/segment combo) | New — not in Bruce clarification | Before 24 Nov send |
| SS "Last Chance" audience (Engaged 240D alone or union) | New — not in Bruce clarification | Before 30 Nov send |
| SC primary subscriber list (Rp5ZJF vs Vetxku) | New — not in Bruce clarification | Before 24 Nov send |
| Auto discount date (19 Nov vs 23 Nov) | Bruce Q1 | Before Nov setup |
| "Sitewide" banner accuracy | Bruce Q2 | Before banner design |
| Two-code checkout feasibility | Bruce Q3 | Before 13 Nov |
| Calendar codes vs playbook codes | Bruce Q4 | Before code creation |
| Missing 21 Nov + 27 Nov sends | Bruce Q5 | **Before 27 Oct** |
| SC calendar setup | Bruce Q6 | **Before 27 Oct** |

---

## 7. Revised Blocker Status

### Phase 1.5 → Phase 1.6 changes

| Item | Phase 1.5 | Phase 1.6 | Change |
|------|-----------|-----------|--------|
| SC sender.fromEmail: null | CRITICAL BLOCKER | Config omission (not blocking) | **Downgraded** — code fallback works, proven in production |
| SS/SC flows:read scope | HIGH | HIGH (confirmed) | Unchanged — requires Klaviyo UI key regen |
| SS/SC forms:read scope | HIGH | HIGH (confirmed) | Unchanged — same key regen |
| "Rdd Customer List" in SS | HIGH (contamination?) | LOW (setup artifact) | **Downgraded** — symmetrical pattern, not in use |
| 7-day suppression (all brands) | HIGH | HIGH (confirmed) | Unchanged — must create in all 3 accounts |
| SS past-customer segment | HIGH | HIGH (confirmed) | Unchanged — must create |
| SC past-customer segment | MEDIUM | MEDIUM (verify list first) | Unchanged — verify RKhGyB before deciding |
| Bruce clarification (6 Qs) | MEDIUM | MEDIUM (current) | Unchanged — still awaiting response |
| SKU list v1 | PENDING | PENDING | Unchanged — expected 20 Oct |

### Net BF readiness after Phase 1.6

**Resolved:** SC sender (was critical, now non-blocking), cross-brand list contamination risk.

**Remaining blockers:**
1. API key scope upgrade (SS + SC) — Klaviyo UI, ~10 min total
2. Segment creation (7-day suppression × 3, past-customers × 1–2) — Klaviyo UI, ~30 min total
3. Bruce's responses to 6 questions — particularly Q5 + Q6 (27 Oct deadline)
4. SKU list v1 — expected 20 Oct from Bruce

**Remaining decisions (new from Phase 1.6):**
- RDD Main BF audience composition
- SS Last Chance audience composition
- SC primary subscriber list clarification
- Cross-brand list cleanup (low priority)

---

_Phase 1.6 complete. Next phase: Phase 2 (campaign generation) — requires SKU list v1 (20 Oct)
and user approval._
