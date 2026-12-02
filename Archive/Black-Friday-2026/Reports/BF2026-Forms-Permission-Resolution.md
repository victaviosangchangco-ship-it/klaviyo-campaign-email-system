# BF2026 — Forms Permission Resolution & Draft Creation

**Date:** 16 October 2026
**Author:** Victavios (via Claude Code)
**Predecessor:** `BF2026-Forms-Draft-Creation-Report.md`

---

## Phase 1 — Permission Resolution

### What Is Needed

The Klaviyo Forms API `POST /api/forms/` requires **`forms:write`** scope.
Additionally, `forms:read` is needed to verify created forms and check for duplicates.

**Minimum scopes for a dedicated BF2026 forms key:**

| Scope | Purpose |
|-------|---------|
| `forms:read` | List existing forms, verify drafts after creation, check for duplicates |
| `forms:write` | Create new draft forms |
| `lists:read` | Confirm correct subscriber list routing |

These are the minimum scopes. A key with broader scopes (like the existing replacement
keys) also works — the additional scopes don't interfere.

### Safety Sector & SectorCare — Replacement Keys

The Oct 15 replacement keys ("SS Blackfriday Automation" and "SC Blackfriday Automation")
are confirmed to have `forms:read`. Whether they also have `forms:write` depends on what
scopes were selected when they were created in the Klaviyo UI.

**Configuration instructions:**

1. Open `Brands/SS/.env` in a text editor
2. Find line 5: `SS_KLAVIYO_API_KEY: <current value>`
3. Replace `<current value>` with the "SS Blackfriday Automation" private key from the
   Klaviyo Safety Sector account (Settings → API Keys)
4. Save
5. Repeat for `Brands/SC/.env` line 5 with the "SC Blackfriday Automation" key

**After configuration, I will test `forms:write` by attempting to create the actual BF2026
draft form (not a disposable test form).** If the scope is present, the form is created. If
it returns 403, I will report the exact missing scope so you know what the replacement key
needs.

### RDD — Dedicated Forms Key

RDD has no replacement key. Rather than disrupting the existing automation key, I recommend
creating a **dedicated restricted key** with only the three minimum scopes above.

**Steps to create:**

1. Log into Klaviyo → RDD account (XAUdQX)
2. Settings → API Keys → Create Private API Key
3. Name: `RDD BF2026 Forms`
4. Select scopes: `Forms: Read + Write`, `Lists: Read`
5. Create and copy the `pk_` value

**Do NOT replace the existing `KLAVIYO_API_KEY` in `Brands/RDD/.env`.** Instead, add the
new key on a separate line:

```
RDD_FORMS_API_KEY: <new key value>
```

This keeps the existing automation key untouched while providing forms access.

---

## Ready to Proceed

Once you have configured the credentials:

1. Tell me which brands are ready (SS, SC, RDD, or all three)
2. I will immediately:
   - Check for existing BF2026 draft forms (to avoid duplicates)
   - Create the draft forms using the prepared payloads
   - GET each form back to verify status, account, and definition
   - Report the actual Klaviyo form IDs and editor links

**No test forms will be created. The first write is the real BF2026 draft.**

---

_Awaiting your credential configuration before proceeding to Phase 2._
