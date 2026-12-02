# BF2026 Welcome 10% — Phase 6A: Stack Shopify Coupon Integration (21 October 2026)

**Builds on:** Phase 5 report (same day). RDD/SS/SC saved templates not touched. **Status:**
read-only verification only. No discount created/modified, no flow edited, no form published, no
RDD/SS popup touched, no Stack BF asset created.

---

## 1. Verified Shopify/Klaviyo Coupon Capability — the key finding

**Klaviyo's Shopify integration for Stack is real, live, and verified today** — not assumed. A
metrics query against Stack's own account shows an active Shopify eCommerce integration (id
`0eMvjm`) powering these events: `Placed Order`, `Ordered Product`, `Checkout Started`,
`Added to Cart`, `Cancelled Order`, `Refunded Order`, `Fulfilled Order`, `Delivered Shipment`,
`Marked Out for Delivery`, `Viewed Collection`. This confirms Bruce's statement that "Klaviyo has
access to Shopify" is correct — **for order, cart, and customer event data.**

**What this integration does NOT do — important distinction Bruce's note doesn't draw:**
Klaviyo's Shopify integration syncs e-commerce *events* into Klaviyo. It does not give Klaviyo the
ability to **create** a new Shopify discount/price rule. Klaviyo's own Coupons API
(`/api/coupons/`, `/api/coupon-codes/`) is a generic, platform-agnostic tracking/distribution
layer — it can store, assign, and email out discount codes, but only codes that **already exist**
somewhere else. It has no call-out to Shopify's Admin API to mint a new one. Creating the actual
Shopify-side discount still requires either:
- Manual creation in Shopify Admin → Discounts (no API access needed, just a Shopify login), or
- A separate Shopify Admin API credential, which **does not exist anywhere in this project**
  (confirmed again this phase — same gap identified for BigCommerce promotions in earlier phases,
  just the Shopify-side equivalent).

**Discount combination / customer-use restrictions supported:** these are standard Shopify
Discount features, fully available in Shopify Admin's discount creation form regardless of
Klaviyo: percentage off, one-use-per-customer, "doesn't combine with other discounts," no
expiry/optional expiry. None of this needs Klaviyo at all — it's purely a Shopify Admin setting.

**Bottom line:** Klaviyo can *distribute* a Stack welcome coupon once one exists. It cannot
*create* one. Manual Shopify Admin access is required regardless of any Klaviyo integration.

---

## 2. Existing Stack Welcome Coupon Status — re-verified fresh, not carried over

- `GET /api/coupons/` (Stack account) → **empty array, zero coupon objects.** Re-confirmed with a
  fresh call this phase (not reused from Phase 3/5 findings).
- `GET /api/coupons/Stack_Welcome/` → **still 404.** The broken coupon referenced in the flow's
  5th email remains deleted.
- **No valid, working, testable 10% coupon exists for Stack today.** Nothing was reused, and
  nothing was created.

One scope note: the new `STACK_FLOWS_API_KEY` (added last phase) does **not** have `coupons:read`
scope — I used the original `STACK_KLAVIYO_API_KEY` for this specific check instead. Both keys
stay separate, neither was modified.

---

## 3. STACK Email #1 Draft — unchanged, placeholder retained

`Brands/Stack/Campaigns/Automation/Draft/STACK-WelcomeFlow-Email1-Welcome10pct-draft-v1.html` is
untouched since Phase 5. No valid coupon exists, so per your instruction the internal
`[[STACK-COUPON-PENDING]]` placeholder stays exactly as it was — visually distinct, clearly
labeled "not a working code," never customer-facing.

---

## 4. Flow `T6dVD8` — re-checked, no material change since Phase 5

| Check | Result |
|---|---|
| Actual first-sent email | Still `XDQWkM` ("Welcome to Stack — let's elevate your game"), flow-action `107692765` |
| Trigger list | `XRDgdY` — **confirmed to exactly match** the sign-up form `QWqv5S`'s target list. Subscriber routing is correct end-to-end; no mismatch. |
| Will Email #1 deliver a coupon today | **No** — zero coupon content in the live version of this email (only the local draft has the placeholder, not live) |
| Outdated "$20" messaging | Confirmed still present, confined to flow-action `108386236`, message `V5eSwg`, subject *"Your $20 welcome offer is expiring soon"* |
| Broken coupon reference | Confirmed still present in that same single message only — `{% coupon_code 'Stack_Welcome' %}`, still 404 |
| Duplicate/conflicting welcome flows | **None** — re-queried all "Added to List"-triggered flows in the account; `T6dVD8` is the only one |

No changes made to this flow.

---

## 5. Manual Steps Required From You

1. **Create the actual Shopify discount** in Shopify Admin → Discounts: 10% off, one-use-per-
   customer, set to not combine with other discounts, no expiry unless you want one. This cannot
   be done from this project — no Shopify Admin API access exists here, and Klaviyo's integration
   doesn't create discounts on your behalf (see §1).
2. **Decide static code vs. unique code pool** (see §6 recommendation below) before creating it,
   since that affects how you set it up in Shopify.
3. Once created, **give me the code(s)** so I can build the matching Klaviyo Coupon object and
   replace the placeholder in the local draft.
4. Separately, decide what to do about the existing broken "$20 expiring soon" email — a distinct
   fix from the new Email #1 work, sequenced after a real coupon exists.

---

## 6. Recommended Coupon Delivery Method

**Unique code pool (Klaviyo coupon-code-feed), not a single static code** — same recommendation as
earlier phases, now more concrete given Stack's active Shopify integration:
- Generate a batch of single-use discount codes in Shopify (bulk code generation under one
  discount/price rule).
- Import that batch into a new Klaviyo Coupon object.
- Klaviyo auto-assigns one unique code per subscriber when the flow's coupon-delivery action fires
  — no two people ever get the same code, side-stepping the exact failure mode that left the old
  `Stack_Welcome` coupon as a single dead reference everyone would have hit simultaneously.

This is more setup than a single static code, but meaningfully safer for one-use enforcement and
easier to audit if something goes wrong.

---

## 7. Remaining Blockers Before Stack's October 27 Launch

1. **Blocking everything downstream:** a real Shopify discount needs to exist — manual, outside
   this project's reach.
2. The outdated "$20" + broken-coupon email needs its own fix once (1) is resolved.
3. Your decision on static-code vs. pool approach, which determines how (1) gets set up.
4. Once a real code exists: update the local draft, get your approval, then create the Stack saved
   Klaviyo template (same pattern as RDD/SS/SC in Phase 5).

---

## 8. Safe Next Step for the Stack Saved Template

**Wait.** Per your own instruction and the one already applied in Phase 5: do not create a Stack
saved Klaviyo template while the draft still contains an unresolved placeholder. The safe sequence
is: you create the Shopify discount → you give me the code → I update the local HTML draft with
the real code (not live) → you approve it → only then do I create the saved Klaviyo template,
exactly mirroring how RDD, SS, and SC were handled.

**Nothing live was touched this phase.** No discount created or modified, no flow edited, no form
published, no RDD/SS popup touched, no Stack BF asset created.
