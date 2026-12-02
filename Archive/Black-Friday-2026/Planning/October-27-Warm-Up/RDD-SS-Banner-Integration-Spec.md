# RDD & SS October 27 — Banner Integration Spec

**Prepared:** 2026-10-19  
**For:** Codex (banner artwork delivery)  
**Templates:** `RDD-2026-44-Oct27-Warmup-v2.html`, `SS-Oct27-Warmup-v2.html`

---

## 1. RDD Hero Banner

| Field | Value |
|-------|-------|
| **HTML location** | `<!-- BANNER SLOT: Hero banner -->` comment block |
| **Current asset** | `https://ik.imagekit.io/5jjsemhse/rdd/oct27-2026/RDD-Oct27-office-hero-bg.png` |
| **Source dimensions** | 1200 × 700px (renders at 600 × 350 desktop) |
| **Aspect ratio** | 12:7 |
| **Format** | PNG or JPG (no transparency required — used as background) |
| **Layout** | 50/50 split — left half has HTML text overlay, right half has product card |
| **Fallback bgcolor** | `#f4eee5` (warm beige) |
| **VML fallback** | `v:rect` 600×350, `v:fill type="frame"` — Outlook renders this instead of CSS bg |
| **Text overlay** | HTML-overlaid (NOT baked into image). Left column contains: eyebrow "WORKSPACE ESSENTIALS", headline "CORK & PIN BOARDS", intro paragraph, CTA button |
| **Right column** | Product showcase card (white bg, shadow, CORK1290A image). This is HTML, not part of the banner image |
| **Alt text** | `"Cork and pin boards for offices and classrooms"` |
| **CTA** | "Shop Noticeboards" → `https://www.retaildisplaydirect.com.au/cork-board-pinboard/` |
| **Safe zone** | Left 50% of image should be visually subdued (the HTML text sits on top). Right 50% is mostly covered by the product card. Focus visual interest in the background texture/scene rather than foreground subjects |

### Integration instructions

Replace the `background` URL in the `<td>` tag and the `v:fill src` URL in the VML block with the new asset URL. Both must point to the same image. The existing text overlay HTML stays unchanged.

```
<td background="NEW_URL_HERE" bgcolor="#f4eee5" style="background:#f4eee5 url('NEW_URL_HERE') center/cover no-repeat;">
```
```
<v:fill type="frame" src="NEW_URL_HERE" color="#f4eee5" />
```

---

## 2. SS Hero Banner

| Field | Value |
|-------|-------|
| **HTML location** | `<!-- BANNER SLOT: Hero banner -->` comment block |
| **Current asset** | `https://ik.imagekit.io/5jjsemhse/ss/oct27-2026/SS-Oct27-industrial-hero-bg.png` |
| **Source dimensions** | 1200 × 730px (renders at 600 × 365 desktop) |
| **Aspect ratio** | ~1.64:1 |
| **Format** | PNG or JPG (dark theme — no transparency required) |
| **Layout** | 50/50 split — left half has HTML text overlay, right half has product image |
| **Fallback bgcolor** | `#151719` (dark charcoal) |
| **VML fallback** | `v:rect` 600×365, `v:fill type="frame"` |
| **Text overlay** | HTML-overlaid (NOT baked). Left column: eyebrow "SITE-READY ESSENTIALS", headline "WORKPLACE SAFETY REFRESH", intro paragraph, CTA button |
| **Right column** | BSMYEL140 dark-card product image (HTML `<img>`, not part of banner) |
| **Alt text** | `"Industrial workplace safety products"` |
| **CTA** | "Explore Safety Products" → `https://www.safetysector.com.au/` |
| **Safe zone** | Left 50% must support white text readability. Right 50% is covered by product image. Dark, industrial aesthetic — warehouse/site/loading dock |

### Integration instructions

Same pattern as RDD — replace `background` URL and `v:fill src`:

```
<td background="NEW_URL_HERE" bgcolor="#151719" style="background:#151719 url('NEW_URL_HERE') center/cover no-repeat;">
```
```
<v:fill type="frame" src="NEW_URL_HERE" color="#151719" />
```

---

## 3. RDD BF Teaser Banner (optional)

