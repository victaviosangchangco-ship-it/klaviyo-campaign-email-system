"""Deep endpoint and arithmetic verification for Phase 2 QA."""
import datetime, io, sys
from zoneinfo import ZoneInfo
from PIL import Image
from app import app, compute_remaining, DEADLINE

print("=" * 60)
print("RDD COUNTDOWN SERVICE — PHASE 2 DEEP VERIFICATION")
print("=" * 60)

# 1. Verify deadline
print(f"\n[1] DEADLINE = {DEADLINE}")
print(f"    Timezone: {DEADLINE.tzinfo}")
assert DEADLINE == datetime.datetime(2026, 12, 1, 23, 59, 0, tzinfo=ZoneInfo("Australia/Sydney"))
print("    OK Deadline is 1 Dec 2026, 23:59:00 AEDT")

# 2. Manual arithmetic verification
print("\n[2] ARITHMETIC VERIFICATION")
test_now = DEADLINE - datetime.timedelta(days=5, hours=3, minutes=2, seconds=1)
result = compute_remaining(test_now)
assert result == (5, 3, 2, 1), f"Expected (5,3,2,1) got {result}"
print(f"    5d 3h 2m 1s before deadline: {result} OK")

result_at = compute_remaining(DEADLINE)
assert result_at is None, f"Expected None at deadline, got {result_at}"
print(f"    At deadline: None (expired) OK")

one_sec = DEADLINE - datetime.timedelta(seconds=1)
result_1s = compute_remaining(one_sec)
assert result_1s == (0, 0, 0, 1), f"Expected (0,0,0,1) got {result_1s}"
print(f"    1 second before: {result_1s} OK")

one_after = DEADLINE + datetime.timedelta(seconds=1)
result_after = compute_remaining(one_after)
assert result_after is None
print(f"    1 second after: None (expired) OK")

utc_now = datetime.datetime(2026, 11, 20, 12, 0, 0, tzinfo=ZoneInfo("UTC"))
result_utc = compute_remaining(utc_now)
assert result_utc is not None
d, h, m, s = result_utc
print(f"    UTC 2026-11-20 12:00 -> {d}d {h}h {m}m {s}s remaining")
expected_seconds = int((DEADLINE - utc_now).total_seconds())
actual_seconds = d * 86400 + h * 3600 + m * 60 + s
assert expected_seconds == actual_seconds, f"Mismatch: {expected_seconds} vs {actual_seconds}"
print(f"    Cross-timezone total seconds match: {expected_seconds} OK")

# 3. Flask endpoint test
print("\n[3] FLASK ENDPOINT TEST")
with app.test_client() as client:
    resp = client.get("/countdown.png")
    print(f"    Status: {resp.status_code}")
    print(f"    Content-Type: {resp.content_type}")
    print(f"    Cache-Control: {resp.headers.get('Cache-Control')}")
    print(f"    Pragma: {resp.headers.get('Pragma')}")
    print(f"    Content-Length: {len(resp.data)} bytes")

    assert resp.status_code == 200
    assert resp.content_type == "image/png"
    assert "no-cache" in resp.headers.get("Cache-Control", "")
    assert "no-store" in resp.headers.get("Cache-Control", "")

    img = Image.open(io.BytesIO(resp.data))
    assert img.size == (600, 120)
    assert img.mode == "RGB"
    print(f"    Image size: {img.size}, mode: {img.mode} OK")
    print(f"    All endpoint checks passed OK")

# 4. Index route test
print("\n[4] INDEX ROUTE TEST")
with app.test_client() as client:
    resp = client.get("/")
    assert resp.status_code == 200
    assert b"countdown.png" in resp.data
    print(f"    Index route returns HTML with countdown.png reference OK")

print("\n" + "=" * 60)
print("ALL PHASE 2 VERIFICATIONS PASSED")
print("=" * 60)
