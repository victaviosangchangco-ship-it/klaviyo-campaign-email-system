# BF2026 — Sign-up Forms Technical Readiness

**Date:** 16 October 2026
**Author:** Victavios (via Claude Code)
**Predecessor:** `Black-Friday-2026/Reports/BF2026-Signup-Forms-Design-Review.md`
**Status:** Technical readiness documented — manual actions required from Victavios

---

## 1. Completed Actions (This Session)

| # | Action | Result |
|---|--------|--------|
| 1 | Tested SS .env key against `/api/forms/` | **403** — confirms .env still has old key |
| 2 | Tested SS .env key against `/api/flows/` | **403** — confirms .env still has old key |
| 3 | Tested SC .env key against `/api/forms/` | **403** — confirms .env still has old key |
| 4 | Tested SC .env key against `/api/flows/` | **403** — confirms .env still has old key |
| 5 | Verified SS/SC .env keys have partial scopes | `lists:read`, `segments:read`, `campaigns:read`, `templates:read`, `metrics:read` — all 200 OK |
| 6 | Reconciled with Oct 15 Step 8 report | **ROOT CAUSE FOUND:** replacement keys ("SS Blackfriday Automation", "SC Blackfriday Automation") were created and verified on Oct 15 but never installed in .env — auto mode blocked the write |
| 7 | Confirmed no replacement keys in local files | Correct — new keys exist only in Klaviyo UI dashboards |
| 8 | Checked Stack brand configuration | No `.env`, no `config/brands/Stack.config.json`, no Klaviyo integration |
| 9 | Checked Stack brand facts | `03-Brands MD Files/Stack.md` — empty (heading only) |
| 10 | Reviewed Bruce's latest decisions | Discounts under review, codes are proposed not final |

---

## 2. SS/SC API Key Status — ROOT CAUSE IDENTIFIED

### The Problem

Today's tests against the `.env` credentials returned 403 on `forms:read`, `flows:read`,
and `catalogs:read`. This is because **the .env files still contain the OLD keys** — the
replacement keys created on October 15 were never installed.

### What Happened on October 15 (Step 8)

Per `Black-Friday-2026/Reports/BF2026-Phase-2B-Step-8-Results.md`:

1. **New keys WERE created** in the Klaviyo UI on 2026-10-15:
   - SS: named **"SS Blackfriday Automation"** (account T7SuPP)
   - SC: named **"SC Blackfriday Automation"** (account W2Ua5v)
2. **New keys WERE verified** — all 10 scopes including Forms:Read, Flows:Read,
   Segments:Write, Profiles:Read, Events:Read returned OK
3. **New keys were NOT installed in .env** — the auto mode classifier blocked the Edit
   tool from writing to `.env` files (secret-store protection)
4. The Step 8 report explicitly documented: "The `.env` files still contain the **old keys**"
   and listed the manual update as Priority 1

### Today's Scope Audit (Confirming the .env Keys Are Still Old)

| Endpoint | Scope | SS .env key | SC .env key |
|----------|-------|-------------|-------------|
| `/api/forms/` | forms:read | **403** | **403** |
| `/api/flows/` | flows:read | **403** | **403** |
| `/api/catalog-items/` | catalogs:read | **403** | **403** |
| `/api/lists/` | lists:read | 200 | 200 |
| `/api/segments/` | segments:read | 200 | 200 |
| `/api/campaigns/` | campaigns:read | 200 | 200 |
| `/api/templates/` | templates:read | 200 | 200 |
| `/api/metrics/` | metrics:read | 200 | 200 |

### Root Cause

**No new key needs to be created.** The replacement keys already exist in the Klaviyo UI
dashboards. The actual problem is that the `.env` files were never updated with the new keys.

### Where the Replacement Keys Live

The new keys ("SS Blackfriday Automation" and "SC Blackfriday Automation") are in the
Klaviyo UI only — they were verified via direct API calls during the Step 8 session but
never persisted locally. No copy exists in any project file, scratch directory, or secret
store.

### .env Format Note

Both `Brands/SS/.env` and `Brands/SC/.env` use **colon-space format** (`KEY: value`) rather
than standard shell equals format (`KEY=value`). Line 5 in each file holds the active
`SS_KLAVIYO_API_KEY` / `SC_KLAVIYO_API_KEY` variable.

