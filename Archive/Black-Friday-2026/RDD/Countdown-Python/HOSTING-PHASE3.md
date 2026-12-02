# RDD Countdown Service — Hosting Preparation

**Status: NOT DEPLOYED.** This document prepares the configuration and steps
required to deploy this service publicly, for a **test-only** phase. No
deployment has been made, no cloud account has been created, and no paid
subscription has been purchased. Deployment requires explicit approval
before any step below is executed.

**Revision (16 Nov 2026):** pricing re-verified via live web search after
the original recommendation (Railway) turned out to be based on outdated
assumptions. See §2 for what changed and why the recommendation flipped.

---

## 1. What's already built for deployment

| File | Purpose |
|------|---------|
| `app.py` | Flask app — `/countdown.png` (static), `/countdown.gif` (animated), `/health` (monitoring), `/` (demo page) |
| `requirements.txt` | `Flask`, `Pillow`, `gunicorn` (production WSGI server) |
| `Procfile` | `web: gunicorn app:app --workers=2 --threads=4 --timeout=30 --bind=0.0.0.0:$PORT` |

`gunicorn` is a Linux-only production WSGI server — it will not run on this
Windows development machine. Local testing continues to use `py app.py` or
`py -m pytest`. `gunicorn` only runs on the hosting provider's Linux
container, driven by the `Procfile`.

## 2. Hosting option comparison (verified 16 Nov 2026)

My Phase 3 recommendation of Railway was wrong and is corrected here.

| Provider | Genuinely free? | Card required? | Cold start | Verdict for a test-only countdown |
|---|---|---|---|---|
| **Railway** | **No, not anymore.** New accounts get a 30-day trial + one-time $5 credit, then drop to a "Free" plan worth only **$1/month** credit — not enough to keep a service running continuously. Practically usable tier is **Hobby at $5/month minimum**. | Yes, for Hobby | None (always-on) | Not free. Ruled out — you said no paid accounts. |
| **Render** | **Yes**, free web services still exist. 750 free instance-hours/month (enough for one always-on-ish service). | **No** for the free tier | Sleeps after 15 min idle; **~30–60 second** wake-up on the next request | **Recommended for the test phase.** Zero cost, zero card, known and manageable tradeoff (see §5). |
| **Fly.io** | **Mostly no.** New orgs get a short trial (2 VM-hours or 7 days). No standing free allowance for new accounts since 2024. Realistic cost ~$2–10/month. | Yes | N/A (paid) | Not free. Ruled out. |
| **Google Cloud Run** | **Yes**, a genuinely generous always-free tier: 2 million requests/month, 180,000 vCPU-seconds/month — vastly more than a single campaign's email-open volume will ever use. | **Yes** — Google Cloud requires a billing account with a card on file even to stay within the free tier (you won't be charged unless you exceed it, but the card is on record). | None (serverless, fast) | The most generous true free tier, but requires giving Google payment details. Flagging as an alternative if the Render cold-start tradeoff is unacceptable and a card-on-file (not a charge) is okay. |

**Recommendation: Render free tier**, specifically because it is the only
option that is both (a) genuinely $0 and (b) requires no payment
information at all — the cleanest fit for "no paid accounts" during a
test-only phase. The cold-start tradeoff is manageable for a *test* send
(see §5) and would be revisited before any real production send.

