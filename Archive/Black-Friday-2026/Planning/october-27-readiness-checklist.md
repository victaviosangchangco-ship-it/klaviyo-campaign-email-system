# October 27 Readiness Checklist — BF 2026

Source: Bruce's BF 2026 Playbook v1.0, Victavios section.
Deadline: **27 October 2026** (14 days from today, 13 Oct).

---

## 1. Sign-Up Pop-Ups (All 4 Sites)

Each site needs a working email sign-up pop-up that routes subscribers to the correct
brand's Klaviyo list.

| Site | Brand | Klaviyo List Destination | Pop-Up Status | BF Line Required |
|------|-------|------------------------|---------------|------------------|
| retaildisplaydirect.com.au | RDD | RDD subscriber list ("Email List" SgePwp) | TO VERIFY | "Subscribers also get a members-only Black Friday code on 21 Nov" |
| safetysector.com.au | SS | SS subscriber list | TO VERIFY | Same BF line |
| sectorcare.com.au | SC | SC subscriber list | TO VERIFY | Same BF line |
| Stack site (Shopify) | Stack | Stack subscriber list | TO VERIFY | Same BF line |

### What Exists (RDD — from Phase 1 audit)
- "G | Sign-up Form" — LIVE
- "Simple email signup" — LIVE
- 2025 BF/CM forms — archived drafts (not usable)

### What's Needed
- [ ] Verify RDD live forms are routing to the correct list
- [ ] Verify SS has a live sign-up form (NOT VERIFIED — SS Klaviyo not audited)
- [ ] Verify SC has a live sign-up form (NOT VERIFIED — SC Klaviyo not audited)
- [ ] Verify Stack has a live sign-up form (Shopify — separate platform)
- [ ] Add BF teaser line to all 4 pop-ups
- [ ] Test: new signup → correct brand list → triggers Welcome flow

### Stack Note
Stack requires a pop-up per the playbook, but Stack has **no BF email campaigns**. The pop-up
is for general subscriber growth + the BF teaser line. Stack is on Shopify, not BigCommerce.

---

## 2. First-Subscription 10% Coupon

New subscribers get a one-time 10% coupon that:
- Is one use per person
- Can stack with the automatic 5% site discount
- Can stack with the BF 15% email code
- Is delivered via the Welcome flow

| Requirement | Status | Detail |
|-------------|--------|--------|
| Coupon exists in BigCommerce (RDD) | NOT VERIFIED | Need to check Marketing > Promotions |
| Coupon exists in BigCommerce (SS/SC) | NOT VERIFIED | Shared store — channel-specific? |
| Coupon exists in Shopify (Stack) | NOT VERIFIED | Separate platform |
| One-use-per-person restriction | NOT VERIFIED | BigCommerce coupon settings |
| Stacking with auto 5% | NOT VERIFIED | **Technical question — see Bruce Q3** |
| Stacking with BF 15% code | NOT VERIFIED | **Technical question — see Bruce Q3** |
| Delivered via Welcome flow | NOT VERIFIED | Welcome flow email content |

### Technical Concern
BigCommerce may only accept one coupon code per order. If the 10% first-sub coupon is a
coupon code (not an automatic rule), stacking with the BF code may be impossible.

**Action:** Test two-code checkout in BigCommerce. If it fails, report to Bruce immediately.

---

## 3. Welcome Flow BF Messaging Update

Add to the Welcome flow: "Subscribers also get a members-only Black Friday code on 21 Nov."

| Brand | Welcome Flow Status | BF Update Status |
|-------|-------------------|-----------------|
| RDD | LIVE (v1) | NOT STARTED — needs BF line added |
| SS | TO VERIFY | TO VERIFY |
| SC | TO VERIFY | TO VERIFY |
| Stack | TO VERIFY | TO VERIFY |

### Implementation Notes
- The BF line should be added to the first Welcome email
- It should be temporary — remove after 1 Dec
- Do not restructure the Welcome flow for this addition
- Do not modify flow triggers or timing

---

## 4. Customer Early-Access Segmentation

The 21 Nov early-access send goes to "everyone who has bought from that brand."

| Brand | Segment Needed | Exists? | Detail |
|-------|---------------|---------|--------|
| RDD | All past customers | PARTIAL | "RDD \| All Purchasers \| All time" created 13 Oct — verify definition |
| SS | All past customers | TO VERIFY | Need SS Klaviyo audit |
| SC | All past customers | TO VERIFY | Need SC Klaviyo audit |

### Definition Requirements
- Include anyone who has completed a purchase (Placed Order metric)
- All time (not limited to a recent window)
- Brand-specific (RDD customers only in RDD segment, etc.)

---

## 5. Seven-Day Recent-Purchaser Suppression

On every send from 21 Nov, exclude anyone who ordered in the last 7 days.

| Brand | Suppression Segment | Exists? | Detail |
|-------|-------------------|---------|--------|
| RDD | 7-day purchasers | **NO** | Must be created |
| SS | 7-day purchasers | TO VERIFY | Need SS Klaviyo audit |
| SC | 7-day purchasers | TO VERIFY | Need SC Klaviyo audit |

### Implementation Options
- **Segment-based:** Create a dynamic segment: "Placed Order at least once in the last 7 days"
- **Send-time exclusion:** Klaviyo allows segment exclusion at send time
- Both approaches are valid; segment-based is more auditable

### Deadline
These segments must be built by **20 November** per the playbook. But creating them early
allows testing and verification.

---

## 6. Dependency Map

```
SKU List v1 (20 Oct)
    └── Hero product selection (24 Oct)
         └── First warm-up email scheduled (24 Oct)

Pop-up setup (27 Oct)
    ├── Form creation/verification
    ├── List routing verification
    └── BF teaser line addition

10% coupon (27 Oct)
    ├── BigCommerce coupon creation
    ├── One-use-per-person config
    └── Stacking test (technical — see Bruce Q3)

Welcome flow update (27 Oct)
    └── BF line addition to first email

Segment creation (can start now, deadline 20 Nov)
    ├── Past customer segments (3 brands)
    └── 7-day suppression segments (3 brands)
```

---

## 7. Blockers

| Blocker | Blocks | Resolution |
|---------|--------|------------|
| SS/SC Klaviyo not audited | Pop-up verification, segment check, flow check | Connect MCP to SS/SC accounts or use local tooling |
| SKU list v1 not released | Hero selection, warm-up email content | Wait for Bruce (20 Oct) |
| Two-code checkout unknown | 10% coupon stacking promise | Test in BigCommerce |
| Bruce's clarification needed | Auto discount date, calendar updates | Send clarification message |
| Stack Shopify access | Stack pop-up verification | Verify Shopify admin access |

---

## 8. Priority Actions (This Week, 13–19 Oct)

| Priority | Action | Owner | Dependency |
|----------|--------|-------|------------|
| 1 | Send Bruce clarification request | Victavios | None |
| 2 | Complete SS/SC Klaviyo audit | Victavios | Account access |
| 3 | Create RDD 7-day suppression segment | Victavios | None (can do now) |
| 4 | Verify RDD past-customer segment definition | Victavios | None |
| 5 | Check RDD sign-up form list routing | Victavios | None |
| 6 | Test BigCommerce two-code checkout | Victavios + Regine | Need test codes |
| 7 | Await SKU list v1 | — | Bruce (20 Oct) |
