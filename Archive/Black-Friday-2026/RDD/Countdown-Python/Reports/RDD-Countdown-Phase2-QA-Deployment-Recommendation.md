# RDD Countdown Service — Phase 2 QA Report

**Date:** 15 November 2026  
**Scope:** Countdown arithmetic verification, endpoint testing, email approach evaluation  
**Python:** 3.14.5 | **Flask:** 3.1+ | **Pillow:** 11.1+

---

## 1. Test Results

### Pytest Suite (6/6 PASSED)

| Test | Result | What It Verifies |
|------|--------|-----------------|
| `test_countdown_before_deadline` | PASSED | PNG returned (200, image/png, 600x120) when before deadline |
| `test_countdown_after_deadline` | PASSED | PNG returned when after deadline (expired state) |
| `test_countdown_timezone_aware` | PASSED | DEADLINE has `Australia/Sydney` tzinfo |
| `test_countdown_values_correct` | PASSED | `compute_remaining` returns exact (d, h, m, s) tuple |
| `test_countdown_expired` | PASSED | Returns `None` when past deadline |
| `test_cache_headers` | PASSED | `no-cache, no-store, must-revalidate` + `Pragma: no-cache` |

### Deep Verification (all checks passed)

| Check | Result | Detail |
|-------|--------|--------|
| Deadline value | OK | `2026-12-01 23:59:00+11:00` (Australia/Sydney) |
| Arithmetic: 5d 3h 2m 1s | OK | Returns `(5, 3, 2, 1)` exactly |
| Boundary: at deadline | OK | Returns `None` (expired) |
| Boundary: 1s before | OK | Returns `(0, 0, 0, 1)` |
| Boundary: 1s after | OK | Returns `None` (expired) |
| Cross-timezone (UTC input) | OK | 953,940 total seconds match both computations |
| Flask `/countdown.png` | OK | 200, image/png, 9,120 bytes, 600x120 RGB |
| Cache headers | OK | `no-cache, no-store, must-revalidate` |
| Index route | OK | Returns HTML with countdown.png reference |
| Live countdown | OK | 16d 1h 16m 45s remaining as of test time |

---

## 2. Email Countdown Approach Evaluation

### Option A: Static PNG via Hosted Flask (Current Implementation)

| Criterion | Assessment |
|-----------|-----------|
| **Email client compatibility** | Universal — every client renders `<img>` with PNG |
| **Accuracy** | Image generated at fetch time; accurate to the second when first loaded |
| **Caching impact** | Gmail proxy, Apple Mail Privacy Protection, and Outlook cache the image after first fetch. Subsequent opens show stale values. No workaround. |
| **File size** | ~9 KB per request (tiny) |
| **Privacy** | Self-hosted — no third-party tracking. Only the host server sees the open. |
| **Cost** | $0–5/month on Railway/Render/Cloud Run free tiers |
| **Complexity** | Low — Flask + Pillow, ~180 lines, 6 tests |
| **Expired state** | Shows "OFFER ENDED" when deadline passes |
| **Recommendation** | **RECOMMENDED** — best balance of compatibility, accuracy, and control |

### Option B: Animated GIF Countdown

| Criterion | Assessment |
|-----------|-----------|
| **Email client compatibility** | Good — most clients play GIFs (Outlook desktop shows first frame only) |
| **Accuracy** | Pre-rendered at generation time. Shows a fixed sequence (e.g., 60 seconds of ticking). Cannot adapt to the actual open time. |
| **Caching impact** | Same as PNG — cached after first fetch |
| **File size** | Large — a 60-second GIF at 1fps is 60 frames, typically 500KB–3MB. A 24-hour GIF is impractical. |
| **Privacy** | Same as self-hosted PNG |
| **Cost** | Higher server CPU for generation; same hosting cost |
| **Complexity** | High — frame generation, optimization, and the duration/accuracy tradeoff |
| **Expired state** | Must pre-render the expired frame; cannot dynamically detect expiry |
| **Recommendation** | **NOT RECOMMENDED** — massive file size for minimal accuracy gain; CLAUDE.md GIF rules (hero-only) add friction |

### Option C: Third-Party Countdown Service (Sendtric, CountdownMail, etc.)

