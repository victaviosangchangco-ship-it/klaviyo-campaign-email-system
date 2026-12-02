# RDD Welcome 10% Popup — Alignment and Contrast Fix Review

**Date:** 28 October 2026  
**Form:** `UK3NkL` — `RDD Welcome 10% Popup v4.2`  
**Overall Klaviyo status:** LIVE  
**Scope:** Prepare changes for the existing Draft version only; do not publish or alter Live.

## Verified baseline

Read-only verification through the connected RDD Klaviyo account confirmed:

| Item | Verified value |
|---|---|
| Live version | `29272589` |
| Existing Draft version | `29241340` |
| Coupon | `RDDWELCOME10` |
| Subscriber list | `SgePwp` |
| Triggers | Unidentified profiles + 5-second delay |
| Form type / name | Popup / `RDD Welcome 10% Popup v4.2` |
| A/B test | Disabled |

The Live and Draft definitions were identical before this proposed fix. No Klaviyo write was
performed during this review.

## Existing v2 script review

The scratchpad v2 script must not be run as supplied:

1. It contains a publish phase, which conflicts with this task and project safety rules.
2. It calls the obsolete/incorrect `form-actions/publish` route rather than the current publish-job
   endpoint. Publishing is intentionally absent from the revised artifact regardless.
3. Its Strategy B removes the Live version from the submitted definition. Klaviyo's Update Form
   contract requires every existing version and ID to be returned and forbids adding/removing
   versions.
4. Its Strategy C attempts to PATCH a form-version endpoint that the current official Forms API
   exposes for reads, not version updates.
5. Its post-write QA expects the new Draft CSS in every version, including Live, which contradicts
   Draft-only behavior and would report a false failure.

The revised v3 artifact uses only the documented Update Form pattern: fresh GET, modify the existing
Draft in the full definition, preserve Live byte-for-byte, one PATCH, and one verification GET. It
has no create, publish, unpublish, fallback, or retry operation.

## Reviewed responsive change

Coupon container:

```css
border: 2px dashed #f47c20;
border-radius: 6px;
padding: 12px;
text-align: center;
margin: 0 auto 14px;
max-width: 260px;
background: #fff8f0;
box-sizing: border-box;
```

Coupon code:

```css
font-size: 18px;
font-size: clamp(17px, 5vw, 22px);
font-weight: 800;
letter-spacing: 1px;
letter-spacing: clamp(0.5px, 0.4vw, 2px);
color: #b55409;
display: inline-block;
max-width: 100%;
white-space: nowrap;
```

The first font-size and letter-spacing declarations are fallbacks for browsers that do not support
`clamp()`. The Draft coupon block's side padding changes from 6px to 8px; top/bottom remain 10px.

## Width and centering proof

The 320px calculation includes the form's existing 36px left/right padding, the proposed 8px
left/right block padding, the coupon's 12px padding, and its 2px border. Arial Bold advance widths
for the exact 12-character code are used.

| Viewport | Computed font / spacing | Coupon inner width | Estimated text width | Spare width | Result |
|---:|---:|---:|---:|---:|---|
| 320px | 17px / 1.28px | 204px | 158.93px | 45.07px | Fits |
| 375px | 18.75px / 1.5px | 232px | 176.34px | 55.66px | Fits |
| 768px+ | 22px / 2px | 232px | 209.79px | 22.21px | Fits |

`margin: 0 auto` centers the coupon container. `text-align: center` centers the inline-block coupon
code within it. `white-space: nowrap` prevents an unintended break inside the code. The tightest
case is desktop at the capped 22px size, and it still has 22.21px of horizontal space.

A disposable browser `data:` page was blocked by the browser security policy. That block was not
retried through another browser or protocol; the result above is a deterministic CSS box-model and
font-advance calculation, not a screenshot claim. Final visual confirmation should therefore still
be performed in Klaviyo Preview at 320px before any later publication approval.

## Contrast review

| Text | Before | After | Background | After ratio | WCAG AA normal text |
|---|---|---|---|---:|---|
| Coupon code | `#f47c20` | `#b55409` | `#fff8f0` | 4.706:1 | Pass |
| Coupon code fallback context | `#f47c20` | `#b55409` | `#ffffff` | 4.957:1 | Pass |
| Thank-you fine print | `#999999` | `#767676` | `#ffffff` | 4.542:1 | Pass |
| Main privacy text | `#999999` | `#767676` | `#ffffff` | 4.542:1 | Pass |
| Privacy/default link | `#777777` | `#595959` | `#ffffff` | 7.005:1 | Pass |

