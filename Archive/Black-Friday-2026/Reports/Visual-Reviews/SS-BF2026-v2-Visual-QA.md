# SS BF2026 v2 — Visual QA Report

**Date:** 2026-10-15
**Compared against:** SS-2026-38-draft-v5 (approved weekly reference — bollards campaign)
**Screenshots captured:** Desktop 1440px, Mobile 375px, Dark Mode 1440px, Weekly Reference

---

## Screenshots

| View | File |
|------|------|
| Desktop (1440px) | `SS-BF2026-v2-desktop-1440.png` |
| Mobile (375px) | `SS-BF2026-v2-mobile-375.png` |
| Dark Mode (1440px) | `SS-BF2026-v2-darkmode-1440.png` |
| Weekly Ref Desktop | `SS-W38-weekly-reference-desktop.png` |

---

## 1. Header

| Check | Weekly | BF v2 | Match |
|-------|--------|-------|-------|
| Logo left-aligned | Yes | Yes | **Identical** |
| Bottom border `#ececec` | Yes | Yes | **Identical** |
| Logo width 122px | Yes | Yes | **Identical** |
| Dark mode logo swap | Yes | Yes | **Identical** |
| Background white | Yes | Yes | **Identical** |

**Verdict:** Header is pixel-identical to weekly. SS brand immediately recognisable.

---

## 2. Hero

| Check | Weekly | BF v2 | Notes |
|-------|--------|-------|-------|
| Type | Full-width photo (600x300) | Text-on-dark `#111111` | Expected — no approved BF artwork yet |
| Eyebrow | None (photo hero) | "BLACK FRIDAY 2026" in red, 11px uppercase | Clean, brand-consistent |
| Headline | Baked into hero image | "SAFER WORKPLACES. SMARTER PRICING." 34px uppercase | Arial Black, SS brand voice |
| CTA style | Baked into hero image | Red sharp-corner button "SHOP BLACK FRIDAY" | Matches SS 0px radius CTA exactly |
| Text transform | N/A | Uppercase throughout | Consistent with SS brand (all CTAs uppercase) |

**Verdict:** PASS — the hero reads as professional B2B, not aggressive sales. The uppercase treatment and sharp-corner red CTA are distinctly Safety Sector. Artwork is pending.

---

## 3. Introduction Section

| Check | Weekly | BF v2 | Match |
|-------|--------|-------|-------|
| Red accent bar (44x4px) | Yes | Yes | **Identical** |
| Heading weight 800 | Yes | Yes | **Identical** |
| Body text 14px/1.55 grey | Yes | Yes | **Identical** |
| Padding structure | 24px 30px | Same | **Identical** |

**Verdict:** PASS — structurally identical to weekly. Copy is professional and B2B-appropriate.

---

## 4. Promo Code Panel

| Check | Result |
|-------|--------|
| Style | Full-width red `#e11b22` background — SS brand red |
| Size | Compact single-row — not dominating |
| Code | "SSBF26" in 26px Courier white — legible, on-brand |
| Label | "USE CODE AT CHECKOUT" — 11px uppercase white |

**Verdict:** PASS — the full-bleed red promo panel is distinctly SS (bold, red, no-frills). Much more compact than v1. Promo code pending Bruce.

---

## 5. Category Headers

| Check | Weekly | BF v2 | Match |
|-------|--------|-------|-------|
| Red accent bar | 44x4px | Same | **Identical** |
| Heading style | 22px/800 black | Same | **Identical** |
| Subtitle | 14px grey | Same | **Identical** |

Three categories: Safety Bollards & Barriers, Safety Signage & Compliance, Access Ramps & Site Equipment.

**Verdict:** PASS — identical to weekly category header pattern. No excessive repetitive badges.

---

## 6. Product Cards

