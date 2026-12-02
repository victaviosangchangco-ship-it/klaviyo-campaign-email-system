# RDD Welcome 10% Popup — Redesign v2: Gap Analysis, Accessibility Trade-offs and Implementation Plan

**Date:** 29 October 2026
**Approved reference:** `Draft/Form-Designs/RDD-Welcome10-Popup-Redesign-v2.html` (approved by the user as the FINAL visual reference)
**Target:** form `UK3NkL` · Draft `29241340` · Live `29272589` · list `SgePwp`
**State: ANALYSIS ONLY. Nothing was changed, executed, deployed, restored or published.** Only read-only Klaviyo calls were made (version metadata and image metadata). The Draft's `updated_at` is still 2026-10-29T01:08:56Z, so my last full read remains current.

## 1. Headline conclusions

1. **v6.1 must not be executed for this goal.** It changes nine leaves (colours, border, coupon weight). The approved v2 also differs from the Draft in logo size, vertical spacing, CTA font size, mobile type sizes, popup width, close button, and (if followed literally) the consent text. v6.1's output would not match the reference. The goal needs a **new, larger allowlist, so a new script (v6.2), new pins, new tests and a new review**. v6 and v6.1 stay untouched.
2. **The approved v2 fails WCAG AA in six places as drawn** (section 3). It cannot be applied literally without a conscious, recorded accessibility exception. I have not substituted anything. The closest accessible alternative is `#be5800` with white text. It is within about 1 ΔE of the best possible passing colour, so the appearance stays as close to bright orange as AA permits.
3. **v2 is a Main-step design only.** It has no Success Step. The Success Step is therefore driven by your instructions and the tested coupon hardening, which already fits at every width tested and is already centred within the measured text box.
4. **Several v2 details cannot be reproduced in Klaviyo's form model** (section 4, group D), because it has one padding value for all devices, no divider element, and no input border thickness.

## 2. Exact differences: approved v2 versus the current Draft

Current values come from the 29 Oct full read of the Draft. "Planned (v6.1)" shows what the existing v6.1 would do, to make the overlap clear.

### Group A: matches v2 already (no change)
Accent bar (4px, `#f47c20` to `#f9a825`) · overlay `rgba(20,20,20,0.55)` · popup radius 10 · eyebrow text and typography (10px/700/2.5px uppercase) · headline 30px/800/1.15 `#24272a` with margin-bottom 12 · intro 15px `#65686a` line-height 1.55 · email field height 50, radius 6, border `#e5e5e5`, font 15, text `#24272a` · CTA height 50, radius 6, weight 700 · side padding 36px · logo block padding 20 top / 14 bottom · all copy (headline, description, button label, placeholder) · list, triggers and submit behaviour.

