# Bruce's Latest Decisions — Black Friday 2026

Recorded: 2026-10-15
Source: Bruce's verbal/written instructions to Victavios (Phase 2A briefing)

These decisions supplement (do not replace) the original playbook:
`Black-Friday-2026/Playbook/Black Friday 2026 Playbook.md` (v1.0, 8 Oct 2026)

---

## A. Google Ads Integration

**Decision:** Bruce is handling the Google Ads integration task directly.
Do not include Google Ads work in BF email template development.

## B. Promotional Code Names

**Decision:** We can decide appropriate Black Friday promotional code names.
The earlier examples (RDDBF26, SSBF26, SCBF26, RDDEARLY26, SSEARLY26, SCEARLY26) in the
playbook are proposed, not mandatory. Final code names to be confirmed before BigCommerce
setup.

## C. Lark Campaign Calendars

**Decision:** Do not update existing Lark campaign calendars merely to accommodate the
BF campaigns. BF campaign management is separate from the regular calendar workflow.

## D. New Email Templates

**Decision:** Create new email templates specifically designed for Black Friday.
Do not reuse or modify existing weekly email templates for BF campaigns.

## E. SectorCare Product Direction

**Decision:** SectorCare may feature new products initially, with later promotional themes
involving shower chairs, bed aids and crutches. The product mix and category emphasis for
SC BF campaigns will evolve as Bruce's revised playbook and SKU list are confirmed.

## F. Discount Numbers Under Review

**Decision:** Bruce is still reviewing discount numbers and may issue an updated playbook.

**IMPORTANT:** Until the revised playbook is issued:
- Do not treat any discount amount, percentage, or offer term as final.
- Do not present creative concepts as approved promotional claims.
- All promotional copy in design concepts must be clearly marked as placeholder/pending.
- Final SKU eligibility is subject to BF2026SKUlist.xlsx (not yet issued for this phase).

---

_This document records subsequent decisions only. The original playbook remains unmodified._

---

## Update 25 Nov 2026: decisions on promotion conflicts, caps and Promo 35

Recorded: 2026-11-25. Source: Bruce's replies relayed by Victavios.

| # | Decision | Status |
|---|----------|--------|
| G | Keep all existing website promotions live ("No. all live."). | Applied: none disabled. |
| H | Prevent automatic website discounts from stacking with valid BF email codes; same objective for RDD ("Sure. That would be great. Plz go ahead."). | SS and SC done and checkout-verified (promos 45 and 46, override when higher). RDD not done: RDDBF26 is a V2 coupon; V3 migration proposed, awaiting approval. |
| I | Remove the total redemption caps from RDDBF26, SSBF26, SCBF26 ("We don't really have to set the limit."). | RDDBF26 done (max_uses 0). SSBF26 and SCBF26 blocked: V3 code-level cap cannot be edited; delete and recreate of the code needed (awaiting approval). |
| J | Keep the BF codes email-exclusive and non-stackable. | Unchanged. |
| K | Delete Promo 35 ("You can delete this one... No need for this prom."). | Deleted and verified on 25 Nov. Creator remains unverified. |

Open: mixed-basket eligibility on SS/SC (15% applies to the whole basket; playbook says eligible SKUs only), SC upsell replacement, latest SKU lists v2/v3. See `Reports/BF2026-Promotion-Followup-Report-2026-11-25.md`.

### Implementation of the 25 Nov decisions (completed 25 Nov, verified at checkout)
- No total redemption limits on RDDBF26, SSBF26, SCBF26: done (SS/SC by recreating the codes; RDD by migrating RDDBF26 to a V3 promotion). Prior redemptions that reset: SS 2, RDD 2, SC 0.
- No stacking with automatic website offers: done for all three brands (the code replaces them on that order). Website offers stay live without a code.
- Codes now discount eligible products only (item-level filter, same product lists).
- Promo 35 deleted.
- For Bruce to confirm: replacement trade-offs (SC accessory offers, RDD free desk accessories, small-eligible $500+ baskets). Still missing: latest SKU lists v2/v3.
See `Reports/BF2026-Promotion-Final-Implementation-Report-2026-11-25.md`.

---

## 26 November 2026 audience decision

Bruce confirmed on 26 November, as relayed in the master execution task, that the RDD and Safety Sector November 27 campaigns use the audience and seven-day purchaser exclusions from their actual November 24 sends.

- **RDD (XAUdQX)** includes G | 2/5 (RNVkpn), G | 4/5 (S9FRKS), Email List (SgePwp), G | 3/5 (VBLCht), G | 1/5 (Wvpc2B), G | 5/5 (YwikHq) using Klaviyo’s OR logic. Excludes RDD | BF 7-Day Purchaser Suppression (XYFRUs).
- **Safety Sector (T7SuPP)** includes 60D Active Customers (UuyeSE). Excludes SS | BF 7-Day Purchaser Suppression (RJ9SqN), unsuscribed list (SNbT7E).

Klaviyo verified the two active seven-day Placed Order segments, Smart Sending on and standard unsubscribe handling. The November 27 audience settings read back on both drafts. [Execution report](../Reports/BF2026-Nov27-Main-Event-Execution-Report-2026-11-26.md)