The dashed brand-orange border remains `#f47c20`. It is decorative, not text or an interactive
control. The existing main-step orange eyebrow, orange CTA button, and placeholder styling are not
changed because they are outside the reviewed Draft patch and the instruction is to preserve
unrelated settings. A full-form accessibility audit would need to assess those separately.

## Preservation gates in v3

The revised script stops unless it finds exactly one Live version, one Draft version, one coupon
block, list `SgePwp`, the expected triggers, and the expected original CSS. It then verifies:

- The version IDs are exactly Live `29272589` and Draft `29241340`; any drift stops the run.
- Immediately before an authorised PATCH, the fresh GET response is saved to a new timestamped
  JSON file under `Review/Backups/` using exclusive creation, read back, and SHA-256 verified.
- Live is byte-for-byte unchanged during patch construction and after an authorised Draft PATCH.
- Every Draft leaf-level difference is on an explicit allowlist for the two reviewed HTML strings,
  coupon block left/right padding, or rich-text link colour; any unrelated difference stops the run.
- Draft version ID and name are unchanged.
- `RDDWELCOME10` is still present exactly once.
- List routing and triggers are unchanged.
- No form is created or duplicated.
- Overall form status remains LIVE while the separate Draft version receives the edit.
- No publish/unpublish endpoint exists in the script.

## Permitted deployment paths and remaining approval

The installed Klaviyo connector can read this form but currently exposes no Update Form or Publish
Form tool. This capability gap was reported through the connector.

Officially supported alternatives are:

1. **Klaviyo web editor:** an authorised RDD operator edits the existing Draft for `UK3NkL`, applies
   the exact values above, previews at desktop/mobile/320px, and saves without publishing.
2. **Official Forms API Update Form endpoint:** an authorised Production Deploy runner executes the
   reviewed v3 script with `forms:write` access. Klaviyo requires a fresh GET, all existing versions
   and IDs in the full definition, the Live version unchanged, and only the Draft modified.

The v3 script defaults to preview-only. Its PATCH path is gated behind both `--apply-draft` and
`--approval=UK3NkL:draft-only`. That mode was not executed because the prior
Production Deploy denial remains binding. Publishing remains a separate, prohibited action for this
task even after Draft-update approval.

Official references:

- <https://developers.klaviyo.com/en/reference/forms_api_overview>
- <https://developers.klaviyo.com/en/reference/update_form>
- <https://developers.klaviyo.com/en/reference/publish_form>

## Authorised Draft-update execution — 28 October 2026

The exact v3 command was submitted through Codex's normal one-time elevated-command approval flow.
Approval was granted for this command only; no reusable command prefix was requested. The script then
completed successfully.

### Pre-PATCH evidence

| Check | Result |
|---|---|
| Form | `UK3NkL` — `RDD Welcome 10% Popup v4.2` |
| Overall status | LIVE |
| Live version | `29272589` |
| Live SHA-256 before PATCH | `43af6d6a0d04fff31ed1fe9faa1b4b23f248f89ba2773afffe7706ac2de1119e` |
| Draft version | `29241340` |
| Coupon / list | `RDDWELCOME10` / `SgePwp` |
| Triggers | Unidentified profiles + 5-second delay |
| Responsive checks | Passed at 320px, 375px, and 768px+ |
| Intended contrast checks | All at least 4.5:1 |

Fresh backup:

`Review/Backups/RDD-UK3NkL-pre-draft-update-2026-10-28T11-27-01-822Z.json`

- Bytes: `46,094`
- SHA-256: `77597d9de8c7ec74f8769de083339b84317cae8cc36998d773b2a4a11f7df3c3`
- The file was created exclusively, read back, and hash-verified before the PATCH.

### Post-PATCH verification

The script's verification GET passed, followed by an independent read-only Klaviyo connector check:

- Live `29272589` retains the original 26px/3px coupon styling, original colours, and original 6px
  block side padding. This is the expected proof that Live was not updated.
- Draft `29241340` contains the reviewed clamp font/spacing, `#b55409`, `box-sizing:border-box`, 8px
  block side padding, `#767676` fine/privacy text, and `#595959` links.
- Both versions contain `RDDWELCOME10` exactly once.
- Both versions still route to `SgePwp` and retain their original unidentified-profile + 5-second
  delay triggers.
- The form remains LIVE with a separate Draft version.
- No form was created, published, unpublished, activated, or duplicated.

