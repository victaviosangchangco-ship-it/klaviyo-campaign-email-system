"""RDD Black Friday 2026 — Dynamic Countdown Image Service."""

import io
import os
import datetime
from zoneinfo import ZoneInfo

from flask import Flask, send_file, Response, jsonify
from PIL import Image, ImageDraw, ImageFont

app = Flask(__name__)

DEADLINE = datetime.datetime(2026, 12, 1, 23, 59, 0, tzinfo=ZoneInfo("Australia/Sydney"))

WIDTH = 600
HEIGHT = 120
BG_COLOR = (42, 46, 52)        # #2a2e34
ORANGE = (244, 124, 32)        # #f47c20
WHITE = (255, 255, 255)        # #ffffff
LABEL_GRAY = (154, 154, 154)   # #9a9a9a
SEP_GRAY = (85, 85, 85)        # #555555
FOOTER_GRAY = (207, 207, 207)  # #cfcfcf


def _load_fonts():
    """Load fonts with graceful fallback."""
    import sys
    bold_paths = []
    regular_paths = []

    if sys.platform == "win32":
        bold_paths = ["C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/Arial Bold.ttf"]
        regular_paths = ["C:/Windows/Fonts/arial.ttf", "C:/Windows/Fonts/Arial.ttf"]
    else:
        bold_paths = [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ]
        regular_paths = [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]

    def _try_load(paths, size):
        for p in paths:
            try:
                return ImageFont.truetype(p, size)
            except (OSError, IOError):
                continue
        return ImageFont.load_default()

    return {
        "header": _try_load(bold_paths, 13),
        "number": _try_load(bold_paths, 36),
        "label": _try_load(regular_paths, 10),
        "separator": _try_load(bold_paths, 28),
        "footer": _try_load(regular_paths, 11),
        "ended_large": _try_load(bold_paths, 30),
    }


FONTS = _load_fonts()


def compute_remaining(now):
    """Compute days, hours, minutes, seconds remaining until DEADLINE.

    Args:
        now: A timezone-aware datetime.

    Returns:
        A tuple (days, hours, minutes, seconds) or None if the deadline has passed.
    """
    if now.tzinfo is None:
        now = now.replace(tzinfo=ZoneInfo("UTC"))
    delta = DEADLINE - now
    total_seconds = int(delta.total_seconds())
    return compute_remaining_from_seconds(total_seconds)


def compute_remaining_from_seconds(total_seconds):
    """Convert a total-seconds-remaining value into a (days, hours, minutes, seconds)
    tuple, or None if the deadline has passed (total_seconds <= 0).

    Pure arithmetic, no wall-clock access — used both for the live `now`-based
    lookup and for stepping a GIF animation forward in 1-second increments.
    """
    if total_seconds <= 0:
        return None
    days, remainder = divmod(total_seconds, 86400)
    hours, remainder = divmod(remainder, 3600)
    minutes, seconds = divmod(remainder, 60)
    return (days, hours, minutes, seconds)


def remaining_to_total_seconds(remaining):
    """Inverse of compute_remaining_from_seconds: (d, h, m, s) -> total seconds."""
    days, hours, minutes, seconds = remaining
    return days * 86400 + hours * 3600 + minutes * 60 + seconds


def compute_frame_sequence(now, num_frames=30, frame_interval_seconds=1):
    """Compute the (remaining-tuple-or-None) sequence for each animation frame.

    Frame 0 is the remaining time at `now`; each subsequent frame represents
    `frame_interval_seconds` further forward in real time (the countdown
    ticking DOWN). If the deadline falls within the sequence, every frame at
    or after that point is None (rendered as "OFFER ENDED").

    This is deliberately separate from image rendering so the tick-down
    arithmetic can be unit-tested without decoding GIF/PNG bytes.
    """
    base_remaining = compute_remaining(now)
    if base_remaining is None:
        # Already expired at generation time: every frame is the expired state.
        return [None] * max(num_frames, 2)

    base_total_seconds = remaining_to_total_seconds(base_remaining)
    return [
        compute_remaining_from_seconds(base_total_seconds - i * frame_interval_seconds)
        for i in range(num_frames)
    ]


