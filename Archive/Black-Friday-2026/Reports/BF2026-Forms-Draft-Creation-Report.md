# BF2026 — Sign-up Form Draft Creation Report

**Date:** 16 October 2026
**Author:** Victavios (via Claude Code)
**Task:** Create actual Klaviyo form drafts for RDD, SS, SC
**Status:** BLOCKED — credential gap prevents API form creation

---

## Executive Summary

The Klaviyo Forms API **does** support programmatic form creation (`POST /api/forms/`).
Form payloads have been prepared for all three brands. However, **none of the three
configured API keys have the `forms:write` scope** required to execute the creation.

| Brand | `.env` Key Has `forms:read` | `.env` Key Has `forms:write` | Replacement Key Exists | Replacement Has `forms:write` |
|-------|---------------------------|----------------------------|----------------------|------------------------------|
| RDD | **NO** (403) | **NO** (403) | **NO** — none created | N/A |
| SS | **NO** (403, old key) | **NO** (403) | YES ("SS Blackfriday Automation") | **UNKNOWN** — never tested |
| SC | **NO** (403, old key) | **NO** (403) | YES ("SC Blackfriday Automation") | **UNKNOWN** — never tested |

**No forms were created. No live forms were modified.**

---

## 1. API Capability Confirmed

| Check | Result | Evidence |
|-------|--------|---------|
| `POST /api/forms/` supported | **YES** | `OPTIONS` returns `Allow: GET, POST, HEAD, OPTIONS` |
| Required scope for creation | **`forms:write`** | 403 error: "Your API key is missing required scopes: forms:write" |
| Clone endpoint exists | **NO** | `/api/form-clone/` and `/api/forms/{id}/clone/` both return 404 |
| Forms created as draft by default | **YES** | Klaviyo docs: "All forms must be created in a draft status" |
| API revision supporting form creation | `2025-10-15` or later | Changelog: Create Form endpoint added in revision 2025-10-15 |

**Recommended workflow** (per Klaviyo docs): Build a template form in the Klaviyo UI → GET
it via API → strip IDs and timestamps → modify the definition → POST as a new form.

**Alternative for our case**: Since we cannot GET existing forms (no `forms:read` on .env
keys), the payloads below are constructed from the documented API schema. They create
minimal, correctly-structured draft forms that can then be visually refined in the Klaviyo
form editor.

---

## 2. Credential Gap Analysis

### RDD (`XAUdQX`)

**Current `.env` key (`KLAVIYO_API_KEY`):**
- `forms:read`: **403 DENIED**
- `forms:write`: **403 DENIED**

**Replacement key:** None exists. The October 15 Step 8 session created replacement keys
for SS and SC only. RDD was not included because the RDD key was accessed via MCP (which
has its own scope set) and was considered sufficient at the time.

**Root cause:** The RDD `.env` key was created before `forms:read`/`forms:write` scopes
were needed. No replacement has ever been generated.

**Resolution:** A new RDD private API key must be created in the Klaviyo UI with
`forms:read` + `forms:write` scopes (in addition to all existing scopes).

### SS (`T7SuPP`)

**Current `.env` key (`SS_KLAVIYO_API_KEY`):**
- `forms:read`: **403 DENIED** (old key, never replaced)
- `forms:write`: **403 DENIED**

**Replacement key ("SS Blackfriday Automation"):**
- `forms:read`: **CONFIRMED OK** (tested Oct 15, Step 8)
- `forms:write`: **UNKNOWN** — the Step 8 audit was read-only and never tested write

**Root cause:** The replacement key was created on Oct 15 and verified for read scopes.
It was never installed in `.env` (auto mode blocked the write). Whether `forms:write` was
included when the key was created in the Klaviyo UI is unknown — it depends on what scopes
were selected at creation time.

**Resolution:**
1. Install the replacement key in `Brands/SS/.env` (line 5)
2. Test `forms:write` (command below)
3. If `forms:write` works → proceed with form creation
4. If `forms:write` returns 403 → the key must be recreated with `forms:write` added

