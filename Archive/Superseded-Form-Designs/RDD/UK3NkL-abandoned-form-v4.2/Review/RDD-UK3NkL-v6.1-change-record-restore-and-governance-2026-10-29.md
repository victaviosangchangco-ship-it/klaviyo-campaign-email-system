# RDD Welcome 10% Popup — v6.1 Change Record, Backup/Restore Procedure and Governance Determination

**Date:** 29 October 2026
**Form:** `UK3NkL` · Live `29272589` · Draft `29241340` · list `SgePwp`
**State: OFFLINE DEVELOPMENT ONLY. Nothing has been run against Klaviyo, nothing deployed, restored or published.**
No dry-run and no apply is authorised. No approval is recorded in this document.

---

## 1. Roles and approvals (as of this record)

| Role | Holder | Status |
|---|---|---|
| Implementer (v6, v6.1, harness) | Claude Code | Author. Cannot approve its own work (Governance §2.2). |
| Business approver | **Bruce** | **PROPOSED, NOT CONFIRMED. No approval from Bruce is recorded.** |
| Independent human reviewer | — | **UNASSIGNED.** Pending confirmation. |
| Owner (Governance §2.1, "Project Owner") | not stated in the repo whether this is Bruce | **UNRESOLVED** |
| Independent AI review of v6 | a separate reviewer agent, 29 Oct | Same model family as the author. Useful, but not a human reviewer. |
| Authorship of the Draft save at 2026-10-29 01:08:56 UTC | — | **UNRESOLVED.** Treated as a possible concurrent editor. The latest stored Draft is authoritative and must not be overwritten. |
| Authorisation record for a dry-run or apply of v6.1 | — | **NONE EXISTS.** |

## 2. Artifact register

| Artifact | SHA-256 |
|---|---|
| `RDD-UK3NkL-cta-be5800-coupon-weight700-fix-v6.js` (reviewed original) | `ed13bb5e29d1787937f6614df2ebe452fc9703957bb5563410835501302981d7` **(unchanged)** |
| `RDD-UK3NkL-cta-be5800-coupon-weight700-fix-v6.1.js` (new, 978 lines) | `d07e28795541d82f1129877f346046129e619f7d76aac3981f91cfc034e07d98` |
| `RDD-UK3NkL-v6.1-offline-selftest.js` (harness, 724 lines) | `2c6dab5c00fb552147fcfd9186abed90d036661d907f5b0de3ad7db6f50a413d` |
| `RDD-UK3NkL-v6-offline-selftest.js` (earlier harness, unchanged) | `25e45536c388a7c4621473e25ff95a9ce8ebf4bef999d881b50c0985b1e0c3b7` |
| `RDD-UK3NkL-v6.1-offline-selftest-results-2026-10-29.txt` | `5abbbb5748a470b0f8c915070b193ef1b2984dba5b61bcc491979bc87687b1bf` |

All files are under `Brands/RDD/Campaigns/Automation/` (`Draft/Form-Designs/` and `Review/`).

## 3. What v6.1 changes (fixes for the independent review of v6)

v6.1 is a **new file**. v6 is untouched. Line numbers refer to v6.1.

| ID | Fix | Where |
|---|---|---|
| F1 | `response.setEncoding('utf8')` before the data handler, so a multi-byte character split across network chunks (for example the em dash in the coupon block) cannot be corrupted. Also `response.on('error', reject)`. | 360 |
| F2 | Everything from the PATCH onward is wrapped. `patchAttempted` is set only after the request has actually been issued (synchronous guard failures cannot be mislabelled). Any later failure becomes `STOP: PATCH ATTEMPTED - OUTCOME UNCONFIRMED OR FAILED VERIFICATION`, names the backup, says DO NOT RE-RUN, and performs **one** read-only diagnostic GET that classifies the stored Draft as unchanged, equal to the plan, or neither (and checks Live against its pin). Exit code 2 means a write may have happened; 1 means failure before any write. Error bodies are summarised from `errors[]` only and truncated, so form content is never echoed. | 850-885, 931-964, 976 |
| F3 | Approval token is no longer echoed. Apply additionally requires `--expect-planned-draft-sha256` (hash of the Draft that will be written) and `--expect-script-sha256` (SHA-256 of this file, computed from `__filename` at runtime and checked before the key is read or any request is made). The approval token is now `UK3NkL:29241340:cta-be5800-v6.1`, so the v6 token cannot be reused. | 278, 301, 828, 886-892 |
| F6 | Contrast gates read colours from the actual Draft: privacy block text colours, rich-text link, CTA, eyebrow block, every coupon element, and the popup background (must be `#ffffff`). Only `#rgb`, `#rrggbb` and `rgb(r, g, b)` are accepted; anything else (rgba, hsl, named, var) is a STOP. The gate runs at plan time, so it applies to dry-run and apply alike. | 672-760, 610 |
| F7 | `!(ratio >= minimum)` plus finite checks: NaN, `undefined`, a non-finite minimum or a malformed hex is a STOP. | 638-668 |
| F8 | Arguments come from `process.argv.slice(2)` only. Any duplicated flag, even with identical values, is rejected. | 208, 256-275 |

