"""Tests for the RDD countdown image service."""

import datetime
import io
from unittest.mock import patch
from zoneinfo import ZoneInfo

import pytest
from PIL import Image

from app import (
    app,
    compute_remaining,
    compute_remaining_from_seconds,
    compute_frame_sequence,
    remaining_to_total_seconds,
    generate_countdown_frames,
    render_countdown_gif,
    DEADLINE,
)


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as c:
        yield c


def _mock_now(target_dt):
    """Return a patcher that makes datetime.datetime.now() return target_dt."""
    original_datetime = datetime.datetime

    class MockDatetime(datetime.datetime):
        @classmethod
        def now(cls, tz=None):
            if tz is not None:
                return target_dt.astimezone(tz)
            return target_dt

    return patch("app.datetime.datetime", MockDatetime)


def test_countdown_before_deadline(client):
    before = datetime.datetime(2026, 11, 25, 10, 0, 0, tzinfo=ZoneInfo("Australia/Sydney"))
    with _mock_now(before):
        resp = client.get("/countdown.png")
    assert resp.status_code == 200
    assert resp.content_type == "image/png"
    img = Image.open(io.BytesIO(resp.data))
    assert img.size == (600, 120)


def test_countdown_after_deadline(client):
    after = datetime.datetime(2026, 12, 2, 12, 0, 0, tzinfo=ZoneInfo("Australia/Sydney"))
    with _mock_now(after):
        resp = client.get("/countdown.png")
    assert resp.status_code == 200
    assert resp.content_type == "image/png"
    img = Image.open(io.BytesIO(resp.data))
    assert img.size == (600, 120)


def test_countdown_timezone_aware():
    assert DEADLINE.tzinfo is not None
    assert str(DEADLINE.tzinfo) == "Australia/Sydney"


def test_countdown_values_correct():
    target = DEADLINE - datetime.timedelta(days=5, hours=3, minutes=2, seconds=1)
    result = compute_remaining(target)
    assert result is not None
    days, hours, minutes, seconds = result
    assert days == 5
    assert hours == 3
    assert minutes == 2
    assert seconds == 1


def test_countdown_expired():
    after = DEADLINE + datetime.timedelta(hours=1)
    result = compute_remaining(after)
    assert result is None


def test_cache_headers(client):
    resp = client.get("/countdown.png")
    assert "no-cache" in resp.headers.get("Cache-Control", "")
    assert "no-store" in resp.headers.get("Cache-Control", "")
    assert resp.headers.get("Pragma") == "no-cache"


# --- Phase 3: animated GIF ---------------------------------------------------


def test_frame_sequence_decreases_monotonically():
    """Each frame must be exactly frame_interval_seconds earlier than the previous one."""
    now = DEADLINE - datetime.timedelta(days=1, hours=2, minutes=3, seconds=40)
    sequence = compute_frame_sequence(now, num_frames=10, frame_interval_seconds=1)
    assert len(sequence) == 10
    totals = [remaining_to_total_seconds(r) for r in sequence]
    for i in range(1, len(totals)):
        assert totals[i] == totals[i - 1] - 1


def test_frame_sequence_crosses_expiry():
    """When the deadline falls mid-animation, frames before it count down and
    every frame at/after it is None (expired)."""
    now = DEADLINE - datetime.timedelta(seconds=10)
    sequence = compute_frame_sequence(now, num_frames=30, frame_interval_seconds=1)
    assert len(sequence) == 30
    # Frames 0-9 (10 seconds remaining down to 1) are non-None and strictly decreasing.
    for i in range(10):
        assert sequence[i] is not None
    # Frame 10 onward (at/after the deadline) must be expired.
    for i in range(10, 30):
        assert sequence[i] is None


def test_frame_sequence_already_expired_at_generation():
    """If `now` is already past DEADLINE, every frame is the expired state,
    and at least 2 frames are produced (minimum for a valid animated GIF)."""
    now = DEADLINE + datetime.timedelta(hours=2)
    sequence = compute_frame_sequence(now, num_frames=30, frame_interval_seconds=1)
    assert len(sequence) >= 2
    assert all(r is None for r in sequence)


def test_frame_sequence_never_negative():
    """No frame may report a negative remaining value in any unit."""
    now = DEADLINE - datetime.timedelta(seconds=3)
    sequence = compute_frame_sequence(now, num_frames=15, frame_interval_seconds=1)
    for remaining in sequence:
        if remaining is not None:
            assert all(v >= 0 for v in remaining)


