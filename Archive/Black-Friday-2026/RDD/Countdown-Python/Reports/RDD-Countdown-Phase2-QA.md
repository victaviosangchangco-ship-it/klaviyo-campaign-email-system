# RDD Countdown — Phase 2 QA Report

**Date:** 15 November 2026  
**Python:** 3.14.5 · **Flask:** 3.1.3 · **Pillow:** 12.2.0  
**Scope:** Local testing, approach evaluation, and hosting recommendation only. No deployment made.

---

## 1. Flask Service Testing

| Check | Result | Detail |
|-------|--------|--------|
| Existing test suite (6 tests) | **PASS** | `pytest test_countdown.py -v` — 6/6 passed in 1.14s |
| Flask startup | **PASS** | `py app.py` → listening on port 5000, no errors |
| HTTP endpoint `GET /countdown.png` | **PASS** | HTTP 200, Content-Type `image/png` |
| PNG validity | **PASS** | Bytes begin `\x89PNG\r\n\x1a\n` (valid PNG signature) |
| Image dimensions | **PASS** | 600 × 120 px, RGB mode |
| Image file size | **PASS** | ~9.3 KB per request (well within email limits) |

## 2. Countdown Arithmetic Tests

All timestamps in `Australia/Sydney` (AEDT, UTC+11). Deadline: **1 December 2026, 23:59:00 AEDT**.

| Scenario | Input (AEDT) | Expected | Actual | Result |
|----------|-------------|----------|--------|--------|
| 5 days before | Nov 26 23:59:00 | (5, 0, 0, 0) | (5, 0, 0, 0) | **PASS** |
| 3 hours before | Dec 1 20:59:00 | (0, 3, 0, 0) | (0, 3, 0, 0) | **PASS** |
| 1 minute before | Dec 1 23:58:00 | (0, 0, 1, 0) | (0, 0, 1, 0) | **PASS** |
| 1 second before | Dec 1 23:58:59 | (0, 0, 0, 1) | (0, 0, 0, 1) | **PASS** |
| Exact deadline | Dec 1 23:59:00 | None (expired) | None | **PASS** |
| 1 second after | Dec 1 23:59:01 | None (expired) | None | **PASS** |

No negative countdown values were produced in any scenario.

## 3. Expired State

When `compute_remaining()` returns `None`, the image renders **"OFFER ENDED"** centered in white on a charcoal background. Verified via the `test_countdown_after_deadline` test and direct `compute_remaining` calls at/after the deadline.

## 4. Dynamic Behavior Verification

| Check | Result | Detail |
|-------|--------|--------|
| Fresh `datetime.now()` each request | **PASS** | Line 153: `datetime.datetime.now(tz=ZoneInfo("Australia/Sydney"))` called inside the route handler |
| No caching middleware | **PASS** | No `lru_cache`, `functools.cache`, `@cache`, or Flask-Caching present |
| Anti-cache response headers | **PASS** | `Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache`, `Expires: 0` |
| Two requests 2s apart produce different bytes | **PASS** | Image data differs because the seconds remaining differ |

**Classification:** This is a **server-generated dynamic image** (Type 2).

- **Not Type 1 (static):** The image is computed fresh on every request, not served from a file.
- **Not Type 3 (JS-animated):** The PNG does not animate inside an already-open email. It shows the countdown as of the moment the server received the request. Email clients do not re-request the image while the email is displayed.

## 5. Email-Compatible Countdown Approach Comparison

### Option 1 — Current Python Dynamic PNG (this service)

| Attribute | Assessment |
|-----------|------------|
| **How it works** | Flask generates a fresh 600×120 PNG with the actual remaining time on every HTTP request |
| **Accuracy** | Accurate to the second *at the moment the email client fetches the image* |
| **Gmail** | Gmail's image proxy caches images. First open gets an accurate countdown. Subsequent opens within ~24 hours may show the cached (stale) value. The proxy re-fetches periodically but on its own schedule |
| **Apple Mail** | Apple Mail Privacy Protection preloads images via Apple's proxy before the user opens the email. The countdown shown reflects the preload time, not the actual open time. Could be hours off |
| **Outlook (desktop)** | Blocks remote images by default. User must click "Download pictures" to see the countdown at all. Once loaded, shows the accurate value at that moment |
| **Outlook.com / Outlook mobile** | Loads images automatically. Behaves like Gmail (proxy-cached) |
| **File size** | ~9 KB per request. Negligible |
| **Hosting cost** | $0–5/month (Railway free tier, Render free tier, Cloud Run pay-per-request) |
| **Complexity** | Low. One Python file, two dependencies, standard HTTPS deployment |
| **Branding** | Full control — RDD orange, charcoal, exact fonts and spacing |
| **Limitations** | Does not tick while email is open. Subject to proxy caching. Countdown shown may be minutes to hours stale |