### 3.1 What did NOT change (mechanically verified)
Static comparison of v6 and v6.1 shows these blocks are byte-identical:
- The four pinned content literals (eyebrow and coupon, before and after).
- The CTA before/after objects.
- The nine literal leaf paths.
- The block inventory and triggers.
- The identity constants, including the Live SHA-256 pin.
- The load-time pin self-consistency check.
- The nine-leaf assignment block.
- `assertPinnedPreImage`, `assertPostImage` and `diffLeafPaths`.

The nine planned changes are exactly those approved for v6: eyebrow `#bd5600` to `#ba5100`; CTA fill `#f47c20` to `#be5800`; CTA text `#181818` to `#ffffff`; hover `#e26f0d`/`#181818` to `#a64c08`/`#ffffff`; border `solid` 1px `#181818` to style `null`, 0px, `#f47c20`; coupon code weight 800 to 700 and `#b55409` to `#ba5100`. The privacy block, triggers, list and Live are untouched.

## 4. Test evidence (offline, synthetic)

- **Harness:** 272 of 272 passing. Sections: A 7, B 16, C 5, D 40, E 28, F 5, G 62, H 47, I 5, J 43, K 10, L 4.
- **F1 negative control:** the original v6 was run through the same chunked fake network at chunk sizes 2 to 120. It failed at 33 of 119: 7 spurious STOPs and 26 cases where it passed with a wrong privacy fingerprint (silent corruption). v6.1 was correct at every size tested.
- **Static validation:** `node --check` passes. No publish, activate, form-actions, DELETE, POST, PUT, child_process, eval, fetch, `process.env` or other-host references. Exactly one `https.request` site and one PATCH site. The GET sites use only the two allowlisted endpoints.
- **Isolation:** the harness runs the script text inside a `vm` sandbox with an in-memory fake filesystem and fake `https`. It read no `.env`, wrote nothing to disk, and made no network call. The fake filesystem answered the script's `.env` read with a synthetic dummy key.

## 5. Backup and restore procedure (documented only; no restore has been executed)

### 5.1 Backups
- Every dry-run and every apply writes the full GET response of the form to `Review/Backups/` (exclusive create, read-back verified, SHA-256 printed).
- v6.1 labels: `v6.1-dry-run-snapshot` and `pre-cta-be5800-v6.1`. The apply backup is taken from the final pre-PATCH read.
- The file contains full form definitions. It does not contain the API key.
- `Review/Backups/` is now git-ignored (`.gitignore`: `Brands/**/Review/Backups/`). Before adding the rule I verified that **no backup file was tracked or staged**, so nothing was changed in Git tracking.
- Record the pre-PATCH backup's SHA-256 in the authorisation record. Never edit a backup. Keep it until the change is verified and the publication decision is made.

### 5.2 A restore is a change
Per Engineering-Change-Management §8, "rollback is a change and walks this same path". A restore therefore needs its own named approval, is Draft-only, never touches Live, and never publishes.

### 5.3 After an incident, read the exit code
| Exit code | Meaning | Action |
|---|---|---|
| 0 | Applied and verified | Continue to Preview checks |
| 1 | Failed before any write | Nothing was written. Fix the cause and re-review. |
| 2 | **A write may have happened** | **Do not re-run.** Use the diagnostic line in the output. |

For exit code 2, the diagnostic read says one of:
- **Draft UNCHANGED:** no restore is needed. Investigate the cause.
- **Draft EQUALS the planned Draft:** the write applied. Continue to verification, or restore if the result is rejected.
- **Matches NEITHER:** someone else changed it or the server normalised it. **Stop. Do not overwrite.** Compare against the backup leaf by leaf and escalate.