| Criterion | Assessment |
|-----------|-----------|
| **Email client compatibility** | Universal (they serve PNG/GIF via their CDN) |
| **Accuracy** | Same as our PNG approach — generated at request time |
| **Caching impact** | Same fundamental limitation |
| **File size** | Small (hosted externally) |
| **Privacy** | **CONCERN** — third-party sees every email open (IP, user agent, open time). Subscriber tracking data leaves FRG control. |
| **Cost** | Free tiers available; paid plans $5–30/month. Vendor lock-in risk. |
| **Complexity** | Very low — embed their URL |
| **Expired state** | Usually handled by the service |
| **Recommendation** | **NOT RECOMMENDED** — privacy concern outweighs convenience. FRG already has the self-hosted solution built. |

### Option D: JavaScript Countdown

| Criterion | Assessment |
|-----------|-----------|
| **Email client compatibility** | **ZERO** — Gmail, Outlook, Apple Mail, Yahoo all strip `<script>` tags |
| **Accuracy** | Would be perfect (real-time ticking) if it worked |
| **Recommendation** | **NOT VIABLE** — JavaScript is universally stripped in email clients. Only works in web-hosted email archives or landing pages. |

### Summary Matrix

| Approach | Compatibility | Accuracy | Size | Privacy | Cost | Verdict |
|----------|:---:|:---:|:---:|:---:|:---:|---------|
| **A. Static PNG (Flask)** | 5/5 | 4/5 | 5/5 | 5/5 | 5/5 | **RECOMMENDED** |
| B. Animated GIF | 3/5 | 2/5 | 1/5 | 5/5 | 4/5 | Not recommended |
| C. Third-party | 5/5 | 4/5 | 5/5 | 2/5 | 3/5 | Not recommended |
| D. JavaScript | 0/5 | 5/5 | 5/5 | 5/5 | 5/5 | Not viable |

---

## 3. Recommendation

**Deploy Option A (Static PNG via hosted Flask endpoint).**

The self-hosted Flask service is already built, tested, and ready. It provides:
- Universal email client compatibility
- Request-time accuracy (correct countdown at first open)
- Tiny payload (~9 KB)
- Full privacy control (no third-party tracking)
- Near-zero hosting cost
- Clean expired state ("OFFER ENDED")

The only inherent limitation — email client image caching — affects every image-based approach equally (Options A, B, and C). No email-safe solution can provide a live-ticking countdown. The written deadline text in the V3 HTML ("Offer ends 1 December 2026 at 11:59 PM AEDT") is the authoritative, always-accurate fallback.

### Deployment recommendation

| Provider | Free tier | HTTPS | Deploy method | Est. monthly cost |
|----------|-----------|-------|---------------|-------------------|
| **Railway** | 500 hours/month | Yes (auto) | Git push | $0 (free tier) |
| **Render** | 750 hours/month | Yes (auto) | Git push | $0 (free tier) |
| **Google Cloud Run** | 2M requests/month | Yes (auto) | Container deploy | $0 (email-open volume) |
| **Fly.io** | 3 shared VMs | Yes (auto) | `flyctl deploy` | $0 (free tier) |

All four provide HTTPS by default, which is required for email image loading (mixed-content blocking).

---

## 4. Known Limitations

1. **Image caching:** Gmail, Outlook, and Apple Mail cache images after first fetch. Repeat opens may show a stale countdown. This is inherent to all image-based email countdown approaches.
2. **Privacy proxies:** Apple Mail Privacy Protection prefetches images before the user opens the email. The countdown shown may already be hours old when the subscriber reads it.
3. **No live ticking:** The countdown is a static snapshot at fetch time. It does not update while the email is open. JavaScript is not available in email.
4. **Font availability:** The service uses Arial Bold on Windows, DejaVu Sans Bold on Linux, with Pillow default as fallback. Font rendering may differ slightly between deployment environments.
5. **Single deadline:** The deadline is hardcoded to 1 Dec 2026 23:59 AEDT. Future campaigns would need a config change or query parameter support.

---

## 5. What Was NOT Done (per brief constraints)

- No cloud accounts created or deployed to
- No Klaviyo campaigns modified
- No ImageKit assets uploaded
- No Lark calendar records changed
- No Git commits or pushes
- No BigCommerce data modified
- No external purchases or subscriptions

---

## 6. Next Steps

1. **User approval** to deploy to one of the recommended hosting providers
2. Uncomment the `<img>` tag in V3 HTML files
3. Replace `YOUR-APPROVED-ENDPOINT` with the actual HTTPS URL
4. Remove the static countdown display and disclaimer text
5. Test in Klaviyo preview send (Gmail, Outlook, Apple Mail rendering)
6. Monitor image caching behavior across clients

---

**Workstream A: COMPLETE**