### SC (`W2Ua5v`)

Identical situation to SS. Replacement key "SC Blackfriday Automation" has confirmed
`forms:read` but unknown `forms:write`. Same resolution steps apply.

---

## 3. Resolution Steps (Manual — Requires Victavios)

### Step 1: Install SS/SC Replacement Keys (~5 min)

Per the previous report, copy the existing replacement keys from the Klaviyo UI:

1. **SS:** Klaviyo → Safety Sector account → Settings → API Keys → "SS Blackfriday Automation" → copy pk_ value → paste into `Brands/SS/.env` line 5
2. **SC:** Klaviyo → SectorCare account → Settings → API Keys → "SC Blackfriday Automation" → copy pk_ value → paste into `Brands/SC/.env` line 5

### Step 2: Test `forms:write` on All Three Brands (~2 min)

After installing keys, run from the project root:

```bash
# SS forms:write test (safe — creates a minimal draft, immediately deleted)
node -e "
const fs = require('fs');
const raw = fs.readFileSync('Brands/SS/.env','utf8');
const key = raw.match(/SS_KLAVIYO_API_KEY:\s*(.+)/)?.[1]?.trim();
fetch('https://a.klaviyo.com/api/forms/', {
  method: 'POST',
  headers: {
    'Authorization': 'Klaviyo-API-Key ' + key,
    'revision': '2025-10-15',
    'Content-Type': 'application/vnd.api+json'
  },
  body: JSON.stringify({data:{type:'form',attributes:{name:'_SCOPE_TEST_DELETE_ME',status:'draft',ab_test:false}}})
}).then(async r => {
  const d = await r.json();
  if(r.status === 201) {
    console.log('SS forms:write → OK (form created:', d.data?.id, ')');
    console.log('Deleting test form...');
    await fetch('https://a.klaviyo.com/api/forms/' + d.data.id + '/', {
      method: 'DELETE',
      headers: {'Authorization': 'Klaviyo-API-Key ' + key, 'revision': '2025-10-15'}
    }).then(r2 => console.log('Delete status:', r2.status));
  } else {
    console.log('SS forms:write → FAILED (' + r.status + '):', d.errors?.[0]?.detail);
  }
}).catch(e => console.log('Error:', e.message));
"
```

Repeat for SC (change `SS` to `SC` and `Brands/SS/.env` to `Brands/SC/.env`).

For RDD, test with:
```bash
node -e "
const fs = require('fs');
const raw = fs.readFileSync('Brands/RDD/.env','utf8');
const key = raw.match(/KLAVIYO_API_KEY:\s*(.+)/)?.[1]?.trim();
fetch('https://a.klaviyo.com/api/forms/', {
  method: 'POST',
  headers: {
    'Authorization': 'Klaviyo-API-Key ' + key,
    'revision': '2025-10-15',
    'Content-Type': 'application/vnd.api+json'
  },
  body: JSON.stringify({data:{type:'form',attributes:{name:'_SCOPE_TEST_DELETE_ME',status:'draft',ab_test:false}}})
}).then(async r => {
  const d = await r.json();
  if(r.status === 201) {
    console.log('RDD forms:write → OK (form created:', d.data?.id, ')');
    console.log('Deleting test form...');
    await fetch('https://a.klaviyo.com/api/forms/' + d.data.id + '/', {
      method: 'DELETE',
      headers: {'Authorization': 'Klaviyo-API-Key ' + key, 'revision': '2025-10-15'}
    }).then(r2 => console.log('Delete status:', r2.status));
  } else {
    console.log('RDD forms:write → FAILED (' + r.status + '):', d.errors?.[0]?.detail);
  }
}).catch(e => console.log('Error:', e.message));
"
```

### Step 3: Handle Results

**If `forms:write` works (201):** Tell me and I will immediately create the three BF2026
draft forms using the prepared payloads in Section 4.