### Option 2 — Python-Generated Animated GIF

| Attribute | Assessment |
|-----------|------------|
| **How it works** | Server generates an animated GIF with N frames, each showing the countdown 1 second later. Starts from the actual remaining time at request time |
| **Theoretical advantage** | The GIF visually "ticks" for up to N seconds after loading, giving the appearance of a live countdown |
| **Gmail** | Supports animated GIFs. The countdown ticks for the duration of the animation (e.g., 45–60 seconds), then either freezes on the last frame or loops (showing inaccurate values). Gmail proxy may cache the GIF, making subsequent opens show stale start times |
| **Apple Mail** | Supports animated GIFs. Same proxy/preload caveats as PNG above |
| **Outlook desktop** | **Does NOT animate GIFs.** Shows the first frame only — so it degrades to exactly the same behavior as Option 1 (a static countdown image). This is a hard platform limitation |
| **File size** | ~200–400 KB for 45 frames (45 seconds of animation). Grows linearly with frame count. 60 frames ≈ 300–500 KB. Acceptable but 30–50× larger than the PNG |
| **Generation time** | ~0.5–2 seconds per request on a small server (Pillow renders each frame). Higher server CPU cost |
| **Expired state** | Can show "OFFER ENDED" on all frames, or a single static frame |
| **Branding** | Full control, same as PNG |
| **Complexity** | Medium. Same hosting, but image generation is more complex. GIF color palette limited to 256 colors (may slightly reduce visual quality vs PNG) |
| **Limitations** | Outlook doesn't animate. Loops show inaccurate values. Larger file. Higher server load. After the animation ends, the countdown is frozen and wrong |

**Feasibility verdict:** Buildable in a few hours using the existing Pillow setup. Worth considering if Gmail/Apple Mail visual impact is a priority, but Outlook's non-animation makes it a partial solution at best.

### Option 3 — Hosted Email Countdown Providers

Examples: Sendtric (free), CountdownMail, Mailtimers, Countdownmail.com, MotionMail.

| Attribute | Assessment |
|-----------|------------|
| **How it works** | Paste a URL with your deadline into an `<img>` tag. The provider generates an animated GIF server-side |
| **Gmail / Apple Mail** | Same animated-GIF behavior as Option 2 (ticks for a duration, then freezes or loops) |
| **Outlook desktop** | Same limitation — shows first frame only (no animation) |
| **Branding** | Limited. Most free tiers offer basic customization (colors, fonts). Exact RDD brand match may not be possible without a paid tier |
| **Privacy** | The provider sees every email open (IP address, open time, user agent). This is a third-party tracking pixel in your email. Evaluate against FRG privacy policy and Australian Privacy Act obligations |
| **Reliability** | External dependency. If the provider has an outage, your countdown shows a broken image in every email |
| **Cost** | Free tiers available (Sendtric). Paid tiers $5–30/month for branding and analytics |
| **Complexity** | Very low — copy-paste an `<img>` tag. No hosting, no code |
| **Limitations** | Same Outlook limitation. Less brand control. Third-party data exposure. Dependency risk |

### Option 4 — JavaScript Countdown

| Attribute | Assessment |
|-----------|------------|
| **How it works** | `<script>` tag with `setInterval()` updates DOM elements every second |
| **Web pages** | Works perfectly. The standard approach for website countdown timers |
| **Gmail** | **Strips all `<script>` tags.** The countdown never runs. The user sees nothing or a broken fallback |
| **Apple Mail** | **Strips all `<script>` tags.** Same result |
| **Outlook** | **Strips all `<script>` tags** and renders in Word's HTML engine, which has no JavaScript support at all |
| **Klaviyo** | Klaviyo does not inject or execute JavaScript in email templates |
| **Verdict** | **Not viable for email.** Suitable only for web landing pages and local browser previews |

