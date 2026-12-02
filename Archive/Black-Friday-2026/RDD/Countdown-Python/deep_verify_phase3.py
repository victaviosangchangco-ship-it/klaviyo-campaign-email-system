"""Deep endpoint and arithmetic verification for Phase 3 (animated GIF)."""
import datetime, io
from zoneinfo import ZoneInfo
from PIL import Image
from app import (
    app,
    compute_remaining,
    compute_frame_sequence,
    remaining_to_total_seconds,
    DEADLINE,
)

print("=" * 60)
print("RDD COUNTDOWN SERVICE — PHASE 3 DEEP VERIFICATION (ANIMATED GIF)")
print("=" * 60)

# 1. Frame sequence ticks down by exactly 1 second per frame
print("\n[1] FRAME SEQUENCE ARITHMETIC")
now = DEADLINE - datetime.timedelta(days=1, hours=2, minutes=3, seconds=40)
sequence = compute_frame_sequence(now, num_frames=30, frame_interval_seconds=1)
totals = [remaining_to_total_seconds(r) for r in sequence]
for i in range(1, len(totals)):
    assert totals[i] == totals[i - 1] - 1, f"Frame {i} did not decrease by exactly 1s"
print(f"    30 frames, each exactly 1s before the previous: OK")
print(f"    Frame 0 total seconds: {totals[0]}, Frame 29 total seconds: {totals[-1]}")

# 2. Expiry crossing mid-animation
print("\n[2] EXPIRY CROSSING MID-ANIMATION")
now_near_deadline = DEADLINE - datetime.timedelta(seconds=10)
sequence2 = compute_frame_sequence(now_near_deadline, num_frames=30, frame_interval_seconds=1)
non_none = [r for r in sequence2 if r is not None]
none_count = sum(1 for r in sequence2 if r is None)
assert len(non_none) == 10, f"Expected 10 non-expired frames, got {len(non_none)}"
assert none_count == 20, f"Expected 20 expired frames, got {none_count}"
print(f"    10 seconds remaining at generation -> 10 ticking frames, then 20 expired ('OFFER ENDED') frames: OK")

# 3. Already expired at generation
print("\n[3] ALREADY EXPIRED AT GENERATION")
now_after = DEADLINE + datetime.timedelta(hours=1)
sequence3 = compute_frame_sequence(now_after, num_frames=30, frame_interval_seconds=1)
assert all(r is None for r in sequence3)
print(f"    All {len(sequence3)} frames are expired ('OFFER ENDED'): OK")

# 4. No negative values anywhere
print("\n[4] NO NEGATIVE VALUES")
now_near = DEADLINE - datetime.timedelta(seconds=3)
sequence4 = compute_frame_sequence(now_near, num_frames=15, frame_interval_seconds=1)
for r in sequence4:
    if r is not None:
        assert all(v >= 0 for v in r)
print(f"    No frame reports a negative day/hour/minute/second value: OK")

# 5. Flask GIF endpoint
print("\n[5] FLASK GIF ENDPOINT TEST")
with app.test_client() as client:
    resp = client.get("/countdown.gif")
    print(f"    Status: {resp.status_code}")
    print(f"    Content-Type: {resp.content_type}")
    print(f"    Cache-Control: {resp.headers.get('Cache-Control')}")
    print(f"    Content-Length: {len(resp.data)} bytes ({len(resp.data)/1024:.1f} KB)")

    assert resp.status_code == 200
    assert resp.content_type == "image/gif"
    assert "no-cache" in resp.headers.get("Cache-Control", "")

    img = Image.open(io.BytesIO(resp.data))
    assert img.size == (600, 120)
    assert getattr(img, "is_animated", False) is True
    assert img.n_frames == 30
    print(f"    Image size: {img.size}, frames: {img.n_frames}, animated: {img.is_animated} OK")

# 6. Real-time sample (not mocked) — sanity check against actual deadline
print("\n[6] LIVE SAMPLE (real current time)")
live_now = datetime.datetime.now(tz=ZoneInfo("Australia/Sydney"))
live_remaining = compute_remaining(live_now)
if live_remaining:
    d, h, m, s = live_remaining
    print(f"    {d}d {h}h {m}m {s}s remaining as of {live_now.isoformat()}")
else:
    print(f"    Deadline has passed as of {live_now.isoformat()} — OFFER ENDED state active")

print("\n" + "=" * 60)
print("ALL PHASE 3 VERIFICATIONS PASSED")
print("=" * 60)
print("\nIMPORTANT: these checks verify arithmetic correctness and endpoint")
print("behavior. They do NOT verify that email clients render/animate the GIF")
print("as expected — that requires a manual Klaviyo preview-send test across")
print("Gmail, Apple Mail, and Outlook (see Phase 3 QA report, Task A2).")
