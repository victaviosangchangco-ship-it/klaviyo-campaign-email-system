# Black Friday 2026 — Clarification Request for Bruce

**From:** Victavios
**To:** Bruce
**Date:** 13 October 2026
**Re:** BF 2026 Playbook v1.0 — clarifications needed before October 20 setup

---

Hi Bruce,

I've completed the BF 2026 email setup and ran live audits of Klaviyo (all 3 brands) and the
Lark calendars. Good news: the Nov 30 Braille Signage conflict is already resolved (superseded
on Sep 25) and SS now has 6 BF-window campaigns in Lark. Six items still need your input.

---

## A. Factual Inconsistency in the Playbook

### 1. Automatic site discount start date

In Regine's section, the opening paragraph states the automatic 5% discount runs from
**19 Nov 00:00**, but the setup table and the discount scheduling instructions both say
**23 Nov 00:00 – 1 Dec 23:59**.

Which date is correct?

If the discount starts 19 Nov, it would be active during customer early access (21–22 Nov),
which could interact with the EARLY codes. If it starts 23 Nov, early access runs with the
EARLY code only and no automatic discount — which appears to be the intended design.

### 2. "Sitewide" banner wording vs selected-product discounts

The banner instructions for RDD and SS say "5% off sitewide", but the SKU list restricts
the automatic discount to products with "Own site 5% off = Y" only. If a customer sees
"sitewide" and then finds their product isn't discounted, that's a CX issue.

Should the banners say "5% off selected products" instead, or is the intention genuinely
sitewide and the SKU filter only applies to other channels?

---

## B. Technical Validation Questions

### 3. Two-code checkout: first-sub 10% + BF 15%

The playbook says the first-subscription 10% coupon "can stack with other offers" including
the BF code. BigCommerce typically allows only one coupon code per order. I need to test this
before we commit to the stacking promise.

I'll test this once the codes are created. If BigCommerce rejects two codes on one order,
do you want me to:
- (a) make the first-sub coupon non-combinable during BF, or
- (b) find a technical workaround (e.g. automatic cart-level rule instead of a code)?

### 4. Playbook codes vs existing Lark calendar codes

The live Lark calendar has BF campaigns with these codes:

**RDD:**
- RDD-2026-48 (Nov 3): VIP10BF — name suggests 10% but promo text says 15%
- RDD-2026-50 (Nov 24): BFRIDAY
- RDD-2026-52 (Dec 1): CYBER10

**SS (new since Phase 1):**
- SS-2026-42 (Nov 3): BFCMVIP10 — same 10%-vs-15% ambiguity
- SS-2026-43 (Nov 24): BLACKFRIDAY15
- SS-2026-44 (Dec 1): CYBER10

Your playbook specifies different codes: RDDEARLY26/RDDBF26, SSEARLY26/SSBF26,
SCEARLY26/SCBF26.

Questions:
- (a) Are the Lark calendar codes the actual codes to create, or should I switch to
  the playbook codes?
- (b) VIP10BF / BFCMVIP10 — is the discount 10% or 15%?
- (c) CYBER10 is shared across RDD and SS. Is that intentional? (SS and SC share one
  BigCommerce store, so cross-brand code conflicts are possible.)

---

## C. Calendar Alignment

### 5. Playbook send dates vs live Lark calendar

The playbook specifies 4 BF sends on **21, 24, 27, and 30 Nov**. The live Lark calendar
shows a different structure:

| Playbook Date | Playbook Purpose | Lark Equivalent | Lark Date |
|--------------|------------------|-----------------|-----------|
| 21 Nov | Early access + BF preview | **MISSING** | — |
| 24 Nov | Main BF send | RDD-2026-50 / SS-2026-43 | 24 Nov |
| 27 Nov | BF reminder (RDD+SS) | **MISSING** | — |
| 30 Nov | Cyber Monday / last chance | RDD-2026-52 / SS-2026-44 | 1 Dec |

The 21 Nov early access send is the most critical gap — it's the customer loyalty send
and the subscriber BF code reveal. The 27 Nov BF Friday reminder is also missing.

Should I:
- (a) Create new Lark records for 21 Nov and 27 Nov to match the playbook
- (b) Accept the simpler Lark calendar structure (skip 21 Nov and 27 Nov sends)
- (c) Handle these sends outside the calendar system

### 6. SectorCare has no Lark calendar at all

SC is not configured in Lark (only RDD and SS have calendar entries). The playbook requires
SC sends on 21, 24, and 30 Nov.

Options:
- (a) Add SC to the Lark calendar system
- (b) Manage SC BF sends manually outside Lark
- (c) SC campaigns are planned elsewhere — tell me where

---

## Summary

| # | Question | Type | Urgency |
|---|----------|------|---------|
| 1 | Auto discount start: 19 Nov or 23 Nov? | Fact check | Before Nov setup |
| 2 | "Sitewide" banner accuracy | Fact check | Before banner design |
| 3 | Two-code checkout feasibility | Technical | Before 13 Nov |
| 4 | Playbook codes vs calendar codes | Confirmation | Before code creation |
| 5 | Missing 21 Nov + 27 Nov sends | Calendar | Before 27 Oct warm-up |
| 6 | SC calendar setup | Calendar | Before 27 Oct warm-up |

Items 5 and 6 are the most time-sensitive — I need them before the 27 Oct warm-up deadline.

Thanks,
Victavios
