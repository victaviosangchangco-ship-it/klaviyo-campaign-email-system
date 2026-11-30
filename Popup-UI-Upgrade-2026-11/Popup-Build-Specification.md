# Signup Popup UI Upgrade — Build Specification (RDD / SS / SC)

**Status: BLOCKED for automated Draft creation — see §0. This document is the ready-to-build spec for a human to execute in the Klaviyo Form Builder UI.**

---

## 0. Why this is a spec document, not six live Klaviyo Drafts

Per the project brief, Workstream B's deliverable was six actual unpublished Klaviyo Draft signup forms
(`<BRAND> | Signup Popup | UI Upgrade | Draft A/B`), preferring duplication of the existing live form.

A read-only + one scoped test confirmed, empirically, that **this cannot be done from this session**:

- Klaviyo's public Forms API (`GET /forms/`, `GET /forms/{id}/`) returns only metadata — `form_type`,
  `status`, `name`, `created_at`/`updated_at`. **No field exposes the visual design, copy, images, or
  success-message content.** The actual Form Builder content is not readable OR writable through the
  public API at all, on any revision.
- A real `POST /forms/` attempt (the one write action the brief authorized, scoped to RDD as a canary)
  returned **`404 — "No valid revisions found for method"`** — Klaviyo's own API telling us this resource
  has no supported write method on any revision, not a scope/permission problem. A guessed
  `POST /forms/{id}/clone/` also 404'd (no such endpoint).
- This session also has no browser-automation tool, so the brief's fallback ("use the authorised Klaviyo
  browser interface where possible") isn't something this session can execute either.
- The original live form (`SbF8WM`) was re-verified unchanged after the test (same name, status, timestamp)
  — nothing was touched.

**Per the brief's own instruction** ("If Draft creation is blocked, document the exact limitation and
continue with the remaining safe workstreams. Do not falsely report that Draft forms were created") — no
Draft forms exist yet. What follows is everything a human with Klaviyo UI access needs to build all six
in a few minutes each: exact copy, exact images (already uploaded, verified live URLs below), colours,
and the specific bugs to check for.

**One more honest gap**: because the API can't read the existing live form's actual rendered copy/offer
text (only its name), the exact offer wording/threshold below is inferred from the form's **name**
(e.g. "RDD | Welcome $10 Off") cross-referenced with brand coupon memory, not read directly from the
live design. **Before building, open each live form in the Klaviyo UI and copy its exact current offer
text/code verbatim** — do not retype from memory, and do not change the code or threshold.

---

## 0.1 Exact Klaviyo UI navigation steps (do this once per brand, twice total per brand — Draft A, then Draft B)

This confirms the browser-side steps since this session could not drive Klaviyo's UI directly (§0). Steps
are generic Klaviyo Form Builder navigation as of late 2026 — if a menu label has since moved, the
underlying action (duplicate a form, edit it, keep it unpublished) is what matters, not the exact click path.