| Field | Value |
|-------|-------|
| **HTML location** | `<!-- BANNER SLOT: BF warm-up teaser -->` comment block (near footer) |
| **Current content** | Text-only: "Planning ahead? Black Friday updates are coming this November." |
| **Max width** | 600px |
| **Background** | `#25282a` (dark grey) |
| **Treatment** | Understated — per Playbook v2.1, no countdown, no discount, no code |
| **If Codex supplies artwork** | Replace the `<p>` element inside the `<td>` with a full-width `<img>` (display:block, width:100%, max-width:600px). Keep the `bgcolor="#25282a"` as fallback |
| **Alt text** | `"Black Friday updates coming November"` |

### Artwork guidance

- Small, subtle banner — not a full hero treatment
- Dark background matching the surrounding email sections
- Text can be baked into the image OR remain as HTML (current HTML text is fine if no artwork is supplied)
- No promotional language, discounts, or urgency

---

## 4. SS BF Teaser Banner (optional)

| Field | Value |
|-------|-------|
| **HTML location** | `<!-- BANNER SLOT: BF warm-up teaser -->` comment block (pre-footer) |
| **Current content** | Text-only: "Black Friday updates are coming this November. Subscribers receive advance updates." |
| **Max width** | 600px |
| **Background** | `#090a0b` (near-black) |
| **Border** | `border-top: 1px solid #2f3133` |
| **Treatment** | Understated — matches SS dark theme |
| **If Codex supplies artwork** | Replace the `<p>` element with a full-width `<img>` (display:block, width:100%, max-width:600px). Keep `bgcolor="#090a0b"` |
| **Alt text** | `"Black Friday updates coming November"` |

### Artwork guidance

- Same constraints as RDD teaser — subtle, dark, no promo language
- Match the SS dark industrial aesthetic (#090a0b / #111315 palette)

---

## 5. Existing Asset Inventory

### RDD assets on ImageKit

| File | CDN URL |
|------|---------|
| Hero bg | `https://ik.imagekit.io/5jjsemhse/rdd/oct27-2026/RDD-Oct27-office-hero-bg.png` |
| RDD logo | `https://d3k81ch9hvuctc.cloudfront.net/company/XAUdQX/images/19434473-b495-4540-8a3c-ffe9c37a879f.png` |
| RDD brandmark | `https://d3k81ch9hvuctc.cloudfront.net/company/XAUdQX/images/6bd02fd5-f3be-4e67-8e0b-3be0d5ec4e1a.png` |

### SS assets on ImageKit

| File | CDN URL |
|------|---------|
| Hero bg | `https://ik.imagekit.io/5jjsemhse/ss/oct27-2026/SS-Oct27-industrial-hero-bg.png` |
| SS logo | `https://d3k81ch9hvuctc.cloudfront.net/company/T7SuPP/images/f4045d61-0ee2-41a3-8fbf-6281da7b3891.gif` |
| BSMYEL140 dark card | `https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/SS-BF2026-BSMYEL140-dark-card-v4.png` |
| RUBSPEHP2535 dark card | `https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/SS-BF2026-RUBSPEHP2535-dark-card-v4.png` |
| CABL03 dark card | `https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/SS-BF2026-CABL03-dark-card-v4.png` |
| EXPBAR01RW dark card | `https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/SS-BF2026-EXPBAR01RW-dark-card-v4.png` |
| MIR450AC dark card | `https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/SS-BF2026-MIR450AC-dark-card-v4.png` |
| WHEST165010 dark card | `https://ik.imagekit.io/5jjsemhse/ss/black-friday-2026/SS-BF2026-WHEST165010-dark-card-v4.png` |

---

## 6. Delivery checklist

- [ ] Upload new banner artwork to ImageKit via `npm run imagekit:upload`
- [ ] Verify HTTP 200 on the returned CDN URL
- [ ] Update both `background` and `v:fill src` URLs in the HTML
- [ ] Test in Outlook (VML fallback renders correctly)
- [ ] Test on mobile (background image scales or falls back to bgcolor)
- [ ] Verify text overlay remains readable against new artwork

---

_Spec prepared 2026-10-19. No assets invented. All existing URLs verified from prior QA._
