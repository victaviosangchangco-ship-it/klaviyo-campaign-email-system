"""Generate an example countdown image without starting the Flask server."""

import datetime
from zoneinfo import ZoneInfo

from app import compute_remaining, render_countdown_image

now = datetime.datetime.now(tz=ZoneInfo("Australia/Sydney"))
remaining = compute_remaining(now)
img = render_countdown_image(remaining)
img.save("example-countdown.png")
print(f"Saved example-countdown.png ({img.size[0]}x{img.size[1]})")
print(f"Current time: {now.isoformat()}")
print(f"Remaining: {remaining}")