1. **Log into the correct brand's own Klaviyo account** — RDD, SS and SC are three separate Klaviyo
   accounts (account IDs `XAUdQX`, `T7SuPP`, `W2Ua5v` respectively, per `03-Brands MD Files/*.md`). Confirm
   the account switcher in the top-left shows the right brand before doing anything — this is the single
   biggest risk of cross-brand mistakes (CLAUDE.md's brand-isolation rule applies here as much as to code).
2. Go to **Signup Forms** in the left sidebar (sometimes listed under "Forms" or inside "Site" /
   "Onsite" depending on the account's nav version).
3. Find the current **live** form by name (RDD: `SbF8WM`/"RDD | Welcome $10 Off | Draft (Nov 2026)";
   SS: `RXjn7g`/"SS | Welcome $20 Off..."; SC: `XbkvVV`/"SC | Welcome $50 Off..."). The status column must
   read **Live** for this to be the right one — do not use any of the older 10%-off forms sitting nearby,
   even if their name looks similar.
4. Open that form's row-level **⋮ (more options)** menu and choose **Duplicate** (or "Clone"/"Make a copy"
   — wording varies by account). This creates a new, automatically-unpublished copy — confirm the new
   copy's status shows **Draft** before doing anything else. If no duplicate option exists in a given
   account, instead open the live form, use **Save as new** / **Save as draft** if offered, or as a last
   resort recreate the steps/fields manually in a brand-new form — but in every case, verify the result is
   Draft status before editing further, and never touch the original form's own row.
5. **Immediately rename** the duplicate to `<BRAND> | Signup Popup | UI Upgrade | Draft A` (exact string,
   §4 checklist) before making any other change, so it's never ambiguous which object is which mid-edit.
6. Open the duplicate in the Form Builder editor. Before changing anything, **note down the destination
   list, consent language, coupon code, and Welcome Flow trigger already present** (these came from the
   live form via duplication and must not change) — screenshot or write them down for your own reference.
7. Apply the Draft A visual changes from §1/§2/§3 below (per brand): headline, spacing, button style,
   bug fixes (SS only), icon reuse if the popup shows trust bullets.
8. Use the editor's own **Preview** (desktop + mobile icons in the toolbar) to check layout — this is safe,
   it does not submit anything or notify a subscriber.
9. Repeat steps 4-8 once more from the same original live form to produce `Draft B` (the image-led
   variation) — duplicate from the ORIGINAL live form again, not from Draft A, so the two variants are
   independent and neither inherits accidental leftover edits from the other.
10. For Draft B's image, upload the file from §5's URL (download it from the URL, then use the Form
    Builder's own image upload) — the Form Builder does not accept a remote URL directly, it needs the
    file uploaded into Klaviyo's own asset library.
11. **Do not click Publish/Activate on either draft.** Leave both at Draft status. Confirm by returning to
    the Signup Forms list and checking both new rows read **Draft**.
12. Repeat the whole procedure for the next brand, re-confirming the account switcher each time.

---

## 1. RDD — Retail Display Direct

**Live baseline to preserve:** form `SbF8WM`, "RDD | Welcome $10 Off | Draft (Nov 2026)", status **live**.
Brand colours: orange `#f47c20`, white, charcoal (per `config/brands/RDD.config.json`).

### Draft A — Improved Direct Offer
- Keep the exact current welcome offer/code from the live form (verify in UI, do not retype from memory).
- Visual: single-column, centered. Larger, bolder headline (orange accent on one key word, not the whole
  line — avoid an all-orange wall of text). Email field and CTA button get more vertical breathing room
  than the current live version. CTA button: solid `#f47c20`, white text, no border, rounded per RDD's
  existing button radius (check `BUTTON_RADIUS` in RDD.config.json — currently unrounded per other
  components; match the site's real button, don't invent a new one).
- Fix any existing visual bug found on manual inspection (none pre-documented for RDD — check close-button
  tap target size and contrast against the background when building).
- Icons: if the popup shows any trust bullet (e.g. "Free shipping" under the form), reuse the SAME hosted
  PNG icons already built for email (`https://ik.imagekit.io/5jjsemhse/rdd/trust-icons/delivery-truck.png`
  etc.) rather than a new emoji or a different icon style — one visual system across email and popup.

### Draft B — Image-Led Promotional Popup
- Split layout: image panel + offer panel (roughly 45/55 or 50/50).
- **Image (real, already hosted, verified HTTP 200):**
  `https://ik.imagekit.io/5jjsemhse/rdd/popup-assets/rdd-popup-variationB-queue-barriers.jpg`
  (900px wide JPEG, a clean crop of RDD's own approved queue-barrier product photography — no baked-in
  text, no AI generation, sourced from an already-approved RDD hero asset).
- Headline: a stronger, benefit-led line distinct from Draft A's wording (e.g. built around "commercial-grade
  displays" / "built for business" — do not invent a product claim not already in `03-Brands MD Files/RDD.md`).
- Same offer/code as Draft A (never a second, different, or "mystery" discount).
- CTA: same solid orange button style as Draft A for visual consistency across variants.

---

## 2. SS — Safety Sector

**Live baseline to preserve:** form `RXjn7g`, "SS | Welcome $20 Off | Draft (Nov 2026)", status **live**.
Brand colours: red `#e11b22`, charcoal, white.

### Known bugs to fix (NOT pre-documented anywhere in the repo — confirmed via fresh inspection required)
The brief names two specific SS popup defects: a **horizontal red line** artifact and a **close-button
alignment/appearance** issue. Neither is described in any existing report or memory file — this session
could not visually inspect the live form (no Forms-design API access, no browser tool), so **the exact
cause is unconfirmed**. On manual inspection in the Klaviyo editor, check specifically for:
- A stray `border-bottom`/`hr`/divider element rendering as an unintended red line (likely a leftover
  section divider styled in the brand accent colour that wasn't meant to be visible, or a 1px border on a
  wrapping container).
- The close ("×") button's positioning (likely absolute-positioned, possibly offset wrong on mobile or
  overlapping other elements) and tap-target size (should be ≥44×44px per §6 of the brief).
Fix both directly when building Draft A/B — do not carry the bug into the new drafts.

### Draft A — Improved Direct Offer
- Keep the exact current $20/$200-tier welcome offer/code (verify in UI).
- Visual: resolve the red-line + close-button bugs above. High-contrast black/white/red per SS's existing
  sharp-corner house style (0 border-radius, per `BUTTON_RADIUS: "0px"` in `config/brands/SS.config.json`
  — do not round SS's buttons, that would break brand consistency).
- Icons (if shown): reuse `https://ik.imagekit.io/5jjsemhse/ss/trust-icons/warranty-shield.png` and/or
  `.../trusted-customers.png` rather than a new icon style.

### Draft B — Image-Led Promotional Popup
- **Image (real, already hosted, verified HTTP 200):**
  `https://ik.imagekit.io/5jjsemhse/ss/popup-assets/ss-popup-variationB-wheel-chock.jpg`
  (a clean crop of SS's own approved industrial wheel-chock product photography, text-free).
- Headline built around workplace-safety authority/trust (SS.md-grounded language only — e.g. leaning on
  the existing "Trusted by 100,000+" / "15+ years" claims already approved in `config/brands/SS.config.json`
  trust block, not a new unverified claim).
- Same offer/code as Draft A. Same red/black/white palette, sharp corners.

---

## 3. SC — SectorCare

**Live baseline to preserve:** form `XbkvVV`, "SC | Welcome $50 Off | Draft (Nov 2026)", status **live**.
Brand colours: slate blue-gray `#465669`, warm cream/off-white/white backgrounds.

### Hard constraints (from the brief, non-negotiable)
- White text on slate blue-gray CTA buttons. **Never** an olive-green or unrelated green button — if the
  live form currently has one, that is exactly the defect to fix.
- Accessible, high-readability typography; avoid aggressive promotional tone (SC is a healthcare/NDIS
  brand — "Easier days start here"-style warmth, not hard-sell urgency).

### Draft A — Improved Direct Offer
- Keep the exact current $50/$1,000-tier welcome offer/code (verify in UI).
- Visual: slate blue-gray CTA with white text (fix if currently green). Warm cream/off-white card
  background, not stark white, per SC's approved palette.
- Icons (if shown): reuse `https://ik.imagekit.io/5jjsemhse/sc/trust-icons/registered-provider.png` and/or
  `.../customer-support.png`.

### Draft B — Image-Led Promotional Popup
- **Image (real, already hosted, verified HTTP 200):**
  `https://ik.imagekit.io/5jjsemhse/sc/popup-assets/sc-popup-variationB-mobility-scooter.jpg`
  (a clean crop of SC's own approved mobility-scooter lifestyle photography — real customer-type model,
  text-free, warm/approachable, consistent with SC's accessible-healthcare tone).
- Headline: approachable, benefit-led (e.g. built around independence/ease, echoing SC's own approved
  "Easier Days Start Here" positioning already used in that source asset) — never a new unverified
  clinical/certification claim.
- Same offer/code as Draft A. Slate blue-gray CTA, white text, no green.

---

## 4. Cross-brand build checklist (apply to all six drafts)

- [ ] Naming: `<BRAND> | Signup Popup | UI Upgrade | Draft A` / `...Draft B` exactly.
- [ ] Created as **unpublished Draft** — never click Activate/Publish.
- [ ] Destination list, consent language, privacy-policy link, coupon code, and Welcome Flow connection
      copied identically from the current live form — do not create a new list, new coupon, or new flow.
- [ ] Same offer and conditions across Draft A and Draft B for a given brand (only the visual design differs).
- [ ] No test submissions against the new drafts that would create a real subscriber/send a real email —
      Klaviyo's "Preview" mode in the Form Builder does not trigger production sends; a live-site test
      submission would. Use Preview only.
- [ ] Responsive check once built, at minimum: 1440×900, 375×667 (iPhone SE), 390×844. See §6 below.

---

## 5. Image asset summary (all verified HTTP 200, `image/jpeg`)

| Brand | File | URL |
|---|---|---|
| RDD | rdd-popup-variationB-queue-barriers.jpg | `https://ik.imagekit.io/5jjsemhse/rdd/popup-assets/rdd-popup-variationB-queue-barriers.jpg` |
| SS | ss-popup-variationB-wheel-chock.jpg | `https://ik.imagekit.io/5jjsemhse/ss/popup-assets/ss-popup-variationB-wheel-chock.jpg` |
| SC | sc-popup-variationB-mobility-scooter.jpg | `https://ik.imagekit.io/5jjsemhse/sc/popup-assets/sc-popup-variationB-mobility-scooter.jpg` |

Each was cropped (not generated) from that brand's own already-approved hero photography to remove
baked-in campaign headline text, so it can carry the popup's own distinct headline without visual conflict.

---

## 6. Desktop/mobile validation — what this session could NOT do

No live form content is readable via API and no browser tool is available in this session, so the
six-breakpoint responsive check the brief requests (1440×900, 1280×800, 768×1024, 375×667, 320×568,
390×844) against the **actual built Drafts** has to happen after a human builds them in the Klaviyo UI,
using the Form Builder's own device preview. This document cannot mark that PASS/FAIL in advance —
doing so would be exactly the "do not claim cross-client rendering success without supporting evidence"
failure mode the brief warns against.