**If `forms:write` returns 403:** The replacement keys lack write scope. Options:
- **Option A (recommended):** Create new keys in the Klaviyo UI with ALL scopes from the
  existing keys PLUS `forms:write`. Name them "SS BF2026 Full" / "SC BF2026 Full" /
  "RDD BF2026 Full".
- **Option B:** Create the forms manually in the Klaviyo form editor using the visual
  specs in Section 5.

### Step 4: RDD Key Gap

RDD has no replacement key at all. Even if SS/SC replacement keys have `forms:write`,
RDD will still need a new key. Create one in the Klaviyo UI:

1. Log into Klaviyo → RDD account (XAUdQX)
2. Settings → API Keys → Create Private API Key
3. Name: "RDD BF2026 Full"
4. Include ALL current scopes plus: `forms:read`, `forms:write`
5. Copy the pk_ value → update `Brands/RDD/.env` line with `KLAVIYO_API_KEY: <new key>`

---

## 4. Prepared Form Creation Payloads

These are ready to execute once `forms:write` is confirmed. Each creates a minimal
draft form with the correct brand styling. The Klaviyo form editor can then be used
for visual refinement.

### RDD — "BF2026 Black Friday Early Access"

```json
{
  "data": {
    "type": "form",
    "attributes": {
      "name": "BF2026 | Black Friday Early Access | RDD",
      "status": "draft",
      "ab_test": false,
      "definition": {
        "versions": [{
          "type": "popup",
          "name": "BF2026 RDD Popup",
          "status": "draft",
          "styles": {
            "background_color": "#000000",
            "border_radius": "4px",
            "max_width": "440px",
            "padding": "48px 40px 40px"
          },
          "steps": [{
            "name": "Main",
            "columns": [{
              "rows": [{
                "blocks": [{
                  "type": "html_text",
                  "data": {
                    "html": "<p style='font-family:monospace;font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#f47c20;text-align:center;margin:0 0 16px;'>EXCLUSIVE EARLY ACCESS</p><h2 style='font-family:Arial,Helvetica,sans-serif;font-size:32px;font-weight:700;color:#ffffff;text-align:center;line-height:1.1;margin:0 0 8px;'>BLACK FRIDAY<br><span style=\"color:#f47c20\">IS COMING</span></h2><p style='font-family:Arial,sans-serif;font-size:14px;color:rgba(255,255,255,0.6);text-align:center;line-height:1.5;margin:0 0 24px;'>Be the first to access our biggest sale of the year.<br>Premium retail display solutions at unbeatable prices.</p>"
                  }
                }]
              }, {
                "blocks": [{
                  "type": "email",
                  "data": {
                    "placeholder": "Enter your email address",
                    "styles": {
                      "background_color": "rgba(255,255,255,0.06)",
                      "border_color": "rgba(255,255,255,0.15)",
                      "text_color": "#ffffff",
                      "border_radius": "3px",
                      "padding": "14px 16px",
                      "font_size": "14px"
                    }
                  }
                }]
              }, {
                "blocks": [{
                  "type": "button",
                  "data": {
                    "label": "NOTIFY ME",
                    "action": "submit",
                    "styles": {
                      "background_color": "#f47c20",
                      "text_color": "#000000",
                      "font_weight": "700",
                      "font_size": "13px",
                      "letter_spacing": "1px",
                      "border_radius": "3px",
                      "padding": "14px",
                      "width": "100%"
                    }
                  }
                }]
              }, {
                "blocks": [{
                  "type": "html_text",
                  "data": {
                    "html": "<p style='font-family:Arial,sans-serif;font-size:10px;color:rgba(255,255,255,0.35);text-align:center;line-height:1.5;margin:16px 0 0;'>By subscribing you agree to receive marketing emails from Retail Display Direct. <a href='https://www.retaildisplaydirect.com.au/privacy-policy/' style='color:rgba(255,255,255,0.5);text-decoration:underline;'>Privacy Policy</a></p>"
                  }
                }]
              }]
            }]
          }]
        }]
      }
    }
  }
}
```

