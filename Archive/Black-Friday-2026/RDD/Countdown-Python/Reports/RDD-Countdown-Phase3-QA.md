# RDD Countdown Service — Phase 3 QA Report (Animated GIF)

**Date:** 16 November 2026
**Scope:** Animated GIF prototype, local testing only. No deployment, no Klaviyo changes.
**Python:** 3.14.5 · **Flask:** 3.1.3 · **Pillow:** 12.2.0

> **This report does NOT declare the animated countdown production-ready.**
> Local tests passing confirms the arithmetic and the Flask endpoint are
> correct. It does not confirm how Gmail, Apple Mail, or Outlook will
> actually render it for a real subscriber — that requires a live hosted
> endpoint and a real Klaviyo preview/test send, neither of which has
> happened yet (see §6, Blockers).

---

## 1. What was built

- `compute_remaining_from_seconds()` / `remaining_to_total_seconds()` — pure
  arithmetic helpers, refactored out of the existing `compute_remaining()`
  so frame-stepping doesn't need wall-clock access.
- `compute_frame_sequence(now, num_frames, frame_interval_seconds)` — returns
  the list of `(d,h,m,s)` tuples (or `None` once expired) for each frame,
  testable independently of image rendering.
- `generate_countdown_frames()` / `render_countdown_gif()` — renders the
  frame sequence to PIL images and saves as an animated GIF
  (`save_all=True`, `loop=1`, `optimize=True`).
- New route `/countdown.gif` — same no-cache headers as the existing
  `/countdown.png`, same error-fallback pattern (renders a 2-frame
  "IMAGE ERROR" GIF instead of a broken image on exception).
- New route `/health` — liveness check for future uptime monitoring.
- `debug` flag on `app.run()` now defaults to **off**, opt-in via
  `FLASK_DEBUG=1`, so a forgotten `py app.py` on a public host can't expose
  the Werkzeug debugger. `PORT` is now read from the environment (hosting
  platforms inject this).
- `Procfile` + `gunicorn` added to `requirements.txt` for production
  serving (Linux-only; does not run on this Windows dev machine — local
  testing still uses `py app.py` / `py -m pytest`).
- `deep_verify_phase3.py` — standalone script mirroring the Phase 2
  `deep_verify.py` pattern, extended to the GIF endpoint.

## 2. Test Results

### Pytest Suite (16/16 PASSED)

| Test | Result |
|------|--------|
| 6 existing Phase 1/2 tests (PNG, arithmetic, cache headers) | PASSED — unchanged, no regressions |
| `test_frame_sequence_decreases_monotonically` | PASSED |
| `test_frame_sequence_crosses_expiry` | PASSED |
| `test_frame_sequence_already_expired_at_generation` | PASSED |
| `test_frame_sequence_never_negative` | PASSED |
| `test_generate_countdown_frames_are_images` | PASSED |
| `test_gif_endpoint_before_deadline` | PASSED |
| `test_gif_endpoint_after_deadline` | PASSED (see note below) |
| `test_gif_cache_headers` | PASSED |
| `test_health_endpoint` | PASSED |
| `test_gif_file_size_reasonable` (<1MB) | PASSED |

**Note on `test_gif_endpoint_after_deadline`:** when the countdown is already
expired at generation time, every frame renders identically ("OFFER ENDED"),
and Pillow's GIF optimizer legitimately collapses them to a single stored
frame (`n_frames == 1`) rather than storing duplicates. This was initially
written to assert `n_frames >= 2` and failed; the assertion was corrected
to `>= 1` because a static, non-animating expired state is the *correct*
behavior, not a defect.

### `deep_verify_phase3.py` — all checks passed

Frame-sequence arithmetic, expiry-crossing mid-animation, already-expired
generation, no-negative-values, Flask GIF endpoint, and a live (real
wall-clock) sample — all verified. See script output for exact numbers.

### Real sample generated

