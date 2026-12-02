# RDD Black Friday V3 — Countdown QA Report

**Date:** 15 November 2026
**Scope:** Countdown redesign + Python dynamic timer prototype (local only)

---

## 1. What Works

### V3 HTML Previews (both Customers and Subscribers)
- **Hero and countdown separated:** 20px white spacer cleanly divides the hero banner from the new standalone countdown panel.
- **Countdown panel design:** Charcoal (#2a2e34) rounded panel with RDD orange (#f47c20) heading, white numbers in dark (#1a1a1a) rounded boxes, gray labels, colon separators. Four units: DAYS, HOURS, MINUTES, SECONDS.
- **Written deadline present:** "Offer ends 1 December 2026 at 11:59 PM AEDT" shown as accessible fallback text.
- **Static preview disclaimer:** Italic text explicitly states "Static preview — a live countdown requires a hosted image endpoint."
- **Dynamic image integration ready:** Commented-out `<img>` tag with `YOUR-APPROVED-ENDPOINT` placeholder and integration notes. No localhost URL in the email HTML.
- **No JavaScript used in the email.**
- **No looping GIF simulating a countdown.**
- **Mobile responsive:** Uses existing `cd-box` and `cd-num` mobile classes (font-size scales down at 600px breakpoint, padding adjusts).
- **Existing content preserved:** Header, hero banner (ImageKit URL unchanged), desk bundle promo, 4 desks, 10 BF products, 10 weekly recommendations, CTA bridge, trust strip, footer — all identical to V2.
- **Draft version bumped** to v3 in internal comments.

### Python Countdown Service
- **Timezone-aware:** Uses `zoneinfo.ZoneInfo("Australia/Sydney")` — handles AEDT/AEST transitions correctly.
- **Deadline:** 1 December 2026, 23:59:00 Australia/Sydney (fixed, not configurable by query parameter).
- **Image generation:** 600x120 PNG, charcoal background, RDD orange header, white numbers, gray labels/separators, footer deadline text. Matches the email's visual language.
- **Expired state:** Shows "OFFER ENDED" centered in white when the deadline has passed.
- **No-cache headers:** `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, `Expires: 0`.
- **Error handling:** Returns a 500 error image (not a stack trace) if rendering fails.
- **Font fallback:** Tries Windows Arial Bold → DejaVu Sans Bold → Pillow default.
- **Dependencies:** Flask + Pillow only. No paid services.
- **Tests:** 6/6 passed (timezone, arithmetic, expired state, image dimensions, cache headers).
- **Example image generated:** `example-countdown.png` (600x120 PNG, visually verified).

## 2. What Is Simulated / Local-Only

| Item | Status | Detail |
|------|--------|--------|
| Static countdown numbers (16d:23h:59m:00s) | **Placeholder** | Visual QA values only. Real values come from the Python service at request time. |
| Dynamic `<img>` tag in V3 HTML | **Commented out** | Ready to uncomment when a public HTTPS endpoint URL is available. |
| Python service | **Local only** | Runs on `localhost:5000`. Not deployed to any public server. |
| Email client rendering | **Not tested** | Gmail, Outlook, Apple Mail rendering requires a real send or Klaviyo preview import, neither of which was done. |

## 3. What Remains Blocked / Requires Approval

### Deployment (requires explicit approval per brief Section 8)
- **No cloud account has been created.** No hosting service has been purchased or deployed to.
- **Recommended option:** Railway.app or Render.com (both have free tiers with HTTPS, simple Git deploy). Estimated operational cost: $0–5/month for low traffic. Google Cloud Run is another option at ~$0/month for email-open-volume traffic.
- **Once deployed:** Uncomment the `<img>` tag in V3 HTML, replace `YOUR-APPROVED-ENDPOINT` with the actual HTTPS URL, and remove the static countdown display and disclaimer.

### Email client testing
- **Desktop Chrome visual QA:** Not completed in this session (local server startup was blocked by auto-mode permissions). **You can verify by opening the V3 files directly in Chrome** — just double-click them on your Desktop.
- **390px mobile QA:** Same — open in Chrome DevTools responsive mode at 390px width.
- **Gmail/Outlook/Apple Mail:** Requires either Klaviyo preview send or Litmus/Email on Acid. The countdown's table-based layout uses only email-safe constructs (no CSS Grid, no flexbox, no JavaScript), so compatibility risk is low.

### Campaign integration
- No Klaviyo campaigns were modified.
- No ImageKit assets were uploaded.
- No Lark calendar records were changed.
- No Git commits or pushes were made.
- No BigCommerce data was modified.

## 4. V2 Originals — Verification

| File | Location | Status |
|------|----------|--------|
| `RDD-BlackFriday-Weekly-Customers-V2.html` | `C:\Users\Win11\Desktop\` | **Unchanged** (498 lines, contains "Black Friday Deadline") |
| `RDD-BlackFriday-Weekly-Subscribers-V2.html` | `C:\Users\Win11\Desktop\FRG Black Friday Campaign Previews\Revise\` | **Unchanged** (498 lines, contains "Black Friday Deadline") |

## 5. Important Caveat About Dynamic Email Countdown

The Python service generates a fresh image **at request time** — meaning the countdown shown is accurate to the moment the email client fetches the image. However:

- **Email clients cache images.** Gmail, Outlook, and Apple Mail may cache the image after the first open. Subsequent opens may show a stale countdown.
- **Privacy proxies prefetch.** Apple Mail Privacy Protection and Gmail's image proxy fetch images before the user opens the email, so the "open time" image may already be hours old.
- **The timer does not tick inside an already-open email.** There is no JavaScript in the email to update it live.

The written deadline text ("Offer ends 1 December 2026 at 11:59 PM AEDT") serves as the authoritative, always-accurate fallback. The dynamic image is a visual enhancement, not a replacement.

---

**Next step:** Open both V3 files in Chrome to visually confirm the countdown panel. If approved, deploy the Python service and update the HTML image source.