### SS — "BF2026 Black Friday Early Access"

```json
{
  "data": {
    "type": "form",
    "attributes": {
      "name": "BF2026 | Black Friday Early Access | SS",
      "status": "draft",
      "ab_test": false,
      "definition": {
        "versions": [{
          "type": "popup",
          "name": "BF2026 SS Popup",
          "status": "draft",
          "styles": {
            "background_color": "#1c1c1e",
            "border_radius": "4px",
            "max_width": "440px",
            "padding": "40px 40px 32px"
          },
          "steps": [{
            "name": "Main",
            "columns": [{
              "rows": [{
                "blocks": [{
                  "type": "html_text",
                  "data": {
                    "html": "<div style='width:40px;height:40px;border:2px solid rgba(255,255,255,0.12);border-radius:50%;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;'><svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'/></svg></div><h2 style='font-family:Arial,Helvetica,sans-serif;font-size:28px;font-weight:700;color:#ffffff;text-align:center;line-height:1.15;letter-spacing:0.5px;margin:0 0 10px;'>BLACK FRIDAY<br>IS ON THE WAY</h2><p style='font-family:Arial,sans-serif;font-size:13px;color:rgba(255,255,255,0.55);text-align:center;line-height:1.5;margin:0 0 24px;'>Professional safety solutions at exclusive prices.<br>Get early access for your next project.</p>"
                  }
                }]
              }, {
                "blocks": [{
                  "type": "email",
                  "data": {
                    "placeholder": "Business email address",
                    "styles": {
                      "background_color": "rgba(255,255,255,0.04)",
                      "border_color": "rgba(255,255,255,0.12)",
                      "text_color": "#ffffff",
                      "border_radius": "3px",
                      "padding": "14px 16px",
                      "font_size": "14px"
                    }
                  }
                }]
              }, {
                "blocks": [{
                  "type": "button",
                  "data": {
                    "label": "GET EARLY ACCESS",
                    "action": "submit",
                    "styles": {
                      "background_color": "#e11b22",
                      "text_color": "#ffffff",
                      "font_weight": "700",
                      "font_size": "13px",
                      "letter_spacing": "1px",
                      "border_radius": "3px",
                      "padding": "14px",
                      "width": "100%"
                    }
                  }
                }]
              }, {
                "blocks": [{
                  "type": "html_text",
                  "data": {
                    "html": "<p style='font-family:Arial,sans-serif;font-size:10px;color:rgba(255,255,255,0.3);text-align:center;line-height:1.5;margin:12px 0 0;'>Subscribe to receive exclusive offers from Safety Sector. <a href='https://www.safetysector.com.au/privacy-policy/' style='color:rgba(255,255,255,0.45);text-decoration:underline;'>Privacy Policy</a></p>"
                  }
                }]
              }]
            }]
          }]
        }]
      }
    }
  }
}
```

### SC — "BF2026 Thoughtful Offers"