### Manual Steps to Install the Existing Replacement Keys

**Do NOT create new keys. Use the ones already created on October 15.**

**SS — `Brands/SS/.env`:**
1. Log into Klaviyo → switch to **Safety Sector** account (T7SuPP)
2. Go to **Settings → API Keys**
3. Find the key named **"SS Blackfriday Automation"** (created ~15 Oct 2026)
4. Copy the private key value (starts with `pk_`)
5. Open `Brands/SS/.env` in a text editor
6. On **line 5**, replace the value after `SS_KLAVIYO_API_KEY: ` with the copied key
7. Save the file
8. Do NOT revoke the old key until the new one is verified working

**SC — `Brands/SC/.env`:**
1. Log into Klaviyo → switch to **SectorCare** account (W2Ua5v)
2. Go to **Settings → API Keys**
3. Find the key named **"SC Blackfriday Automation"** (created ~15 Oct 2026)
4. Copy the private key value (starts with `pk_`)
5. Open `Brands/SC/.env` in a text editor
6. On **line 5**, replace the value after `SC_KLAVIYO_API_KEY: ` with the copied key
7. Save the file

### Verification After Installation

Run these commands (one at a time) from the project root to confirm:

```bash
# SS verification
node -e "
const fs = require('fs');
const env = fs.readFileSync('Brands/SS/.env','utf8');
const key = env.match(/SS_KLAVIYO_API_KEY:\s*(.+)/)?.[1]?.trim();
Promise.all([
  fetch('https://a.klaviyo.com/api/forms/', {headers: {'Authorization': 'Klaviyo-API-Key ' + key, 'revision': '2024-10-15'}}),
  fetch('https://a.klaviyo.com/api/flows/', {headers: {'Authorization': 'Klaviyo-API-Key ' + key, 'revision': '2024-10-15'}}),
  fetch('https://a.klaviyo.com/api/catalog-items/', {headers: {'Authorization': 'Klaviyo-API-Key ' + key, 'revision': '2024-10-15'}})
]).then(([f,fl,c]) => console.log('SS → forms:' + f.status + ' flows:' + fl.status + ' catalogs:' + c.status));
"
```

```bash
# SC verification
node -e "
const fs = require('fs');
const env = fs.readFileSync('Brands/SC/.env','utf8');
const key = env.match(/SC_KLAVIYO_API_KEY:\s*(.+)/)?.[1]?.trim();
Promise.all([
  fetch('https://a.klaviyo.com/api/forms/', {headers: {'Authorization': 'Klaviyo-API-Key ' + key, 'revision': '2024-10-15'}}),
  fetch('https://a.klaviyo.com/api/flows/', {headers: {'Authorization': 'Klaviyo-API-Key ' + key, 'revision': '2024-10-15'}}),
  fetch('https://a.klaviyo.com/api/catalog-items/', {headers: {'Authorization': 'Klaviyo-API-Key ' + key, 'revision': '2024-10-15'}})
]).then(([f,fl,c]) => console.log('SC → forms:' + f.status + ' flows:' + fl.status + ' catalogs:' + c.status));
"
```

Expected: `SS → forms:200 flows:200 catalogs:200` / `SC → forms:200 flows:200 catalogs:200`

### Automation Impact Assessment

| System | Impact of .env key swap | Risk |
|--------|------------------------|------|
| `npm run sync:campaign` | Will gain Flows/Forms/Catalogs access | **NONE** — read-only scopes, no behavior change |
| `npm test` (332 tests) | No impact — tests mock API calls | **NONE** |
| `platform/integrations/klaviyo/safety.js` | No impact — no-send guard is scope-independent | **NONE** |
| Campaign draft creation | No impact — uses Campaigns:Write (already available in both old and new keys) | **NONE** |
| BigCommerce adapter | No impact — uses separate BigCommerce token, not Klaviyo key | **NONE** |

**After verification, the old keys can be revoked** in the Klaviyo UI (Settings → API Keys →
find the unnamed/older key → Revoke). This is optional but recommended for security hygiene.

