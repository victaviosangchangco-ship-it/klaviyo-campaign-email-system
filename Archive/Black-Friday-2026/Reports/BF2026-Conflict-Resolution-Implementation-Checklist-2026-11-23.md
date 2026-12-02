# BF 2026 — Conflict Resolution: Prioritized Implementation Checklist

**Status: NOT STARTED. Nothing below is executed until Bruce approves it in writing.** Full detail: `BF2026-Promotion-Conflict-Resolution-Plan-2026-11-23.md`.
**Rules:** one change at a time · back up first · test immediately · roll back on any surprise · only the matching store's coupon-manager token · no new credentials · no changes to dates, discounts, products or channels.

## P0 — Decisions (tonight; the first main sends are 24 Nov)
- [ ] **Bruce answers Q1–Q6** (use `BF2026-Bruce-Approval-Message-DRAFT.txt`). **Q6 (Promo 35) and Q4 (cap number) are the most urgent.**
- [ ] If Q1/Q2 = "not intended", choose **Option A** for that promotion (skip to C3b / C4).
- [ ] Someone confirms who owns the $10 and $30 offers, and whether the `/deals/` and RDD page copy may change.

## P1 — Execute after written approval (before the 24 Nov send if possible)
- [ ] **Backups.** Save full GETs to `Black-Friday-2026/Coupon-QA/backups/PRE-<change>-<timestamp>.json` for promos 45, 46, 47, 100 and V2 coupon 92 (and 35 if it is being retired).
- [ ] **C1: promo 45 (SS).** Set `coupon_overrides_automatic_when_offering_higher_discounts` to `true`. Read back, diff against the backup (only that field may differ), run the SS test cart matrix.
- [ ] **C2: promo 46 (SC).** Same change and checks, with the SC test cart matrix.
- [ ] **Decision point.** If either test fails: revert that flag, then use **C4** (pause promo 47) if Bruce approved Q2.
- [ ] **C3: promo 100 (RDD).** Set `can_be_used_with_other_promotions` to `false`. Run the RDD matrix ($307.82 cart with no code, then with RDDBF26; expect $261.65 with the $10 gone). If it stacks or the code is refused, revert and use **C3b** (pause promo 100).
- [ ] **C5: caps (only if Bruce gives a number).** Update promo-level and code-level `max_uses` on promos 45 and 46 (codes 71 and 72) and on coupon 92. Read back.
- [ ] **C6: Promo 35.** An authorised store administrator retires it (disable or end-date) after Bruce's decision. Read back that it no longer applies.

## P1 — After every change
- [ ] Read back the promotion, with a full diff against the backup.
- [ ] Run the guest-cart matrix: SC $540, SS $564.32, below-threshold carts, no-code $500+ cart (the $30 must remain), Early Access code still rejected, cross-brand code still rejected, mixed cart, upsell cart.
- [ ] Log results in `Coupon-QA/` with timestamps. Delete the test carts.

## P2 — During the campaign (23 Nov to 1 Dec)
- [ ] Check usage counts for RDDBF26, SSBF26 and SCBF26 at 08:30 and 14:00. Flag to Bruce at 75 and 90 uses if the 100 caps remain.
- [ ] Re-run one test cart per brand after any admin edit to promos 47, 100 or the BF coupons.
- [ ] Update the Maria creative brief once decisions land: remove the "Pending Bruce" cautions that are resolved.
- [ ] Web owner updates `/deals/` and RDD page copy if any promotion was paused.

## P2 — After BF
- [ ] 2 Dec 09:00: confirm all six codes have expired (v2.1 manual check).
- [ ] Optionally set the override flag on promos 45/46 back to `false`. Paused promos need no reinstatement unless Bruce wants them restored.
- [ ] Confirm promo 100 and promo 47 have ended (2 Dec 01:00 and 1 Dec 23:59 AEDT).
- [ ] File the backups and test logs. Update the stale mentions of an "automatic 5% site discount" in `Black-Friday-2026/CLAUDE.md` and the repo playbook file.
- [ ] Decide whether the BF coupon deactivation should be scheduled next year, because it is currently a manual CLI action.

---

## Status 25 Nov 2026
C1/C2 (SS/SC override), SS/SC cap removal, SS/SC item filter, RDD V3 migration (instead of C3), Promo 35 deletion: DONE and checkout-verified. C3 (global change to promo 100) was NOT used and promo 100 is unchanged. Open: latest SKU lists. See `Reports/BF2026-Promotion-Final-Implementation-Report-2026-11-25.md` and `Reports/BF2026-Campaign-Readiness-Checklist-2026-11-25.md`.