```json
{
  "data": {
    "type": "form",
    "attributes": {
      "name": "BF2026 | Thoughtful Offers | SC",
      "status": "draft",
      "ab_test": false,
      "definition": {
        "versions": [{
          "type": "popup",
          "name": "BF2026 SC Popup",
          "status": "draft",
          "styles": {
            "background_color": "#f5f1ea",
            "border_radius": "4px",
            "max_width": "440px",
            "padding": "48px 40px 40px"
          },
          "steps": [{
            "name": "Main",
            "columns": [{
              "rows": [{
                "blocks": [{
                  "type": "html_text",
                  "data": {
                    "html": "<div style='width:48px;height:3px;background:#3d7a94;margin:0 auto 20px;border-radius:2px;'></div><h2 style='font-family:Georgia,serif;font-size:28px;font-weight:400;color:#3d7a94;text-align:center;line-height:1.2;margin:0 0 12px;'>Thoughtful Offers<br>Are Coming</h2><p style='font-family:Arial,sans-serif;font-size:14px;color:#5a5650;text-align:center;line-height:1.6;margin:0 auto 24px;max-width:320px;'>Special savings on mobility and daily living solutions for you or someone you care about. Sign up to be the first to know.</p>"
                  }
                }]
              }, {
                "blocks": [{
                  "type": "email",
                  "data": {
                    "placeholder": "Your email address",
                    "styles": {
                      "background_color": "#ffffff",
                      "border_color": "#c8c2b8",
                      "text_color": "#2a2a2a",
                      "border_radius": "4px",
                      "padding": "15px 16px",
                      "font_size": "15px"
                    }
                  }
                }]
              }, {
                "blocks": [{
                  "type": "button",
                  "data": {
                    "label": "Keep Me Updated",
                    "action": "submit",
                    "styles": {
                      "background_color": "#3d7a94",
                      "text_color": "#ffffff",
                      "font_weight": "600",
                      "font_size": "14px",
                      "border_radius": "4px",
                      "padding": "15px",
                      "width": "100%"
                    }
                  }
                }]
              }, {
                "blocks": [{
                  "type": "html_text",
                  "data": {
                    "html": "<p style='font-family:Arial,sans-serif;font-size:11px;color:#8a8480;text-align:center;line-height:1.6;margin:12px 0 0;'>We respect your privacy and will only send relevant updates. <a href='https://sectorcare.com.au/privacy-policy/' style='color:#3d7a94;text-decoration:underline;'>Privacy Policy</a></p>"
                  }
                }]
              }]
            }]
          }]
        }]
      }
    }
  }
}
```

---

## 5. Klaviyo Form Editor Fallback (If API Creation Fails)

If `forms:write` is unavailable on all keys, these forms must be built manually in the
Klaviyo form editor. The visual specs match the artifact designs.

### RDD — Manual Editor Steps

1. Klaviyo → Sign-up Forms → **Create Form** → Popup
2. Name: `BF2026 | Black Friday Early Access | RDD`
3. Background: **#000000** (black)
4. Max width: 440px
5. Add text block:
   - Line 1: "EXCLUSIVE EARLY ACCESS" — monospace, 10px, #F47C20, letter-spacing 3px, uppercase
   - Line 2: "BLACK FRIDAY" — Arial bold, 32px, #FFFFFF
   - Line 3: "IS COMING" — Arial bold, 32px, #F47C20
   - Line 4: "Be the first to access our biggest sale of the year." — 14px, rgba(255,255,255,0.6)
6. Add email field: placeholder "Enter your email address", dark input styling
7. Add button: "NOTIFY ME" — background #F47C20, text #000000, bold, full width
8. Add text block: consent + privacy link to retaildisplaydirect.com.au/privacy-policy/
9. List routing: set to RDD primary subscriber list (SgePwp)
10. Targeting: show on retaildisplaydirect.com.au only, non-subscribers
11. Leave as **DRAFT** — do not publish
12. Note the form ID from the URL

### SS — Manual Editor Steps

1. Klaviyo → Sign-up Forms → **Create Form** → Popup
2. Name: `BF2026 | Black Friday Early Access | SS`
3. Background: **#1C1C1E** (charcoal)
4. Add red stripe at top: 4px #E11B22
5. Add shield icon (SVG or uploaded mono PNG)
6. Add text: "BLACK FRIDAY IS ON THE WAY" — Arial bold, 28px, white
7. Subtext: "Professional safety solutions at exclusive prices." — 13px, rgba(255,255,255,0.55)
8. Email field: placeholder "Business email address"
9. Button: "GET EARLY ACCESS" — background #E11B22, white text, bold
10. Consent: "Subscribe to receive exclusive offers from Safety Sector." + privacy link
11. List routing: SS subscriber list (Y6Axmi)
12. Targeting: safetysector.com.au only, non-subscribers
13. **DRAFT** only

### SC — Manual Editor Steps