### 5.4 Restore methods, in order of preference
**Method A (preferred, no API write):** an authorised operator restores the nine leaves in the Klaviyo editor on Draft `29241340` only, then previews at 320px, 375px and desktop on both steps and saves without publishing. The pre-change values are:

| Leaf | Restore value |
|---|---|
| Eyebrow colour | `#bd5600` |
| CTA fill / text | `#f47c20` / `#181818` |
| CTA hover bg / text | `#e26f0d` / `#181818` |
| CTA border | solid, 1px, `#181818` |
| Coupon code | weight 800, colour `#b55409` |

**Method B (API, not written, not authorised):** a separate restore script, written and reviewed like v6.1, would be needed. Required properties:
- Draft-only, taking a named backup file plus its SHA-256 as input.
- The same gates as v6.1: token, `--expect-*` fingerprints, script hash, drift checks, Live pin.
- Leaf-scoped reversal of the same nine paths.
- No publish path.

**Do not** replay a whole backup definition blindly. It would overwrite any concurrent editor change, for example the unresolved 29 Oct 01:08 UTC privacy-block save. Restores are leaf-scoped.

### 5.5 Before any apply
Offline check that the most recent dry-run backup parses as JSON, contains both versions, and matches its printed SHA-256.

## 6. Governance tier — **UNRESOLVED (not guessed)**

Evidence:
- `Engineering-Governance.md` §3.1 defines T1 to T4 for changes to **engineering standards**. Its worked classifications (§3.2) all concern standards and templates.
- `Engineering-Change-Management.md` states its scope as "the procedure for changing an engineering standard".
- No document in `Shared/Engineering/` or `Standards/` classifies a **write to a live Klaviyo form's Draft version**. `Standards/klaviyo-contract.md` covers campaign and template draft sync, not forms.
- `CLAUDE.md` §6 rules apply regardless: rule 7 (reviewer ≠ author), rule 10 (credentials), rule 12 (hard stop on a denial), and rule 2 (draft-only, though it is campaign-scoped).
- Governance §2.1 reserves approval of promotion to `Output/` and of activation of a flow or send to the Owner. Publishing a form is analogous but is not explicitly named.

**Therefore the tier is not defined.** The tier, and who approves, must be decided by the Owner. Recommendation, not a determination: until the Owner decides, apply the stricter T3-style controls (a written proposal, an independent human review, Owner approval of a named specific change, and a named rollback). Closing this gap permanently would need a classification added through the normal change process.

## 7. Remaining risks

1. One request of race window remains between the final re-read and the PATCH (Klaviyo has no precondition header).
2. Real API behaviour is unverified here: the `form-versions` metadata read, and Klaviyo's handling of a PATCH whose definition includes Live. The 28 Oct v3, v4 and v5 PATCHes used the same payload shape and left Live's hash unchanged, which supports it but does not prove it.
3. If the server re-normalises the Draft on write, verification fails after the write. The script reports exit code 2 and a diagnostic. This is fail-loud, not silent.
4. The privacy colour gate accepts only hex and `rgb()`. If the editor ever stores another format, the script stops, which is safe but blocks the run.
5. Fingerprints depend on the server's JSON key order. A reorder would cause a spurious stop (safe).
6. The fake network emulates Node's stream semantics but is not the real TLS stack.
7. The tests were written by the author. The independent review of v6.1 is still outstanding.
8. The Draft's 29 Oct save is unexplained, so a concurrent editor is possible.

## 8. Requirements before any dry-run (none requested or granted)

1. A named, independent **human** reviewer confirmed, who reviews the v6.1 hash and signs off.
2. A written authorisation record naming: script and SHA-256, form and Draft, mode (dry-run only), approver, date and expiry. The business approver is proposed as Bruce and is not yet confirmed.
3. Owner decision on the governance tier (section 6).
4. A one-time approval of the exact command through the live permission gate. No reusable rule is added, and nothing is routed around a denial (rule 12).
5. Confirmation of who made the 29 Oct 01:08 UTC save, or an explicit instruction to treat the stored Draft as authoritative.
6. Reading `Brands/RDD/.env` for `RDD_FORMS_API_KEY` is part of the script. It is permitted only inside an authorised run.

Command shape for the authorised runner (not executed, not requested): `node "<path>\RDD-UK3NkL-cta-be5800-coupon-weight700-fix-v6.1.js" --dry-run`, optionally with `--expect-script-sha256=d07e28795541d82f1129877f346046129e619f7d76aac3981f91cfc034e07d98`.
