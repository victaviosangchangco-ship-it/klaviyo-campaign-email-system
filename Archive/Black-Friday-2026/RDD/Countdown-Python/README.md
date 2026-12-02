# RDD Countdown Image Service

A Python/Flask service that generates a dynamic countdown PNG image for the RDD Black Friday 2026 campaign.

## How It Works

The `/countdown.png` endpoint computes the time remaining until **1 December 2026, 11:59 PM AEDT** and renders a styled countdown image on every request. When the deadline passes, it shows "OFFER ENDED".

**Important:** This is a server-side image generator. The countdown updates only when the email client re-fetches the image (on open), not in real time. Email clients may cache the image or prefetch it, so the displayed time may not be exact.

## Local Development

```bash
pip install -r requirements.txt
python app.py
# Visit http://localhost:5000/countdown.png
```

## Tests

```bash
pip install pytest
pytest test_countdown.py -v
```

## Deployment Options

For a public HTTPS endpoint suitable for email `<img>` tags:

| Option | Est. Cost | Notes |
|--------|-----------|-------|
| **Railway.app** | Free tier available | Simple Git deploy, HTTPS included |
| **Render.com** | Free tier (spins down) | May have cold-start delay on free tier |
| **Fly.io** | Free tier available | Low-latency edge deployment |
| **Google Cloud Run** | ~$0-5/mo for low traffic | Pay-per-request, auto-scales to zero |

All options provide HTTPS out of the box, which is required for email image URLs.

## Architecture

```
Email client opens email
  → <img src="https://your-host.com/countdown.png">
  → Flask computes time remaining in Australia/Sydney timezone
  → Pillow renders countdown image
  → PNG returned with no-cache headers
```

No deployment has been made. This is a local prototype awaiting approval.