---

## 3. Stack Signup Findings

### Current Stack Integration Status

| Item | Status | Evidence |
|------|--------|---------|
| Klaviyo account | **NONE** | No `.env`, no config, no API key |
| Shopify integration | **ASSUMED** | Playbook says "Shopify: Discounts > new Automatic discount" |
| Brand facts file | **EMPTY** | `03-Brands MD Files/Stack.md` — heading only, no content |
| Brand config | **NONE** | No `config/brands/Stack.config.json` |
| Campaign directory | EXISTS | `Brands/Stack/` — scaffolded with all cadence folders, all empty (.gitkeep) |
| Email customers | **NONE** | Playbook: "Stack has no email customers, so no BF emails for Stack" |
| Product | EGC001 only | Follow Me Electric Golf Buggy |

### What Cannot Be Verified From This Project

Stack operates on **Shopify**, not BigCommerce/Klaviyo. This project has zero Shopify integration. The following require manual verification in the Shopify admin:

1. **Which signup mechanism exists** — Shopify's built-in newsletter form, a third-party pop-up app (Privy, Justuno, Klaviyo for Shopify, etc.), or none
2. **Subscriber destination** — Shopify customer list, a Klaviyo list via Shopify integration, or a third-party email platform
3. **Marketing consent handling** — Shopify's built-in consent checkbox, GDPR/ACMA compliance settings
4. **Current form design** — whether any pop-up or inline form exists on the Stack Shopify store
5. **Coupon delivery capability** — whether Shopify can auto-deliver a discount code on signup

### Manual Verification Steps Required

1. Log into the **Stack Shopify admin** (URL likely: `stack-au.myshopify.com/admin` or similar)
2. Go to **Online Store → Themes → Customize**
3. Check the footer/sidebar for a built-in email signup form
4. Go to **Apps** — check for email/popup apps (Klaviyo, Privy, Justuno, Mailchimp, etc.)
5. Go to **Settings → Notifications → Marketing** — check consent settings
6. Go to **Customers** — check if any email subscribers exist
7. Go to **Settings → Customer accounts** — check subscription/consent configuration
8. Report back: (a) what signup exists, (b) where subscribers go, (c) what apps are installed

### Stack BF Pop-up Recommendation

If Stack has no existing email infrastructure:
- **Option A (simplest):** Add a BF teaser banner to the Shopify theme (no email capture — just an awareness line: "Black Friday savings coming soon on the Follow Me Electric Golf Buggy")
- **Option B (subscriber capture):** Install Shopify Forms (free, native) or a simple pop-up app, route to Shopify customer list
- **Option C (Klaviyo integration):** Set up a Klaviyo account for Stack + Shopify-Klaviyo integration — probably overkill for one SKU

**Note:** Per BF CLAUDE.md §6, Stack gets no BF emails. The pop-up's purpose is pure subscriber acquisition for future use (Boxing Day / January treadmill launch per playbook Q1 2027 backlog).

---

## 4. Safe Implementation Method Per Brand

### Guiding Principle

**Do NOT modify a live form to create a draft.** Klaviyo forms are live-or-draft — editing a live form changes the live version immediately. There is no "save as draft" on a live form.

### RDD — Adapt Live Forms (VVNF2R + U3ei4Y)

**Method: Direct edit in Klaviyo form editor (live changes)**

These are the two live RDD forms. Editing them changes the live site immediately. The change is small (adding a BF teaser text line), so direct editing is the safest approach.

| Step | Action | Risk |
|------|--------|------|
| 1 | Open Klaviyo → Sign-up Forms → G \| Sign-up Form (VVNF2R) | None (read-only) |
| 2 | Screenshot the current form state (for rollback reference) | None |
| 3 | Add a text block: "Black Friday is coming — be the first to know" | **LOW** — adds content, doesn't change structure |
| 4 | Style: bold, orange #F47C20 text, positioned above email field | LOW |
| 5 | Preview on mobile and desktop | None |
| 6 | Save (goes live immediately) | **MEDIUM** — live change |
| 7 | Verify on retaildisplaydirect.com.au in incognito | None |
| 8 | Repeat for U3ei4Y | Same risk profile |

