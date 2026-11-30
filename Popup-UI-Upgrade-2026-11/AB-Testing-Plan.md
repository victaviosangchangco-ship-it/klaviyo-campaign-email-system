# Signup Popup A/B Testing Plan (RDD / SS / SC) — planning only, nothing started

**No test has been created or started.** This is Workstream C's plan for later approval, written against
what could actually be verified this session (see §0 for the one open capability question).

---

## 0. Capability check — what's confirmed vs. what needs direct UI confirmation

- **Confirmed (API, read-only):** Klaviyo's public API exposes no endpoint to create, start, or manage a
  form A/B test — this session found zero code/README references and no usable API surface. This isn't
  a blocker for the plan itself (Klaviyo's native A/B testing, where it exists, is a Form Builder UI
  feature, not something this session would need API access to for the human building it).
- **NOT independently confirmed this session** (no browser tool, no Forms-design API access): whether the
  specific live SS/RDD/SC accounts' current Klaviyo plan/form type actually exposes the native "variant"
  A/B split inside one form ID (preserving the existing form's historical impressions/submissions under
  one record), versus only supporting fully separate form objects with separate, non-merged analytics.
  **Whoever builds the drafts must check this directly in the Form Builder before relying on it** — the
  brief is explicit that separate Draft form IDs must not be assumed to inherit historical analytics, and
  that overlapping standalone forms are not an acceptable substitute for a controlled test.
- **If native variant A/B testing is confirmed available**: build Draft A and Draft B as variants of ONE
  form (not two separate form objects) so impressions/submissions roll up together and can be split by
  variant in reporting.
- **If it is NOT available on this plan/account**: the fallback is a time-boxed sequential comparison
  (baseline → Draft A for N days → Draft B for N days, same traffic conditions) rather than a true
  simultaneous split — slower and weaker evidence, but still controlled (one variable changes at a time)
  and still explicitly distinguished from a simultaneous experiment in all reporting.

---

## 1. Testing plan per brand

All three brands share the same structure; only the live baseline and brand constraints differ (see
`Popup-Build-Specification.md` §1–3 for exact copy/image/colour specs).

| | RDD | SS | SC |
|---|---|---|---|
| Baseline | Live form `SbF8WM` ($10/$150 offer) | Live form `RXjn7g` ($20/$200 offer) | Live form `XbkvVV` ($50/$1,000 offer) |
| Variant A | Improved direct-offer design, same copy/offer, fixed any visual bugs | Same + fixes the red-line/close-button bugs | Same + confirms slate-blue CTA (no green) |
| Variant B | Image-led split layout, queue-barrier photography | Image-led split layout, wheel-chock photography | Image-led split layout, mobility-scooter photography |
| Traffic allocation (if simultaneous) | Even 3-way split (baseline/A/B) while confirming, then even 2-way (A/B) once baseline is retired from the test | Same pattern | Same pattern |
| Primary metric | Signup conversion rate (submissions ÷ unique viewers) | Same | Same |
| Secondary metrics | Revenue per viewer, revenue per signup, mobile vs. desktop conversion rate | Same | Same |
| Minimum sample size | At least ~1,000 unique viewers per variant before reading results (a conventional popup-test floor; adjust once real traffic/baseline conversion rate is known — this session has no historical impression data to compute a precise power calculation, see §2) | Same | Same |
| Suggested duration | 2–3 weeks, or until minimum sample size is reached, whichever is longer (captures a full weekly traffic cycle) | Same | Same |
| Minimum detectable improvement | Target ≥15% relative lift in conversion rate as the smallest change worth acting on (a looser threshold than a typical large-site test, given expected lower traffic volume) | Same | Same |
| Decision criteria | Highest conversion rate AND no material revenue-per-signup drop vs. baseline | Same | Same |
| Early termination | Stop immediately if a variant's spam-complaint-adjacent signal (e.g. a spike in unsubscribes from the resulting welcome flow) or a technical defect (broken CTA, non-functional close button) appears | Same | Same |
| Rollback | Revert to the original live form (never deleted/modified during this process) — no rollback risk to historical data since the baseline form is untouched throughout | Same | Same |

Keep offer value, targeting rules, and display frequency **identical** across baseline/A/B for a given
brand during the test — only the design is the variable being measured.

---

## 2. Performance tracking — what's available vs. not

No historical impressions/submissions/conversion-rate data for the existing live forms was found anywhere
in this repo or retrievable read-only this session (see the Workstream B audit). Before this test can be
scoped precisely (real baseline conversion rate → real sample-size/duration math), someone with Klaviyo UI
access needs to pull the live forms' current reporting numbers directly from Klaviyo's Forms reporting
view. Track, once testing begins:

- Impressions / unique viewers
- Submissions / signup conversion rate
- Valid subscriber acquisition (post-consent, not just form submissions)
- Attributed revenue, revenue per viewer, revenue per signup
- Mobile vs. desktop split

Record results separately per brand and per variant in a simple register (one row per variant per
reporting date) — reuse this folder (`Popup-UI-Upgrade-2026-11/`) rather than creating a second, competing
tracking location once real numbers exist.

**Do not declare a winner without reaching the minimum sample size above, and do not start any of this
until Workstream B's actual Drafts exist (§0 of `Popup-Build-Specification.md`) and Bruce/the relevant
approver has signed off on running a live test.**