Sources: [Railway free trial docs](https://docs.railway.com/pricing/free-trial), [Railway pricing](https://docs.railway.com/pricing), [Render free-tier analysis](https://temps.sh/blog/render-pricing-2026), [Render platform article](https://render.com/articles/platforms-with-a-real-free-tier-for-developers-in-2026), [Fly.io pricing analysis](https://temps.sh/blog/fly-io-pricing-2026), [Google Cloud Run pricing](https://cloud.google.com/run/pricing).

## 3. Exact deployment steps (Render) — NOT executed, pending approval

1. Create a Render account (free, email + optional GitHub login, **no
   card**) — **requires your approval**, this is an external account.
2. Push this `Countdown-Python/` folder to its own small Git repo (recommend
   *not* the main Klaviyo Campaign Email System repo, to keep a running web
   service's deploy history separate from campaign-content history).
3. In Render: New → Web Service → connect the repo.
   - Runtime: Python 3.
   - Build command: `pip install -r requirements.txt`
   - Start command: `gunicorn app:app --bind 0.0.0.0:$PORT` (Render sets `$PORT`)
   - Instance type: **Free**.
4. Deploy. Render issues a stable `https://<service-name>.onrender.com` URL.
5. Verify before using it anywhere:
   - `curl -I https://<service>.onrender.com/countdown.gif` → expect `200`,
     `Content-Type: image/gif`.
   - `curl https://<service>.onrender.com/health` → expect
     `{"status": "ok", "time": "..."}`.
   - Open `/countdown.gif` directly in a browser and confirm it visually
     matches `example-countdown.gif`.
6. Only after that: swap the placeholder
   `https://NOT-YET-DEPLOYED.invalid/countdown.gif` in
   `RDD-BlackFriday-Weekly-Customers-V3-GIF-READY.html` for the real URL.

## 4. Caching headers (already implemented, verified by tests)

Both `/countdown.png` and `/countdown.gif` already set:
```
Cache-Control: no-cache, no-store, must-revalidate
Pragma: no-cache
Expires: 0
```
This asks the *origin* request to always be fresh. It does **not** override
email-client-side proxy caching (Gmail's image proxy, Apple Mail Privacy
Protection preloading) — those are client-side behaviors outside the
server's control.

## 5. How we will actually test the GIF in Gmail, Apple Mail, and Outlook

Deployment alone doesn't prove the GIF behaves as intended — only a real
test send does. Planned method, once hosting is approved and live:

1. **Direct endpoint check first** (§3 step 5) — confirms the server side
   is correct before any email is involved.
2. **Build a new, separate test-only Klaviyo draft** (new template, new
   campaign — never touching the existing `Xnk5hH` template or campaign
   `01M7GXPDVHBZ8K4N9HCKMRWVH5`), using
   `RDD-BlackFriday-Weekly-Customers-V3-GIF-READY.html` with the real URL
   swapped in. Same pattern as the first test draft: Draft status, empty/
   internal test audience, no schedule.
3. **Send test emails** (via Klaviyo's test-send or your own mailbox) to:
   - **Gmail**: web (desktop browser) and the Gmail mobile app — these use
     Google's image proxy, which can behave slightly differently between
     the two surfaces.
   - **Apple Mail**: macOS Mail app and the iPhone Mail app — specifically
     to observe Apple Mail Privacy Protection's image preloading (it
     fetches images before you open the email, so the GIF you see may
     already reflect a slightly earlier moment).
   - **Outlook**: Windows desktop Outlook, tested twice — once with the
     default "images blocked" setting (so you confirm the written deadline
     text alone is still legible and correct), and once after clicking
     "Download pictures" (to confirm Outlook shows frame 1 only and does
     not animate, as documented in the Phase 3 QA report).
4. **Record, for each client**: did it animate at all; how many seconds of
   animation played before it froze; did the numbers shown match the
   actual time-of-open; and what happened on a **second** open of the same
   email a few minutes later (this is where caching/staleness shows up).
5. **Write up the actual observed results** in a follow-up QA report —
   explicitly not assumed from documentation, but what we actually saw.

## 6. The 30-second animation and caching limitation (unchanged from Phase 3, restated for clarity)

- The GIF animates for **30 seconds** after the email client first decodes
  it (30 frames × 1 second), then **holds on the last frame** — it does not
  resume ticking, and it does not sync back up with the server afterward.
- **Outlook desktop does not animate GIFs at all** — recipients there see
  only frame 1, forever, identical in effect to the static PNG.
- **Gmail and Apple Mail cache the image after first fetch.** A recipient
  who opens the email again later may see the same 30-second sequence
  replay from its *original* starting point — which by then is wrong — or
  a frozen frame, depending on the client's proxy behavior.
- **Apple Mail Privacy Protection preloads the image before the user ever
  opens the email**, so "the moment the user sees" and "the moment the
  countdown was generated" are not the same moment — potentially off by
  minutes or hours.
- **None of this can be fixed within email** — JavaScript is stripped by
  every major client, so there is no email-safe way to get a truly live
  countdown. This is a documented, permanent limitation of image-based
  email countdowns in general, not a flaw specific to this implementation.

## 7. Written deadline fallback (unchanged)

The written text "Offer ends 1 December 2026 at 11:59 PM AEDT" remains
directly under the countdown image in every variant (static PNG, animated
GIF, and the written-only fallback for clients that block images
entirely) — this is the one element that is always accurate regardless of
caching, animation limits, or whether images load at all.

## 8. Exact approval needed to proceed

1. **Confirm Render** as the hosting provider (or pick an alternative from
   §2 — Cloud Run if a card-on-file is acceptable in exchange for a more
   generous/faster free tier).
2. **Confirm who creates the account** — a company account, not a personal
   one, is preferable for continuity.
3. **Confirm this is test-only for now** — a separate decision would be
   needed before this same setup is treated as production infrastructure
   for the real send (e.g., whether the free tier's cold start is
   acceptable for real subscribers, or whether to upgrade to a paid
   always-on tier at that point).
4. Once deployed, I will verify the live URL (§3 step 5) before it touches
   the GIF-ready HTML or any Klaviyo draft.

## 9. Explicitly out of scope / not done

- No cloud account was created.
- No deployment was made.
- No Klaviyo campaign or template was modified.
- No paid tier was selected or purchased.
- No test emails were sent.