### Summary Comparison

| Criterion | PNG (Option 1) | Animated GIF (Option 2) | Hosted Provider (Option 3) | JavaScript (Option 4) |
|-----------|:-:|:-:|:-:|:-:|
| Gmail support | Accurate on first open | Ticks ~45–60s, then stale | Ticks ~45–60s, then stale | **NO** |
| Apple Mail support | Subject to preload | Subject to preload | Subject to preload | **NO** |
| Outlook desktop | Shows on click | **First frame only** | **First frame only** | **NO** |
| File size | ~9 KB | ~300–500 KB | ~200–400 KB | N/A |
| Branding control | Full | Full | Limited | N/A |
| Privacy | Self-hosted | Self-hosted | Third-party tracking | N/A |
| Hosting cost | $0–5/mo | $0–5/mo | $0–30/mo | $0 |
| Setup complexity | Low | Medium | Very low | N/A |
| Server load | Minimal | Higher (multi-frame) | None | None |
| Expired state handling | "OFFER ENDED" | "OFFER ENDED" | Varies by provider | N/A |

## 6. Recommendation for Bruce

**Primary recommendation: Deploy Option 1 (current Python PNG) as the production countdown.**

Rationale:
1. **It works now.** All tests pass. The image is clean, branded, and accurate.
2. **Outlook reality.** Since Outlook desktop (a significant portion of B2B email opens, and RDD's audience includes procurement/office buyers) doesn't animate GIFs anyway, the animated GIF's advantage only applies to Gmail and Apple Mail — where proxy caching already limits accuracy regardless.
3. **Simplest to host and maintain.** One file, two dependencies, $0/month on Railway or Render free tier.
4. **Full brand control.** No third-party dependency or privacy exposure.
5. **The written deadline fallback in the email HTML is always accurate.** The dynamic image is a visual enhancement. Customers who don't load images (Outlook default, privacy-conscious users) still see "Offer ends 1 December 2026 at 11:59 PM AEDT."

**Optional enhancement:** If Bruce wants the visual ticking effect for Gmail/Apple Mail users, build the animated GIF variant (Option 2) as a secondary enhancement — but deploy the PNG first as the production baseline.

**Not recommended:** Hosted providers (privacy, branding, dependency) or JavaScript (doesn't work in email).

## 7. Proposed Hosting

| Provider | Tier | Cost | HTTPS | Cold start | Deploy method |
|----------|------|------|-------|------------|---------------|
| **Railway.app** (recommended) | Free | $0/mo | Included | None (always on) | Git push |
| Render.com | Free | $0/mo | Included | ~30s spin-up on free tier | Git push |
| Google Cloud Run | Pay-per-request | ~$0/mo at email volumes | Included | ~1–3s cold start | Container deploy |
| Fly.io | Free | $0/mo | Included | Minimal | `fly deploy` |

**Recommended:** Railway.app — no cold start (the image loads immediately when a subscriber opens the email), free tier sufficient for email-open volumes, automatic HTTPS, and one-command deploy.

## 8. Remaining Steps Before Production

| Step | Status | Owner |
|------|--------|-------|
| Bruce approves countdown design | **REQUIRES APPROVAL** | Bruce |
| Choose hosting provider | **REQUIRES APPROVAL** | Bruce / Vic |
| Deploy Flask app to chosen host | **NOT STARTED** | Vic |
| Verify HTTPS endpoint returns valid image | **NOT STARTED** | Vic |
| Uncomment `<img>` tag in V3 HTML, set real URL | **NOT STARTED** | Vic |
| Remove static countdown display and disclaimer | **NOT STARTED** | Vic |
| Test in Klaviyo preview | **NOT STARTED** | Vic |
| Test in Gmail (web + mobile) | **NOT STARTED** | Vic |
| Test in Apple Mail (desktop + iPhone) | **NOT STARTED** | Vic |
| Test in Outlook desktop (image-blocked and allowed) | **NOT STARTED** | Vic |
| Confirm expired "OFFER ENDED" state post-Dec 1 | **NOT STARTED** | Vic |

---

**No deployment, external account creation, V3 HTML modification, or Klaviyo changes were made during this testing phase.**