### Group B: differences that are representable (new leaves required beyond the nine)
| # | Element | Draft now | v2 | Needed change |
|---|---|---|---|---|
| B1 | Logo image block `…3` width | 180px | **33px tall** (about 106 to 132px wide depending on the image's aspect) | `styles.width` 180 to about 106 to 132. **Exact value needs the logo's true aspect ratio**, which neither the image metadata nor the repo gives. The popup logo (`588d1f23…`) is a different asset from the 132x33 email header logo. Confirm in the Klaviyo editor. |
| B2 | Eyebrow block top padding | 10 | content top padding 36 after a 14px logo bar | `styles.padding.top` 10 to 37 |
| B3 | Email block top padding (intro to field gap) | 16 | 24 | `styles.padding.top` 16 to 24 |
| B4 | CTA block top padding (field to button gap) | 12 | 14 | `styles.padding.top` 12 to 14 |
| B5 | CTA font size | 16 | 15 | `text_styles.font_size` 16 to 15 |
| B6 | Form bottom padding | 36 | content bottom 28 | `styles.padding.bottom` 36 to 28 (also affects the Success Step) |
| B7 | Mobile headline / intro size | 30px / 15px on every device | 26px / 14px on mobile | Change the eyebrow block's inline CSS to `font-size:30px;font-size:clamp(26px,…,30px)` for the headline (and 14 to 15px for the intro). This **changes pinned leaf 1 beyond the colour**. |

### Group C: optional or conditional (need your decision)
| # | Element | Draft now | v2 | Note |
|---|---|---|---|---|
| C1 | Placeholder colour | `#999999` (2.85:1, below AA) | the browser default, about `#757575` (4.61:1, passes) | Matching v2's real rendering also fixes AA. Two properties (the block's `placeholder_text_styles` and the form's `placeholder_color`). |
| C2 | Close button | 20px, 8px offset, stroke 2 | 28px, 12px offset, stroke 2.2 | `styles.close_button.size` and `margin`. Stroke 2.2 may not be representable. |
| C3 | Popup width | `width:"medium"` (pixel value unverified) | 420px | Likely `custom_width` 420. The width enum and semantics must be verified in the editor. Coupon fit is unaffected, because the coupon box is capped at 260px. |
| C4 | Coupon ink centring | box spare space equal left and right; the code's ink sits about 1px left of centre because the last letter-spacing is trailing | "centre perfectly" | Optional: add `padding-left` equal to the letter-spacing. This changes the coupon string, so it needs a new pin. |

### Group D: v2 details that cannot be reproduced (proposed deviations)
| # | v2 detail | Why | Proposal |
|---|---|---|---|
| D1 | 1px `#f0f0f0` divider under the logo | There is no divider property. It would need a new custom-HTML row, which changes the pinned block inventory. | **Omit.** It is a near-invisible hairline (about 1.1:1). |
| D2 | Mobile-specific padding 22 / logo 28px / intro margins | Klaviyo has one padding value and one image width for all devices. | Accept the desktop values on mobile, except fonts via `clamp()` (B7). Custom CSS media queries exist as a field but are unverified and structural. |
| D3 | Input border 1.5px | No border-thickness property on the email field. | Keep the Klaviyo default. |
| D4 | Consent text 11px, `#999999`, link `#777777` | **Fails AA** (2.85:1 and 4.48:1), and smaller than the Draft. You also asked to preserve the privacy text. | **Keep the stored Draft's privacy block** (14px, `#767676`, link `#595959`, AA-passing). |
| D5 | Drop shadow `0 20px 60px` | Klaviyo's shadow has blur and colour only. | Keep the Draft's shadow. |

### Success Step (not in v2)
Per your instructions: keep the message and `RDDWELCOME10`; coupon code weight 700 with the existing 22px clamp cap and `#ba5100`; dashed `#f47c20` border, cream fill, padding and clamp all preserved. Measured (Edge, Windows), spare space per side, left = right:

| Popup width | Spare per side (weight 700) |
|---|---|
| 320px | 22.1px |
| 375px | 27.3px |
| 540px | 10.5px |
| 320px popup inset 16px (stress) | 6.1px |

No overflow, clipping or wrapping. Option C4 would move the ink about 1px to exact optical centre.

## 3. Accessibility conflict: v2 as drawn

| Element in v2 | Ratio | AA 4.5:1 (3:1 for the button boundary) |
|---|---|---|
| CTA white text on `#f47c20` | **2.71** | FAIL |
| CTA hover white on `#e06a10` | **3.37** | FAIL |
| Eyebrow `#f47c20` on white | **2.71** | FAIL |
| CTA fill `#f47c20` against the white popup (non-text) | **2.71** | FAIL (3:1) |
| Consent `#999999` on white | **2.85** | FAIL |
| Consent link `#777777` on white | **4.48** | FAIL (just) |
| Draft placeholder `#999999` | 2.85 | FAIL (carried over from the Draft) |

No size or weight escape exists: white on `#f47c20` is below even the 3:1 "large text" threshold. Your 28 Oct note records that Klaviyo's own editor raised accessibility alerts on the original, and that they cleared after the accessibility fixes.

### Options (none applied)
| Option | CTA | Contrast | Distance from brand orange (ΔE76) | Notes |
|---|---|---|---|---|
| **A (recommended)** | fill `#be5800`, white text; hover `#a64c08` / white | 4.58 / 5.74 | 17.1 | The v6.1 values. Eyebrow and coupon `#ba5100` (4.92 / 4.67). Within about 1 ΔE of the best possible passing colour. Margin over 4.5 is thin. |
| A' | `#c25400`, white | 4.60 | 16.7 | Practically identical, with a slightly larger margin. Changes the colour you have already reviewed. |
| B | keep `#f47c20`, **`#181818`** text | 6.55 | 0 | Brand-exact orange, but not white text. The button boundary still fails 3:1 against the popup, so it needs a dark border (the v5 approach). |
| C | v2 literally (`#f47c20` / white) | 2.71 | 0 | Fails AA. I won't apply this without your explicit, recorded exception. |

Whichever option you choose, the bright `#f47c20` can stay on the **decorative** elements: the accent bar and the dashed coupon border. These carry no text and are not controls, so the brand recognition is preserved.

## 4. Implementation plan

Nothing below is authorised or started. Each step is gated.

1. **Your decisions** on the items in section 5. Without them I won't change any approved appearance.
2. **Offline visual proof** (no Klaviyo): a side-by-side of approved v2, the current Draft and the proposed result at desktop, mobile and 320px, including the coupon, for your sign-off. It is a mockup, not Klaviyo Preview.
3. **v6.2, a new file, offline only:**
   - A new exact allowlist (the nine v6.1 leaves, modified where needed, plus the group B items and any group C items you choose), with before/after values pinned as literals.
   - All v6.1 protections kept: exact pre-image, Live hard pin, privacy block preserved byte-for-byte, drift fingerprints, planned-hash and script-hash binding, post-PATCH outcome handling, contrast gates read from the Draft.
   - The harness extended for every new leaf, with negative tests.
4. **Independent human review** of the v6.2 hash (reviewer currently unassigned).
5. **Authorisation record** naming script hash, form, Draft, mode and approver (Bruce is proposed and unconfirmed; the governance tier is unresolved; the 29 Oct 01:08 UTC Draft save is unresolved).
6. **Dry-run** with a one-time approval of the exact command through the live permission gate. I review the printed fingerprints, leaf list and contrast lines.
7. **Apply to the Draft only**, with a separate one-time approval. Backup, re-read, drift checks and one PATCH; the script stops if anything differs.
8. **You inspect Klaviyo Preview**: Main step on desktop, mobile and 320px, and the Success Step. This is the first time the real result can be seen.
9. **Publishing is a separate, explicit approval from you.** I won't publish or activate anything.

## 5. Decisions needed

1. **Accessibility option** for CTA, eyebrow and coupon: A (recommended), A', B, or an explicit recorded exception for C.
2. **Consent text**: keep the stored AA-passing privacy block (recommended) or follow v2's 11px grey.
3. **Placeholder** `#999999` to `#757575` (recommended; this matches v2's real rendering and passes AA).
4. **Divider** under the logo: omit (recommended).
5. **Mobile sizes**: use `clamp()` for headline and intro only (recommended); padding and logo stay at the desktop values.
6. **Popup width**: change to 420px (needs verification in the editor) or keep `medium`.
7. **Close button** to 28px / 12px offset: yes or no.
8. **Coupon ink centring** (C4, adds `padding-left` equal to the letter-spacing): yes or no.
9. **Logo width**: confirm the logo's true aspect (or approve setting it in the editor first) so B1 gets an exact value.