1. Klaviyo → Sign-up Forms → **Create Form** → Popup
2. Name: `BF2026 | Thoughtful Offers | SC`
3. Background: **#F5F1EA** (warm cream)
4. Add teal accent mark: 48px wide, 3px, #3D7A94
5. Heading: "Thoughtful Offers Are Coming" — Georgia serif, 28px, #3D7A94
6. Subtext: "Special savings on mobility and daily living solutions..." — 14px, #5A5650
7. Email field: white background, placeholder "Your email address", 15px (larger for accessibility)
8. Button: "Keep Me Updated" — #3D7A94, white text, 14px
9. Consent: privacy link to sectorcare.com.au/privacy-policy/
10. List routing: SC subscriber list
11. Targeting: sectorcare.com.au only, non-subscribers
12. **DRAFT** only

### SC — Existing Draft TNqr7f

The existing SC draft form (TNqr7f) contains outdated "MOVE20 / $20 OFF" content.
Two options:
- **Option A (recommended):** Create a NEW BF2026 form (above steps) and leave TNqr7f
  untouched as a record of the previous design
- **Option B:** Edit TNqr7f directly — remove MOVE20 content, replace with BF2026
  design. This overwrites the previous design permanently.

---

## 6. Existing Live Form Verification

### Confirmation: No Live Forms Were Touched

| Form | Brand | Status | Changed? |
|------|-------|--------|----------|
| VVNF2R | RDD | LIVE | **NO** — untouched |
| U3ei4Y | RDD | LIVE | **NO** — untouched |
| RtNQjD | SS | LIVE | **NO** — untouched |
| TNqr7f | SC | DRAFT | **NO** — untouched |

Cannot independently verify via API (all keys lack `forms:read`), but no write operations
were attempted against any form endpoint.

---

## 7. Remaining Blockers

| # | Blocker | Owner | Action |
|---|---------|-------|--------|
| 1 | **RDD has no API key with forms scope** | Victavios | Create new key "RDD BF2026 Full" with `forms:read` + `forms:write` |
| 2 | **SS/SC replacement keys not installed** | Victavios | Copy from Klaviyo UI → update `.env` files |
| 3 | **SS/SC `forms:write` unconfirmed** | Victavios | Run test commands after installing keys |
| 4 | **If SS/SC keys lack `forms:write`** | Victavios | Either recreate keys with write scope, or build forms manually in editor |
| 5 | **List routing IDs need confirmation** | After `forms:read` works | GET existing forms to confirm list IDs |
| 6 | **Bruce's discount decisions** | Bruce | Generic teaser wording used (no specific discounts) |

### Fastest Path to Three Draft Forms

```
Option A — API creation (if forms:write available):
  1. Install replacement keys for SS/SC (~5 min)
  2. Create new RDD key with forms scope (~5 min)
  3. Test forms:write on all three (~2 min)
  4. Tell me → I execute the three POST payloads (~1 min)
  5. Total: ~13 min + your approval

Option B — Manual Klaviyo editor:
  1. Create three forms manually using Section 5 specs (~30 min)
  2. No key changes needed
  3. Report form IDs back to me for tracking
```

---

## What Was NOT Done

- No Klaviyo forms created, modified, or deleted
- No live forms touched (VVNF2R, U3ei4Y, RtNQjD unchanged)
- No draft forms modified (TNqr7f unchanged)
- No API keys created or revoked
- No `.env` files modified
- No forms published or activated
- No coupons activated
- No credentials exposed

---

## References

- [Klaviyo Forms API overview](https://developers.klaviyo.com/en/reference/forms_api_overview)
- [Klaviyo Create Form endpoint](https://developers.klaviyo.com/en/reference/create_form)
- Oct 15 key verification: `Black-Friday-2026/Reports/BF2026-Phase-2B-Step-8-Results.md`
- Visual design concepts: `BF2026-Signup-Forms-Design-Review.md` + artifact

---

_Report generated 16 October 2026. Three form creation payloads prepared and ready to
execute. Blocked on `forms:write` scope across all three brand API keys. No live changes
made. Awaiting credential resolution from Victavios._