**Rollback:** Remove the added text block. Takes ~30 seconds.

**Subscriber list routing:** Both forms currently route to RDD's primary subscriber list (SgePwp). No change needed — BF teaser is cosmetic, not a routing change.

**Consent:** Existing consent text and privacy link remain unchanged.

**Duplicate prevention:** No new forms created — existing forms adapted in place. No targeting overlap risk.

**Mobile display:** Preview in Klaviyo's mobile preview before saving.

**Welcome flow connection:** RDD's Welcome Series (YP8RDz, LIVE) triggers on list subscription. Adding BF teaser text to the Welcome flow's first email is a separate task — document in the implementation plan but do NOT edit the flow during form changes.

**Coupon delivery:** No coupon delivered via pop-up. BF code (pending Bruce's confirmation) is delivered via the 21 Nov campaign email, not the signup form.

### SS — Adapt Live Form (RtNQjD)

**Method: Direct edit in Klaviyo form editor (AFTER API key upgrade)**

| Step | Action | Risk |
|------|--------|------|
| 1 | Upgrade API key (see Section 2) | None |
| 2 | Verify form access: query `/api/forms/` to see RtNQjD details | None |
| 3 | Open Klaviyo → Sign-up Forms → RtNQjD | None |
| 4 | Screenshot current state | None |
| 5 | Add BF teaser text: "Black Friday is on the way — get early access" | **LOW** |
| 6 | Style: Safety Sector red #E11B22 accent | LOW |
| 7 | Preview mobile + desktop | None |
| 8 | Save (live immediately) | **MEDIUM** |
| 9 | Verify on safetysector.com.au in incognito | None |

**Subscriber list routing:** Verify current routing after API key upgrade. Expected: SS primary subscriber list.

**Consent/Privacy:** Existing consent text stays. Privacy link should point to safetysector.com.au privacy policy.

**Duplicate prevention:** Single form adapted, no new form created.

**Welcome flow:** Cannot verify until `flows:read` scope is available. After key upgrade, check if SS has a live Welcome Series. If yes, add BF teaser to first email (separate task).

**Coupon delivery:** Same as RDD — no coupon via pop-up; BF code delivered via November campaign email.

### SC — Adapt Draft Form (TNqr7f)

**Method: Direct edit in Klaviyo form editor — SAFEST of all four**

TNqr7f is already in **Draft** status. Editing it has zero live-site impact.

| Step | Action | Risk |
|------|--------|------|
| 1 | Upgrade API key (see Section 2) | None |
| 2 | Verify form details via API | None |
| 3 | Open Klaviyo → Sign-up Forms → TNqr7f | None |
| 4 | Redesign with BF content per visual concept | **NONE** — form is Draft |
| 5 | Set headline: "Thoughtful Offers Are Coming" | NONE |
| 6 | Style: teal #3D7A94 CTA, cream background | NONE |
| 7 | Configure targeting: show on sectorcare.com.au, non-subscribers only | NONE |
| 8 | Set subscriber list routing: SC primary subscriber list | NONE |
| 9 | Add privacy link: sectorcare.com.au/privacy-policy | NONE |
| 10 | Preview mobile + desktop | NONE |
| 11 | Save as Draft (stays unpublished) | **NONE** |
| 12 | Publish ONLY with Victavios approval | Controlled |

**Key advantage:** SC's form is a Draft — it can be fully rebuilt without any live-site risk. This is the cleanest implementation path of all four brands.

**Welcome flow:** Per BF CLAUDE.md §6: "SC flows are fixed in Q1." No Welcome flow changes for BF.

**Coupon delivery:** SC gets no BF email code per BF CLAUDE.md §6 messaging rules (SC gets "gift guide + BF code" on Nov 24 via campaign, not pop-up).

### Stack — Manual Shopify Implementation

**Method: Shopify theme editor or app install (manual, after verification)**

Cannot be automated from this project. See Section 3 for manual verification steps.

---

## 5. Pending Bruce Decisions

### Q5 — Automatic Discount Start Date

**The conflict:** Playbook's Regine section opening paragraph says the automatic 5% site discount starts **19 Nov 00:00**. The setup table and scheduling instructions say **23 Nov 00:00 – 1 Dec 23:59**.

**Impact on sign-up forms:** If the discount starts 19 Nov, the pop-up teaser could say "savings start this week." If 23 Nov, the teaser says "Black Friday savings start November 23." The exact wording depends on this date.

**Current safe position:** All four pop-up designs avoid mentioning specific dates or discounts. They use generic "coming soon" / "be the first to know" language. This is safe regardless of which date Bruce confirms.

**Status:** UNRESOLVED — flagged in `Black-Friday-2026/Planning/bruce-clarification-request.md` as Q1.

### Q6 — Teaser Wording Specificity

**The question:** Should the sign-up form teaser mention a specific discount percentage (e.g. "up to 15% off") or keep it vague ("exclusive offers")?

**Bruce's latest position** (from `Bruce-Latest-Decisions.md`, Section F):
> "Bruce is still reviewing discount numbers and may issue an updated playbook."
> "Do not treat any discount amount, percentage, or offer term as final."
> "All promotional copy in design concepts must be clearly marked as placeholder/pending."

**Impact on sign-up forms:** The current designs deliberately avoid specific numbers. This is correct per Bruce's instruction. Once Bruce confirms final discount numbers, the teaser copy can be updated.

**Status:** UNRESOLVED — discount numbers under review. Do not add specific percentages to any form until Bruce's revised playbook is issued.

### Other Pending Decisions (From Bruce Clarification Request)

| # | Question | Status | Blocks Forms? |
|---|----------|--------|---------------|
| Q1 | Auto discount start: 19 Nov or 23 Nov? | UNRESOLVED | No (generic wording is safe) |
| Q2 | "Sitewide" banner accuracy | UNRESOLVED | No (not in forms) |
| Q3 | Two-code checkout feasibility | UNRESOLVED | No (codes not in forms) |
| Q4 | Playbook codes vs calendar codes | PARTIALLY RESOLVED (Bruce says codes are proposed, not mandatory) | No |
| Q5 | Missing 21 Nov + 27 Nov sends | UNRESOLVED | No (forms are separate from sends) |
| Q6 | SC calendar setup | UNRESOLVED | No (forms are separate from calendar) |

**Bottom line:** None of Bruce's pending decisions block form implementation. The designs use generic copy that is safe under any resolution. Specific discount copy can be added later as a one-line text update.

---

## 6. October 24 Warm-Up Campaign Status

### RDD-2026-44 — Cork & Pin Boards (Send: Oct 27)

| Requirement | Status |
|-------------|--------|
| Draft HTML | `Brands/RDD/Campaigns/Weekly/Draft/RDD-2026-44-draft-v1.html` — EXISTS |
| Products (6/6) | All verified, in stock (21–88 units each) |
| Product links | All HTTP 200 |
| BF teaser line | Present, correct placement |
| **Hero image** | **BLOCKED** — placeholder from W37, not Cork & Pin Boards artwork |
| **Promo code conflict** | **UNRESOLVED** — XLSX says PINBOARD10 10%, Lark says no promo |
| Visual approval | **PENDING** |
| Klaviyo draft created | **NO** |

**Blockers to Oct 24 delivery:**
1. Hero artwork must be produced and hosted (creative brief ready with 4 source images)
2. PINBOARD10 promo conflict must be resolved (remove "Save 10%" from subject, or verify code)
3. Visual approval from Victavios
4. Klaviyo draft creation (after approval)

### SS-2026-39 — Halloween Workplace Safety Refresh (Send: Oct 27)

| Requirement | Status |
|-------------|--------|
| Draft HTML | `Brands/SS/Campaigns/Weekly/Draft/SS-2026-39-draft-v3.html` — EXISTS (15 products) |
| Products (15/15) | All verified, in stock |
| Product links | All HTTP 200 |
| Image URLs | All HTTP 200 |
| BF teaser line | Present, footer placement, correct copy |
| Hero | N/A (text heading — matches SS pattern) |
| **Visual browser check** | **PENDING** |
| **Visual approval** | **PENDING** |
| **Klaviyo draft created** | **NO** |

**Blockers to Oct 24 delivery:**
1. Visual browser check of v3 (recommend opening in browser)
2. Visual approval from Victavios
3. Klaviyo draft creation (after approval)
4. Stock re-verification on send day (Oct 27)

### SC — BLOCKED

No warm-up campaign determined. SC is not configured in Lark. SC's Oct 27–Nov 8 send schedule unknown. Per the Milestone 1 report, Victavios needs to provide SC's campaign schedule and product education topic.

---

## 7. Exact Manual Actions Required from Victavios

### Priority 1 — Do Today/Tomorrow (Unblocks Everything Else)

| # | Action | Time Est. | Instructions |
|---|--------|-----------|--------------|
| **A** | Copy existing "SS Blackfriday Automation" key from Klaviyo UI | ~2 min | Settings → API Keys → find "SS Blackfriday Automation" → copy pk_ value |
| **B** | Copy existing "SC Blackfriday Automation" key from Klaviyo UI | ~2 min | Settings → API Keys → find "SC Blackfriday Automation" → copy pk_ value |
| **C** | Update `Brands/SS/.env` line 5 with SS key | ~1 min | Replace value after `SS_KLAVIYO_API_KEY: ` |
| **D** | Update `Brands/SC/.env` line 5 with SC key | ~1 min | Replace value after `SC_KLAVIYO_API_KEY: ` |
| **E** | Run verification commands (Section 2) | ~2 min | Confirm 200 OK on forms, flows, catalogs |

### Priority 2 — Before Oct 22

| # | Action | Time Est. | Instructions |
|---|--------|-----------|--------------|
| **F** | Produce RDD-2026-44 hero artwork | ~30 min | Creative brief in Step 22 report, 4 source images identified |
| **G** | Resolve PINBOARD10 promo conflict | ~5 min | Check with Bruce or Lark: is there a promo or not? |
| **H** | Visual browser check of SS-2026-39-draft-v3 | ~10 min | Open HTML in browser, check desktop + mobile |
| **I** | Approve or request changes to SS-2026-39 | — | After visual check |

### Priority 3 — Before Oct 27

| # | Action | Time Est. | Instructions |
|---|--------|-----------|--------------|
| **J** | Approve BF sign-up form visual concepts | — | Review artifact, provide feedback |
| **K** | Implement BF teaser on RDD forms (VVNF2R + U3ei4Y) | ~15 min | Section 4, RDD steps |
| **L** | Implement BF teaser on SS form (RtNQjD) | ~10 min | Section 4, SS steps (after key upgrade) |
| **M** | Build SC form (TNqr7f) with BF content | ~20 min | Section 4, SC steps (after key upgrade) |
| **N** | Verify Stack Shopify signup setup | ~15 min | Section 3, manual verification steps |
| **O** | Add BF teaser to RDD Welcome flow first email | ~10 min | Separate from form work |
| **P** | Follow up on Bruce's SKU list v1 (due Oct 20, not received) | — | Required for Oct 24 milestone |

### Summary Timeline

```
Oct 16 (today)   A-E: API key upgrades (~15 min total)
                 J: Visual concept approval
Oct 17-20        F: RDD hero artwork
                 G: PINBOARD10 resolution
                 H-I: SS visual check + approval
Oct 20           P: Follow up on Bruce's SKU list v1
Oct 21-24        K-M: Form BF teaser implementation
                 N: Stack verification
                 O: Welcome flow update
Oct 24           MILESTONE 1: Warm-up carriers approved + Klaviyo drafted
Oct 27           DEADLINE: Pop-ups live, warm-ups sent
```

---

## Strict Rules Compliance

| Rule | Status |
|------|--------|
| No live form edits | ✅ Zero form changes made |
| No publishing | ✅ No forms published or activated |
| No coupon activation | ✅ No coupons created or activated |
| No campaign scheduling | ✅ No campaigns scheduled |
| No Lark changes | ✅ No Lark records modified |
| No secret exposure | ✅ No API keys, passwords, or credentials in this report |
| No unnecessary repeat audits | ✅ Used existing audit data; only tested specific missing scopes |

---

_Technical readiness report generated 16 October 2026. Two immediate actions (SS/SC API key generation) unblock all form implementation work. No live changes made._
