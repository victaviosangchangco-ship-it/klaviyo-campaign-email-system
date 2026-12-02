# RDD Countdown Service — Phase 4 QA Report (60-Frame Upgrade + Deployment Prep)

**Date:** 16 November 2026
**Scope:** 60-frame GIF upgrade (local), secrets scan, deployment preparation.
**Not yet in scope:** actual Render deployment (blocked on account creation — see main report).

---

## 1. What changed from Phase 3

- `/countdown.gif` now generates **60 frames at 1 fps** (was 30).
- **New route `/countdown-30s.gif`** preserves the original Phase 3 30-frame
  behavior unchanged, as an explicit backup — nothing was deleted.
- `example-countdown.gif` (Phase 3, 30-frame sample) is **untouched**
  (verified by hash). New sample `example-countdown-60s.gif` added alongside it.
- Design constants (`BG_COLOR = #2A2E34`, boxes `#1A1A1A`, `ORANGE =
  #F47C20`, `WHITE`, `LABEL_GRAY = #9A9A9A`) are **unchanged** — the exact
  same `render_countdown_image()` function renders every frame, so visual
  fidelity to the approved V3 design is structurally guaranteed, not just
  asserted.

## 2. Test results: 18/18 PASSED (was 16 in Phase 3)

All Phase 1-3 tests pass unchanged. Two new tests:
- `test_gif_30s_backup_endpoint_still_30_frames` — confirms the backup
  route still produces exactly 30 frames.
- `test_gif_loop_once_not_infinite` — parses the raw GIF bytes for the
  `NETSCAPE2.0` application extension and confirms the encoded loop count
  is non-zero (finite), not infinite. **Important caveat:** this proves the
  *file* doesn't assert infinite looping — it does not prove every email
  client's GIF renderer honors that field. Loop-count compliance is
  inconsistent across renderers industry-wide; whether Gmail/Apple
  Mail/Outlook respect it can only be confirmed by the live inbox test in
  §6 of the main report, not by local file inspection alone.

Existing `test_gif_endpoint_before_deadline` updated to expect 60 frames
(was 30) since that's now the default `/countdown.gif` behavior.

## 3. Measured: file size, frame count, duration, generation time

| Metric | 30-frame (backup) | 60-frame (new default) |
|---|---|---|
| Frames | 30 | 60 |
| Animation duration | ~30s | ~60s |
| File size (sample) | 91,906 bytes (89.8 KB) | 163,409 bytes (159.6 KB) |
| Server generation time (3-run average, via Flask test client) | ~1,403 ms | ~2,458 ms |

For comparison, the static PNG (`/countdown.png`) generates in ~29ms —
the GIF approach is **~50-90x slower to generate**, because every frame
requires a full text-rendering pass (digit glyphs change every frame, so
nothing can be cached/reused between frames).

**This is a real latency cost, not hypothetical.** On a warm server, a
recipient's email client waits ~2.5 seconds for the image data after
requesting `/countdown.gif`, before any network transfer time. Combined
with Render free-tier cold start (an additional ~30-60s if the service has
been idle — see hosting doc), the worst case for a cold, first-of-the-day
open could be 30+ seconds before the countdown image appears at all. The
written deadline text is unaffected by this and always renders immediately
as part of the base email HTML.

## 4. GIF plays once and holds (not looping) — verified at the file level

Confirmed via `test_gif_loop_once_not_infinite`: the encoded NETSCAPE2.0
loop count is finite (non-zero), consistent with Pillow's `loop=1`
parameter. **What this does NOT prove:** whether Gmail, Apple Mail, and
Outlook actually respect that field when rendering. GIF loop-count
compliance varies by renderer; some ignore it and loop the visible frames
indefinitely regardless of the encoded value. This can only be confirmed
by the live, real-inbox test (main report §Phase D/E), not by local file
inspection.

## 5. Credentials / secrets scan

Manually reviewed the full file listing of `RDD-Countdown-Python/`: no
`.env` file, no credential-shaped filename, no hardcoded API key, token, or
password anywhere in `app.py`, `test_countdown.py`, `deep_verify*.py`,
`generate_example.py`, or any `.md` file. The project has no external
service dependency that would require a secret (Flask + Pillow only — no
database, no third-party API calls). Safe to push to a public or private
GitHub repo as-is.

## 6. Sydney deadline / DST handling

Unchanged: `DEADLINE = datetime.datetime(2026, 12, 1, 23, 59, 0,
tzinfo=ZoneInfo("Australia/Sydney"))`. Python's `zoneinfo` resolves
`Australia/Sydney` using the IANA tz database, which already accounts for
Australian DST transitions correctly — 1 December falls within AEDT
(UTC+11), confirmed by the existing Phase 1/2 arithmetic tests and
reconfirmed by the Phase 3 `deep_verify_phase3.py` live sample. No new DST
edge case was introduced by the 60-frame change (DST only affects *which*
UTC offset `Australia/Sydney` resolves to at a given date — the countdown
arithmetic itself is offset-agnostic since it always diffs against an
already-localized `DEADLINE`).

## 7. Not yet done (blocked)

- No Render deployment. No hosted test of the 60-frame GIF's actual
  real-world request latency over the public internet (only measured
  locally via the Flask test client, which has no network overhead).
- No GitHub push yet (prepared, not executed — see main report for the
  private-repo plan).
- No live Gmail/Apple Mail/Outlook inbox test.