| Check | Weekly | BF v2 | Match |
|-------|--------|-------|-------|
| Border | `#e6e6e6`, 12px radius | Same | **Identical** |
| Brandmark | None (SS doesn't use brandmarks) | None | **Identical** |
| Image area | 188px height | Same | **Identical** |
| Name style | 13px/700 black, 40px fixed | Same | **Identical** |
| Description | 14px/1.4 grey, 32px fixed | Same | **Identical** |
| Price display | Red text 17px/800 (not button) | "View" in red 17px/800 | **Same architecture** |
| Grid | White bg, 2-col `.pc` | Same | **Identical** |
| Card count | 18 (full campaign) | 8 template slots (4+2+2) | Expected — pending SKU list |

**Verdict:** PASS — SS card architecture preserved exactly. No brandmarks (correct for SS), red price text (not orange badge like RDD), 12px radius (not 6px like RDD). Clean placeholder treatment.

---

## 7. CTA Bridge

| Check | Weekly | BF v2 | Match |
|-------|--------|-------|-------|
| Background | `#f7f7f7` | Same | **Identical** |
| Heading | Arial Black 22px/800 | Same | **Identical** |
| Description | 14px/1.55 grey | Same | **Identical** |
| CTA | Red sharp-corner, uppercase | Same | **Identical** |

**Verdict:** PASS — identical structure with BF-specific copy.

---

## 8. Trust Strip

| Check | Weekly | BF v2 | Match |
|-------|--------|-------|-------|
| Red bar separator (3px) | Yes | Yes | **Identical** |
| Background `#f5f5f5` | Yes | Yes | **Identical** |
| Heading | "Why Australian businesses trust Safety Sector" 22px/800 | Same | **Identical** |
| Items | 4: Delivery, Warranty, Returns, Trusted by 100,000+ | Same | **Identical** |
| Icons | Monochrome Unicode glyphs | Same | **Identical** |

**Verdict:** PASS — pixel-identical to weekly.

---

## 9. Contact + Footer

| Check | Weekly | BF v2 | Match |
|-------|--------|-------|-------|
| Contact heading | "Got a question? We're here to help." Arial Black 16px/800 | Same | **Identical** |
| Phone + email | Inline with `|` separator, red links | Same | **Identical** |
| Unsubscribe + Privacy | Grey underlined links | Same | **Identical** |
| Social icons | Facebook + Instagram | Same | **Identical** |
| Company info | Safety Sector Pty Ltd, Padstow | Same | **Identical** |
| Footer bg | `#f7f7f7` | Same | **Identical** |

**Verdict:** PASS — pixel-identical to weekly.

---

## 10. Mobile Stacking (375px)

| Check | Result |
|-------|--------|
| Product cards stack to full-width | Yes — single column |
| Hero text responsive | Yes — wraps cleanly, 30px mobile headline |
| Category headers readable | Yes — text wraps naturally |
| Trust strip | Stacks to 2x2 grid |
| Footer | Stacks correctly, links tappable |
| Promo code | Readable, 24px mobile size |
| CTA buttons | Full-width on mobile, tappable |
| Overall scroll length | Proportionate — 8 placeholder cards, moderate scroll |

**Verdict:** PASS — mobile stacking works correctly.

---

## 11. Dark Mode

| Check | Result |
|-------|--------|
| Body background | `#f0f0f0` → dark override triggers | 
| Header | Logo swaps to dark variant (red logo on dark bg) — correct |
| Hero | Stays `#111111` — natural blend |
| Intro section | Text contrast may reduce (same minor issue as RDD) |
| Product cards | White cards on dark background — legible |
| Promo code panel | Red `#e11b22` panel — high contrast, fully readable |
| CTA bridge | Text may lose some contrast |
| Trust strip heading | May lose contrast on dark bg |
| Contact section | Switches to dark bg, red links remain visible |
| Footer | Background changes, text readable |

**Dark mode note:** Same minor contrast observations as RDD v2 in browser emulation. Real email clients (Gmail, Apple Mail) handle dark mode differently. The `.dm-bg` and `.dm-text` classes are correctly present. The red promo panel is the strongest dark mode element — fully visible in all modes.

---

## 12. Brand Differentiation (SS vs RDD)

| Element | RDD v2 | SS v2 |
|---------|--------|-------|
| Header | Centered logo on orange bar | Left-aligned logo with border |
| Accent colour | `#f47c20` orange | `#e11b22` red |
| Button style | Pill (28px radius) | Sharp corners (0px radius) |
| Button text | Sentence case | UPPERCASE |
| Body bg | White | `#f0f0f0` grey |
| Card radius | 6px | 12px |
| Card brandmark | 15px RDD logo | None |
| Price display | Orange badge button | Red plain text |
| Category header | Beige rounded panel with pill badge | Red accent bar + bold heading |
| Promo panel | Dashed-border orange on cream | Full-bleed red |
| Trust strip | `#f2f1ee` beige | `#f5f5f5` grey with red bar |
| Contact | Stacked (email, web, phone) | Inline (phone | email) |
| Tone | Premium display/office | Professional B2B safety |
| Heading font | Arial 32px | Arial Black 22px |

**Verdict:** The two brands are visually distinct. A customer of either brand would immediately recognise their own brand's email style.

---

## 13. Missing Artwork & Placeholder Content

| Item | Status | Action Required |
|------|--------|----------------|
| Hero banner image | Text placeholder — no approved BF artwork | Commission from Design/Regine |
| Product images (x8) | Subtle `#f5f5f5` placeholder rectangles | Populate from Bruce's SKU list |
| Product names (x8) | Generic category labels | Populate from Bruce's SKU list |
| Product descriptions (x8) | "Product details from approved SKU list" | Populate from SKU list |
| Product prices (x8) | "View" in red text | Populate from BigCommerce verified data |
| Promo code | "SSBF26" (proposed, unconfirmed) | Confirm with Bruce |
| Discount amount | Not stated | Pending Bruce's review |
| Product count | 8 slots (4+2+2) | Expand to 10-16 when real products arrive |

---

## 14. Structural Validation

| Check | Result |
|-------|--------|
| `<table>` open/close | 38 / 38 — balanced |
| `<tr>` open/close | 66 / 66 — balanced |
| `<td>` open/close | 74 / 74 — balanced |
| Duplicate `role` attributes | 0 |
| `localhost`/dev URLs | 0 |
| File size | ~39KB (well under 102KB Gmail clip threshold) |
| `role="article"` on outer wrapper | Present |
| MSO ghost tables | Present (outer container) |
| `{% unsubscribe_link %}` | Present |
| `color-scheme: light dark` | Present |
| Dark mode selectors | `.dm-bg` + `[data-ogsc]` present |
| Preheader text | Present, non-empty |
| "NOT FOR CUSTOMER SENDING" | Present (HTML comment) |
| Proper `<table>` wrapper (not `<center>`) | Yes — fixed pattern from v1 |

---

## 15. Overall Assessment

The SS BF v2 is **immediately recognisable** as a Safety Sector email. Every architectural element — left-aligned logo, red accent bars, sharp-corner uppercase CTAs, 12px card radius, red price text, inline contact format, trust strip with red bar — matches the approved weekly campaign exactly.

The Black Friday additions (dark hero, red promo panel, multi-category structure) integrate naturally into the SS design language without overwhelming the brand identity. The tone is professional B2B, not aggressive sales copy.

**Ready for visual approval.** SC v2 to follow after approval.

---

_Visual QA completed 2026-10-15. No HTML modifications made. Awaiting visual approval._