`example-countdown.gif` — 30 frames, 1 fps, generated at actual current
time (16 Nov 2026). **91,906 bytes (89.8 KB)** for this run; a separate
live sample via the Flask test client measured 79,230 bytes (77.4 KB) for
the same 30-frame/1fps configuration — size varies slightly by the exact
digits rendered (different digit glyphs compress slightly differently
under GIF's palette encoding).

## 3. Exact Sydney deadline

Unchanged from Phase 1/2: `2026-12-01 23:59:00+11:00` (`Australia/Sydney`,
AEDT). Verified identical in `DEADLINE` constant and re-confirmed via
`deep_verify_phase3.py` §1.

## 4. Countdown is not falsely described as live

- The in-code docstring on `render_countdown_gif()` states explicitly that
  it animates for `num_frames * frame_interval_seconds` seconds after
  first load, then holds — it does not continue ticking in real time.
- `RDD-BlackFriday-Weekly-Customers-V3-GIF-READY.html` (repo:
  `Brands/RDD/Campaigns/Black-Friday-2026/Draft/`) labels the image
  "Animated preview — ticks down for ~30 seconds after the email loads,
  then holds. Does not continue updating in real time," directly under the
  image, in addition to the always-present written deadline text.
- The placeholder `src` is `https://NOT-YET-DEPLOYED.invalid/countdown.gif`
  — a syntactically valid but intentionally non-resolving host (`.invalid`
  is reserved by RFC 2606 for exactly this purpose), so the file cannot be
  mistaken for a live reference if someone forgets the "NOT LIVE" comments.

## 5. Technical limitations (realistic, not best-case)

| Client | Behavior |
|--------|----------|
| **Gmail (web/mobile)** | Supports animated GIF. Image proxy caches after first fetch — repeat opens may replay the same (now stale) 30-second sequence rather than a fresh one. |
| **Apple Mail / iPhone** | Supports animated GIF, but Apple Mail Privacy Protection preloads images via Apple's proxy *before* the user opens the email — the animation the user actually sees may already reflect a countdown that started minutes or hours before they looked at it. |
| **Outlook (desktop)** | **Does not animate GIFs.** Shows the first frame only, permanently — functionally identical to the static PNG for these users, except the GIF is ~9x larger for no visual benefit. |
| **Outlook.com / mobile** | Proxy-cached like Gmail. |
| **Caching / repeated opens** | Every image-based approach (PNG and GIF alike) is subject to this. There is no email-safe way around it — JavaScript is stripped by every major client, so a truly live countdown is not achievable in email. |
| **Image quality** | 600×120, P-mode (palette) GIF. At this simple, mostly-solid-color design, palette quantization produces no visible banding in manual inspection of `example-countdown.gif`. |
| **Size** | ~80–90 KB for 30 frames @ 1fps — far smaller than the Phase 2 QA report's worst-case estimate (300–500 KB), because this design (solid blocks of color + text, no gradients/photos) compresses unusually well under GIF's palette encoding. Still ~9x the 9 KB static PNG. |
| **Server-side vs client-side** | Confirmed: this is a pre-rendered sequence computed once per HTTP request, not a live connection. No websocket, no polling, no JS — compatible with every email client's security model, but bounded by the tradeoffs above. |

**None of the above has been verified in an actual Gmail/Apple Mail/Outlook
inbox.** This table is written from documented, well-known client behavior
(GIF animation support, Outlook's Word rendering engine not animating GIFs,
Apple Mail Privacy Protection's documented preloading) — not from a live
test, because no public endpoint exists yet to test against.

## 6. What genuinely blocks a real test

1. **Public HTTPS hosting is required.** Klaviyo and every email client
   fetch images over the public internet; a `localhost` URL is unusable
   and per CLAUDE.md §12 must never appear in final HTML. No hosting has
   been deployed (see `HOSTING-PHASE3.md` — configuration prepared, not
   executed, pending approval).
2. Once hosted, the real HTTPS URL must be verified live (HTTP 200,
   correct `Content-Type: image/gif`) before it replaces the placeholder
   in `RDD-BlackFriday-Weekly-Customers-V3-GIF-READY.html`.
3. Only after that can a genuine Klaviyo preview/test send confirm actual
   Gmail/Apple Mail/Outlook rendering — this has not happened.

## 7. What was NOT done (per brief constraints)

- No cloud account created or deployed to.
- No Klaviyo campaign or template modified (`Xnk5hH` / `01M7GXPDVHBZ8K4N9HCKMRWVH5` untouched).
- No ImageKit assets uploaded.
- No Lark calendar records changed.
- No Git commits or pushes.
- No BigCommerce data modified.
- No external purchases or paid subscriptions.