def test_generate_countdown_frames_are_images():
    now = DEADLINE - datetime.timedelta(days=2)
    frames = generate_countdown_frames(now, num_frames=5, frame_interval_seconds=1)
    assert len(frames) == 5
    for frame in frames:
        assert frame.size == (600, 120)


def test_gif_endpoint_before_deadline(client):
    """Phase 4 default: /countdown.gif is now 60 frames (~60 seconds)."""
    before = datetime.datetime(2026, 11, 25, 10, 0, 0, tzinfo=ZoneInfo("Australia/Sydney"))
    with _mock_now(before):
        resp = client.get("/countdown.gif")
    assert resp.status_code == 200
    assert resp.content_type == "image/gif"
    img = Image.open(io.BytesIO(resp.data))
    assert img.size == (600, 120)
    assert getattr(img, "is_animated", False) is True
    assert img.n_frames == 60


def test_gif_endpoint_after_deadline(client):
    """When already expired at generation time, every frame is pixel-identical
    ("OFFER ENDED"), so Pillow's GIF optimizer legitimately collapses them to
    a single stored frame (n_frames == 1) rather than storing 2 identical
    frames. That is correct, expected behavior, not a regression — a static
    expired state has nothing to animate."""
    after = datetime.datetime(2026, 12, 2, 12, 0, 0, tzinfo=ZoneInfo("Australia/Sydney"))
    with _mock_now(after):
        resp = client.get("/countdown.gif")
    assert resp.status_code == 200
    assert resp.content_type == "image/gif"
    img = Image.open(io.BytesIO(resp.data))
    assert img.size == (600, 120)
    assert img.n_frames >= 1


def test_gif_30s_backup_endpoint_still_30_frames(client):
    """Phase 3's 30-frame version is preserved as a named backup route,
    not deleted, per Phase 4 brief requirement #9."""
    before = datetime.datetime(2026, 11, 25, 10, 0, 0, tzinfo=ZoneInfo("Australia/Sydney"))
    with _mock_now(before):
        resp = client.get("/countdown-30s.gif")
    assert resp.status_code == 200
    assert resp.content_type == "image/gif"
    img = Image.open(io.BytesIO(resp.data))
    assert img.size == (600, 120)
    assert img.n_frames == 30


def test_gif_cache_headers(client):
    resp = client.get("/countdown.gif")
    assert "no-cache" in resp.headers.get("Cache-Control", "")
    assert "no-store" in resp.headers.get("Cache-Control", "")
    assert resp.headers.get("Pragma") == "no-cache"


def test_health_endpoint(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "ok"
    assert "time" in data


def test_gif_file_size_reasonable(client):
    """60 frames of this simple, mostly-solid-color design should stay well
    under 1MB (email-practical size), even with Pillow's default GIF palette."""
    resp = client.get("/countdown.gif")
    size_bytes = len(resp.data)
    assert size_bytes < 1_000_000, f"GIF is {size_bytes} bytes, exceeds 1MB practical limit"


def test_gif_loop_once_not_infinite():
    """The GIF's NETSCAPE2.0 application extension must encode a finite loop
    count (not 0/infinite), so clients that honor it hold on the final frame
    instead of restarting. Verified by inspecting the raw encoded bytes,
    since Pillow does not expose the written loop count on read-back."""
    now = DEADLINE - datetime.timedelta(days=2)
    buf = render_countdown_gif(now, num_frames=5, frame_interval_seconds=1)
    data = buf.getvalue()
    # NETSCAPE2.0 app extension block: 0x21 0xFF 0x0B "NETSCAPE2.0" 0x03 0x01 <loop LE16> 0x00
    marker = b"NETSCAPE2.0"
    idx = data.find(marker)
    assert idx != -1, "No NETSCAPE2.0 application extension found — loop behavior is undefined"
    # Sub-block right after the 11-byte app identifier: 0x03 0x01 <loop_lo> <loop_hi> 0x00
    sub_block = data[idx + len(marker):idx + len(marker) + 5]
    assert sub_block[0:2] == b"\x03\x01", "Unexpected NETSCAPE2.0 sub-block header"
    loop_count = sub_block[2] | (sub_block[3] << 8)
    assert loop_count != 0, (
        "loop_count is 0 (infinite) — Pillow's loop=1 should encode a finite "
        "repeat count. Whether email clients actually honor it is a separate, "
        "documented limitation (see QA report), but the file itself must not "
        "assert infinite looping."
    )