def render_countdown_image(remaining):
    """Render the countdown PNG image.

    Args:
        remaining: tuple (days, hours, minutes, seconds) or None if expired.

    Returns:
        A PIL Image object (600x120 PNG).
    """
    img = Image.new("RGB", (WIDTH, HEIGHT), BG_COLOR)
    draw = ImageDraw.Draw(img)

    if remaining is None:
        bbox = draw.textbbox((0, 0), "OFFER ENDED", font=FONTS["ended_large"])
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        x = (WIDTH - tw) // 2
        y = (HEIGHT - th) // 2
        draw.text((x, y), "OFFER ENDED", fill=WHITE, font=FONTS["ended_large"])
        return img

    days, hours, minutes, seconds = remaining

    header_text = "BLACK FRIDAY ENDS IN"
    hbbox = draw.textbbox((0, 0), header_text, font=FONTS["header"])
    hw = hbbox[2] - hbbox[0]
    draw.text(((WIDTH - hw) // 2, 8), header_text, fill=ORANGE, font=FONTS["header"])

    units = [
        (str(days).zfill(2), "DAYS"),
        (str(hours).zfill(2), "HOURS"),
        (str(minutes).zfill(2), "MINUTES"),
        (str(seconds).zfill(2), "SECONDS"),
    ]

    num_y = 32
    label_y = 72
    box_width = 100
    gap = 30
    total_w = 4 * box_width + 3 * gap
    start_x = (WIDTH - total_w) // 2

    for i, (num_str, label_str) in enumerate(units):
        cx = start_x + i * (box_width + gap) + box_width // 2

        nbbox = draw.textbbox((0, 0), num_str, font=FONTS["number"])
        nw = nbbox[2] - nbbox[0]
        draw.text((cx - nw // 2, num_y), num_str, fill=WHITE, font=FONTS["number"])

        lbbox = draw.textbbox((0, 0), label_str, font=FONTS["label"])
        lw = lbbox[2] - lbbox[0]
        draw.text((cx - lw // 2, label_y), label_str, fill=LABEL_GRAY, font=FONTS["label"])

        if i < 3:
            sep_x = cx + box_width // 2 + gap // 2
            draw.text((sep_x - 4, num_y + 4), ":", fill=SEP_GRAY, font=FONTS["separator"])

    footer_text = "Offer ends 1 December 2026 at 11:59 PM AEDT"
    fbbox = draw.textbbox((0, 0), footer_text, font=FONTS["footer"])
    fw = fbbox[2] - fbbox[0]
    draw.text(((WIDTH - fw) // 2, HEIGHT - 20), footer_text, fill=FOOTER_GRAY, font=FONTS["footer"])

    return img


def generate_countdown_frames(now, num_frames=30, frame_interval_seconds=1):
    """Render the list of PIL frame Images for an animated GIF ticking down from `now`."""
    sequence = compute_frame_sequence(now, num_frames=num_frames, frame_interval_seconds=frame_interval_seconds)
    frames = [render_countdown_image(remaining) for remaining in sequence]
    if len(frames) < 2:
        # An animated GIF needs at least 2 frames; pad if num_frames was set to 1.
        frames.append(frames[0].copy())
    return frames


def render_countdown_gif(now, num_frames=30, frame_interval_seconds=1, frame_duration_ms=1000):
    """Render an animated GIF (BytesIO buffer) ticking down one second per frame.

    KNOWN LIMITATION (see Phase 3 QA report): this animates for
    `num_frames * frame_interval_seconds` seconds after the image is first
    decoded, then holds on the last frame (loop=1). It does NOT continue
    ticking in real time after that — email clients do not re-fetch or
    re-run an already-displayed image, and most (Gmail web/mobile, Apple
    Mail) cache the image after first load, so a re-open can show a stale
    sequence. Outlook desktop does not animate GIFs at all and shows only
    the first frame, identical to the static PNG. This is a decaying
    pre-rendered animation, not a live countdown.
    """
    frames = generate_countdown_frames(now, num_frames=num_frames, frame_interval_seconds=frame_interval_seconds)
    buf = io.BytesIO()
    frames[0].save(
        buf,
        format="GIF",
        save_all=True,
        append_images=frames[1:],
        duration=frame_duration_ms,
        loop=1,
        optimize=True,
    )
    buf.seek(0)
    return buf


def _gif_response(num_frames):
    """Shared handler for the GIF endpoints — only num_frames differs."""
    try:
        now = datetime.datetime.now(tz=ZoneInfo("Australia/Sydney"))
        buf = render_countdown_gif(now, num_frames=num_frames)

        response = send_file(buf, mimetype="image/gif")
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
        return response
    except Exception:
        err_img = Image.new("RGB", (WIDTH, HEIGHT), BG_COLOR)
        draw = ImageDraw.Draw(err_img)
        draw.text((WIDTH // 2 - 60, HEIGHT // 2 - 8), "IMAGE ERROR", fill=WHITE, font=FONTS.get("header", ImageFont.load_default()))
        buf = io.BytesIO()
        err_img.save(buf, format="GIF", save_all=True, append_images=[err_img.copy()], duration=1000, loop=1)
        buf.seek(0)
        return Response(buf.getvalue(), status=500, mimetype="image/gif")


@app.route("/countdown.gif")
def countdown_gif():
    """Phase 4 default: 60 frames / 1 fps (~60 seconds of animation)."""
    return _gif_response(num_frames=60)


@app.route("/countdown-30s.gif")
def countdown_gif_30s():
    """Phase 3 backup: the original 30 frames / 1 fps (~30 seconds) version,
    preserved per Phase 4 brief requirement #9 (kept available, not deleted)."""
    return _gif_response(num_frames=30)


@app.route("/countdown.png")
def countdown_image():
    try:
        now = datetime.datetime.now(tz=ZoneInfo("Australia/Sydney"))
        remaining = compute_remaining(now)
        img = render_countdown_image(remaining)

        buf = io.BytesIO()
        img.save(buf, format="PNG")
        buf.seek(0)

        response = send_file(buf, mimetype="image/png")
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
        return response
    except Exception:
        err_img = Image.new("RGB", (WIDTH, HEIGHT), BG_COLOR)
        draw = ImageDraw.Draw(err_img)
        draw.text((WIDTH // 2 - 60, HEIGHT // 2 - 8), "IMAGE ERROR", fill=WHITE, font=FONTS.get("header", ImageFont.load_default()))
        buf = io.BytesIO()
        err_img.save(buf, format="PNG")
        buf.seek(0)
        return Response(buf.getvalue(), status=500, mimetype="image/png")


@app.route("/health")
def health():
    """Liveness/availability check for uptime monitoring (see HOSTING-PHASE3.md).
    Deliberately does not depend on DEADLINE/image rendering — just confirms
    the process is up and can respond."""
    now = datetime.datetime.now(tz=ZoneInfo("Australia/Sydney"))
    return jsonify(status="ok", time=now.isoformat()), 200


@app.route("/")
def index():
    return (
        '<h1>RDD Countdown</h1>'
        '<p>Static PNG:</p>'
        '<p><img src="/countdown.png" width="600" height="120" alt="Countdown (static)" /></p>'
        '<p>Animated GIF, 60 frames (ticks down for ~60s after load, then holds):</p>'
        '<p><img src="/countdown.gif" width="600" height="120" alt="Countdown (animated, 60s)" /></p>'
        '<p>Animated GIF, 30 frames — Phase 3 backup (ticks down for ~30s after load, then holds):</p>'
        '<p><img src="/countdown-30s.gif" width="600" height="120" alt="Countdown (animated, 30s backup)" /></p>'
    )


if __name__ == "__main__":
    # debug defaults to OFF so this can never accidentally expose the Werkzeug
    # interactive debugger if someone runs `py app.py` directly on a public
    # host instead of the gunicorn command in Procfile. Set FLASK_DEBUG=1
    # for local development only.
    debug_mode = os.environ.get("FLASK_DEBUG") == "1"
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=debug_mode)
