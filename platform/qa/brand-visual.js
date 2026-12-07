// ---------------------------------------------------------------------------
// brand-visual.js — per-brand visual-regression QA (SS Weekly recovery,
// CLAUDE.md §6.1/§6.20/§6.21).
//
// Structural QA (validators.js) proves the HTML is email-safe. Semantic QA
// (theme-coherence.js) proves it is the RIGHT campaign. Neither one proves it
// LOOKS like the brand's approved system — a build can pass both while
// rendering RDD's visual language (solid-colour header, boxed button-style
// price, 4-across icon trust strip) under an SS subject line. This module
// closes that gap for brands with a known, approved visual contract that
// differs from the generic (RDD-modeled) components.
//
// Only SS has checks today (the brand that regressed). A brand with no
// contract defined here returns a single 'pass' finding — this module never
// blocks a brand it doesn't know about.
// ---------------------------------------------------------------------------

'use strict';

const { finding } = require('./validators');
const { isPlanningLanguage } = require('../ai/copy');

function checkSsWeeklyVisualContract(html, brand, pkg) {
  if (!brand || brand.code !== 'SS') {
    return [finding('pass', 'brand-visual-contract', 'No brand-specific visual contract defined for this brand; nothing to check.', 'platform/qa/brand-visual.js')];
  }

  const findings = [];

  // 1. Solid ACCENT_COLOR header block regression (RDD's approved treatment,
  //    not SS's — SS's approved header is white with a bottom divider).
  const headerMatch = html.match(/<body[\s\S]*?<table[^>]*>/i);
  const accent = (brand.designTokens && brand.designTokens.ACCENT_COLOR || '').toLowerCase();
  if (headerMatch && accent && headerMatch[0].toLowerCase().includes(`bgcolor="${accent}"`)) {
    findings.push(finding(
      'blocker',
      'ss-visual-header',
      `Header renders as a solid ${accent} block — SS's approved header is white with a bottom divider, not a coloured block (RDD's treatment).`,
      'CLAUDE.md §6.1'
    ));
  } else {
    findings.push(finding('pass', 'ss-visual-header', 'Header is not a solid accent-colour block.', 'CLAUDE.md §6.1'));
  }

  // 2. Generic dashboard-style section summary (tinted panel + "In Stock"
  //    pill) — SS's approved section framing is a plain accent bar, no panel.
  if (/background:#fbeaea|bgcolor="#fbeaea"/i.test(html) || />In Stock<\/span>/i.test(html)) {
    findings.push(finding(
      'blocker',
      'ss-visual-section-heading',
      'Section heading renders as a tinted panel with an "In Stock" badge — SS\'s approved framing is a plain white background with a short accent bar, no panel or badge.',
      'CLAUDE.md §6.21'
    ));
  } else {
    findings.push(finding('pass', 'ss-visual-section-heading', 'No generic tinted-panel section summary detected.', 'CLAUDE.md §6.21'));
  }

  // 3. Boxed button-style product price (class="pricebtn") — SS's approved
  //    card renders price as plain accent-colour text, never a filled button.
  if (/class="pricebtn"/i.test(html)) {
    findings.push(finding(
      'blocker',
      'ss-visual-price-button',
      'Product price renders inside a filled button (class="pricebtn") — SS\'s approved card shows price as plain accent-colour text, no button chrome.',
      'CLAUDE.md §6.17'
    ));
  } else {
    findings.push(finding('pass', 'ss-visual-price-button', 'No boxed button-style price detected.', 'CLAUDE.md §6.17'));
  }

  // 4. Internal/planning copy leaking into customer-facing text (hero body,
  //    intro paragraphs, preview text) — CLAUDE.md §9/§5.
  const copyFields = [
    ['heroBody', pkg && pkg.heroBody],
    ['preheader', pkg && pkg.preheader],
    ...((pkg && pkg.introParas) || []).map((p, i) => [`introParas[${i}]`, p]),
  ];
  const leaked = copyFields.filter(([, text]) => isPlanningLanguage(text));
  if (leaked.length) {
    findings.push(finding(
      'blocker',
      'ss-visual-planning-copy',
      `Planning/internal language reached customer-facing copy: ${leaked.map(([k, t]) => `${k}="${t}"`).join('; ')}.`,
      'CLAUDE.md §9/§5'
    ));
  } else {
    findings.push(finding('pass', 'ss-visual-planning-copy', 'No planning/internal language detected in customer-facing copy.', 'CLAUDE.md §9/§5'));
  }

  // 5. Trust cards — must be a single-row 4-column layout (one <tr> with four
  //    .trust-card cells at 25% width), matching the approved RDD open layout.
  const trustCardCount = (html.match(/class="trust-card"/gi) || []).length;
  if (trustCardCount !== 4) {
    findings.push(finding(
      'blocker',
      'ss-visual-trust-cards',
      `Expected exactly 4 trust-card cells, found ${trustCardCount}.`,
      'platform/qa/brand-visual.js'
    ));
  } else {
    const trustBlockMatch = html.match(/Why Australian businesses trust[\s\S]*?<\/table>\s*<\/td>\s*<\/tr>\s*<\/table>/i);
    if (trustBlockMatch) {
      const trustBlock = trustBlockMatch[0];
      const trRows = trustBlock.match(/<tr>[\s\S]*?<\/tr>/gi) || [];
      const rowsWithCards = trRows.filter(r => /class="trust-card"/i.test(r));
      if (rowsWithCards.length !== 1) {
        findings.push(finding(
          'blocker',
          'ss-visual-trust-cards',
          `Trust cards are not in a single-row 4-column layout — found ${rowsWithCards.length} row(s) with cards instead of 1.`,
          'platform/qa/brand-visual.js'
        ));
      } else {
        findings.push(finding('pass', 'ss-visual-trust-cards', 'Trust cards render as a 4-column single row.', 'platform/qa/brand-visual.js'));
      }
    } else {
      findings.push(finding('pass', 'ss-visual-trust-cards', 'Trust cards present (structure check inconclusive).', 'platform/qa/brand-visual.js'));
    }
  }

  // 6. Trust card heading font-size — must be 14px (approved W36/W38 contract),
  //    not 12px (the pre-fix SMALL_SIZE drift).
  const trustHeadingMatch = html.match(/class="trust-card"[\s\S]*?font-size:(\d+)px;[^"]*font-weight:700/i);
  if (trustHeadingMatch && parseInt(trustHeadingMatch[1], 10) < 14) {
    findings.push(finding(
      'warn',
      'ss-visual-trust-heading-size',
      `Trust card heading font-size is ${trustHeadingMatch[1]}px — approved SS contract is 14px.`,
      'platform/qa/brand-visual.js'
    ));
  } else {
    findings.push(finding('pass', 'ss-visual-trust-heading-size', 'Trust card heading font-size is within the approved range.', 'platform/qa/brand-visual.js'));
  }

  // 7. CTA button — must use the SS approved mobile-compatible .tap class with
  //    padding-based sizing, not a generic min-height/line-height approach.
  const ctaMatch = html.match(/class="tap"[^>]*style="[^"]*padding:(\d+)px\s+(\d+)px/i);
  if (ctaMatch) {
    const vPad = parseInt(ctaMatch[1], 10);
    const hPad = parseInt(ctaMatch[2], 10);
    if (vPad > 22 || hPad > 50) {
      findings.push(finding(
        'warn',
        'ss-visual-cta-padding',
        `CTA padding ${vPad}px ${hPad}px exceeds the approved SS compact range (18px 40px).`,
        'platform/qa/brand-visual.js'
      ));
    } else {
      findings.push(finding('pass', 'ss-visual-cta-padding', 'CTA padding is within the approved SS range.', 'platform/qa/brand-visual.js'));
    }
  }

  // 8. Contact block — approved W38 typography contract: tel:/mailto: links
  //    must exist, render in the SS accent colour, AND carry the same bold
  //    visual weight as W38 ("02 9790 2182 | sales@safetysector.com.au").
  //    Colour alone is not sufficient — base-head's
  //    `.unstyle-auto-detected-links a { font-weight:inherit !important }`
  //    (Gmail/iOS auto-link neutralisation) silently flattens a plain
  //    `font-weight:700` back to the parent's regular weight; only
  //    `font-weight:700 !important` survives it. This exact drift shipped
  //    once already (SS-2026-35 v13/v14) before this check existed.
  const contactAccent = accent || '#e11b22';
  const phoneMatch = html.match(/<a\s+href="tel:[^"]*"[^>]*style="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i);
  const emailMatch = html.match(/<a\s+href="mailto:[^"]*"[^>]*style="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i);

  if (!phoneMatch) {
    findings.push(finding('blocker', 'ss-visual-contact-phone-missing', 'No tel: link found in the contact block.', 'platform/qa/brand-visual.js'));
  }
  if (!emailMatch) {
    findings.push(finding('blocker', 'ss-visual-contact-email-missing', 'No mailto: link found in the contact block.', 'platform/qa/brand-visual.js'));
  }

  function checkContactLink(kind, m) {
    if (!m) return;
    const anchorStyle = m[1];
    const innerHtml = m[2];
    const spanMatch = innerHtml.match(/<span[^>]*style="([^"]*)"/i);
    const boldRe = /font-weight:\s*700\s*!important/i;
    const colorRe = new RegExp(`color:\\s*${contactAccent.replace('#', '#?')}\\s*!important`, 'i');

    const anchorBold = boldRe.test(anchorStyle);
    const anchorColor = colorRe.test(anchorStyle);
    if (!anchorColor || !anchorBold) {
      findings.push(finding(
        'blocker',
        `ss-visual-contact-${kind}-anchor-style`,
        `${kind} anchor is missing ${!anchorColor ? `!important ${contactAccent} colour` : ''}${!anchorColor && !anchorBold ? ' and ' : ''}${!anchorBold ? '!important font-weight:700' : ''} — will render lighter/darker than the approved W38 contact block.`,
        'platform/qa/brand-visual.js'
      ));
    } else {
      findings.push(finding('pass', `ss-visual-contact-${kind}-anchor-style`, `${kind} anchor carries !important accent colour + bold weight.`, 'platform/qa/brand-visual.js'));
    }

    // Gmail-safe pattern: when an inner <span> wrap is present (the
    // countermeasure for `.unstyle-auto-detected-links a` neutralising the
    // anchor), it must carry its OWN !important colour + weight — relying on
    // inheritance from the (already-neutralised) anchor is what caused the drift.
    if (spanMatch) {
      const spanStyle = spanMatch[1];
      const spanBold = boldRe.test(spanStyle);
      const spanColor = colorRe.test(spanStyle);
      if (!spanColor || !spanBold) {
        findings.push(finding(
          'blocker',
          `ss-visual-contact-${kind}-span-style`,
          `${kind} inner <span> is missing ${!spanColor ? '!important accent colour' : ''}${!spanColor && !spanBold ? ' and ' : ''}${!spanBold ? '!important font-weight:700' : ''} — Gmail's auto-link neutralisation can still flatten this link to regular weight/default colour.`,
          'platform/qa/brand-visual.js'
        ));
      } else {
        findings.push(finding('pass', `ss-visual-contact-${kind}-span-style`, `${kind} inner span carries !important accent colour + bold weight (Gmail-safe).`, 'platform/qa/brand-visual.js'));
      }
    }
  }

  checkContactLink('phone', phoneMatch);
  checkContactLink('email', emailMatch);

  // 9. Product card descriptions — SS's approved card REQUIRES a short factual
  //    description between the product title and price. Empty = BLOCKER.
  const pdcPattern = /class="pnc"[\s\S]*?<(?:p|a)[^>]*>([\s\S]*?)<\/(?:p|a)>[\s\S]*?class="pdc"[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/gi;
  let pdcMatch;
  let totalPdc = 0;
  let emptyPdc = 0;
  let titleDupPdc = 0;
  let placeholderPdc = 0;
  const PLACEHOLDER_RE = /^(lorem ipsum|placeholder|tbd|todo|test description|insert|description here|n\/a)\.?$/i;
  const descLengths = [];
  while ((pdcMatch = pdcPattern.exec(html)) !== null) {
    totalPdc++;
    const title = pdcMatch[1].replace(/<[^>]+>/g, '').trim();
    const desc = pdcMatch[2].trim();
    if (!desc) { emptyPdc++; continue; }
    if (PLACEHOLDER_RE.test(desc)) { placeholderPdc++; continue; }
    const normTitle = title.toLowerCase().replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').replace(/\.$/, '');
    const normDesc = desc.toLowerCase().replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').replace(/\.$/, '');
    if (normDesc === normTitle) titleDupPdc++;
    descLengths.push(desc.length);
  }
  // Paired-row length balance (SS-2026-36): the two cards in a product-grid row
  // share one <tr>; a description that runs much longer than its pair overflows
  // the fixed-height `.pdc` cell to a 3rd line, and Outlook's Word engine does
  // not honour the percentage-height stretch that keeps the shorter card's
  // visible bordered box matched to it — so the pair visibly misaligns there
  // even though the shared-row mechanism is structurally correct. This is a
  // warn, not a blocker: an occasional imbalance is a copy-quality nit, not a
  // broken build.
  const DESC_PAIR_DIFF_WARN = 15;
  let imbalancedPairs = 0;
  for (let i = 0; i + 1 < descLengths.length; i += 2) {
    if (Math.abs(descLengths[i] - descLengths[i + 1]) > DESC_PAIR_DIFF_WARN) imbalancedPairs++;
  }
  if (imbalancedPairs > 0) {
    findings.push(finding(
      'warn',
      'ss-visual-product-descriptions-pair-imbalance',
      `${imbalancedPairs} product-grid row(s) pair a much longer description against a much shorter one — shorten the longer side to roughly 6-12 words so both cards stay 2 lines tall (Outlook does not stretch the shorter card to match).`,
      'platform/qa/brand-visual.js'
    ));
  }
  if (totalPdc > 0 && emptyPdc > 0) {
    findings.push(finding(
      'blocker',
      'ss-visual-product-descriptions-empty',
      `${emptyPdc} of ${totalPdc} product card(s) have empty descriptions — SS's approved card requires IMAGE → NAME → DESCRIPTION → PRICE.`,
      'platform/qa/brand-visual.js'
    ));
  }
  if (totalPdc > 0 && titleDupPdc > 0) {
    findings.push(finding(
      'blocker',
      'ss-visual-product-descriptions-title-dup',
      `${titleDupPdc} of ${totalPdc} product card description(s) are identical to the product title — description must add information beyond the name.`,
      'platform/qa/brand-visual.js'
    ));
  }
  if (totalPdc > 0 && placeholderPdc > 0) {
    findings.push(finding(
      'blocker',
      'ss-visual-product-descriptions-placeholder',
      `${placeholderPdc} of ${totalPdc} product card description(s) contain placeholder text — descriptions must be grounded in verified BigCommerce product data.`,
      'platform/qa/brand-visual.js'
    ));
  }
  if (totalPdc > 0 && emptyPdc === 0 && titleDupPdc === 0 && placeholderPdc === 0) {
    findings.push(finding('pass', 'ss-visual-product-descriptions', `All ${totalPdc} product card descriptions are populated, non-duplicate, and non-placeholder.`, 'platform/qa/brand-visual.js'));
  }

  // Heading typography — "Got a question? We're here to help." must keep the
  // approved W38 weight/size (Arial Black, 16px, 800) so it doesn't get lost
  // next to a now-correctly-bold phone/email line.
  if (/Got a question\? We're here to help\./i.test(html)) {
    const headingTagMatch = html.match(/<p[^>]*style="([^"]*)"[^>]*>Got a question\? We're here to help\./i);
    const headingOk = headingTagMatch && /font-weight:\s*800/i.test(headingTagMatch[1]) && /font-size:\s*16px/i.test(headingTagMatch[1]);
    if (!headingOk) {
      findings.push(finding(
        'warn',
        'ss-visual-contact-heading-typography',
        'Contact block heading does not match the approved W38 typography (Arial Black, 16px, weight 800).',
        'platform/qa/brand-visual.js'
      ));
    } else {
      findings.push(finding('pass', 'ss-visual-contact-heading-typography', 'Contact block heading matches the approved W38 typography.', 'platform/qa/brand-visual.js'));
    }
  }

  return findings;
}

// RDD Weekly footer: Automation: RDD-2026-40 is the approved visual and
// structural authority. The generic footer intentionally strips optional
// contact/social content when facts are not confirmed; RDD now has confirmed
// facts and a dedicated component, so a generic legal-only fallback is a
// release blocker rather than an acceptable degradation.
function checkRddWeeklyVisualContract(html, brand) {
  if (!brand || brand.code !== 'RDD') return [];

  const findings = [];
  const expect = (ok, rule, message) => findings.push(finding(
    ok ? 'pass' : 'blocker', rule, message, 'Automation: RDD-2026-40 / platform/qa/brand-visual.js'
  ));
  const orange = ((brand.designTokens && brand.designTokens.FOOTER_CONTACT_COLOR) || '#F58220')
    .replace('#', '#?');

  // An explicit centre-aligned presentation table keeps the RDD mark centred
  // in Outlook and clients that do not honour text-align on a linked block img.
  expect(/class="[^"]*\brdd-weekly-header\b[^"]*"[\s\S]*?<td\s+align="center"[\s\S]*?<table[^>]*\salign="center"/i.test(html),
    'rdd-visual-header-centred', 'RDD Weekly header uses an explicitly centred, email-safe logo table.');

  // RDD-2026-37 establishes the approved concise lead immediately below the
  // Hero: a short orange rule, then one heading and one supporting sentence.
  expect(/class="[^"]*\brdd-weekly-intro\b[^"]*"[\s\S]*?width="40"\s+height="3"[\s\S]*?background:#f47c20/i.test(html),
    'rdd-visual-intro-accent', 'RDD Weekly intro preserves the approved short orange accent line beneath the Hero.');

  // The RDD-2026-40 trust bar is part of the approved lower-area system, not
  // a generic optional embellishment. Its absence or drift is a release blocker.
  expect(/class="rdd-weekly-trust[^\"]*"/i.test(html), 'rdd-visual-trust-component',
    'RDD Weekly uses the approved dedicated trust-bar component.');
  expect(/We've got you covered/i.test(html), 'rdd-visual-trust-heading',
    'RDD Weekly trust bar includes the approved “We\'ve got you covered” heading.');
  const trustItems = [
    ['shipping', 'Australia-Wide Shipping', 'Fast dispatch nationwide'],
    ['quality', 'Quality Displays', 'Built for business'],
    ['returns', 'Easy Returns', 'Hassle-free process'],
    ['support', 'Expert Support', '(02) 9708 5288'],
  ];
  for (const [key, label, sub] of trustItems) {
    expect(html.includes(label) && html.includes(sub), `rdd-visual-trust-${key}`,
      `RDD Weekly trust bar includes “${label}” and “${sub}”.`);
  }
  expect((html.match(/class="trust-card"/gi) || []).length === 4 && /rdd-weekly-trust[\s\S]*?width="25%"/i.test(html),
    'rdd-visual-trust-four-column', 'RDD Weekly trust bar preserves four equal desktop columns.');

  // The marker belongs only to footer.rdd.html. Its absence proves that the
  // generic legal-only footer was selected or the component regressed.
  expect(/class="[^"]*\brdd-weekly-footer\b[^"]*"/i.test(html), 'rdd-visual-footer-component',
    'RDD Weekly footer uses the approved dedicated footer component, not the generic legal-only fallback.');
  expect(/Got questions\? We(?:&#39;|')re here to help\./i.test(html), 'rdd-visual-footer-contact-heading',
    'RDD Weekly footer includes the centred approved help/contact heading.');
  expect(new RegExp(`<a\\s+href="mailto:[^"]+"[^>]*style="[^"]*color:\\s*${orange}`, 'i').test(html),
    'rdd-visual-footer-email', 'RDD Weekly footer includes an RDD-orange email link.');
  expect(new RegExp(`<a\\s+href="https://www\\.retaildisplaydirect\\.com\\.au/"[^>]*style="[^"]*color:\\s*${orange}`, 'i').test(html),
    'rdd-visual-footer-website', 'RDD Weekly footer includes an RDD-orange website link.');
  expect(/\(02\)\s*9708\s*5288/.test(html), 'rdd-visual-footer-phone',
    'RDD Weekly footer includes the approved phone number.');
  expect(/https:\/\/www\.facebook\.com\/retaildisplaydirect/i.test(html) &&
      /alt="Retail Display Direct on Facebook"/i.test(html), 'rdd-visual-footer-facebook',
    'RDD Weekly footer includes the approved centred Facebook icon/link.');
  expect(/https:\/\/www\.instagram\.com\/retaildisplaydirect\//i.test(html) &&
      /alt="Retail Display Direct on Instagram"/i.test(html), 'rdd-visual-footer-instagram',
    'RDD Weekly footer includes the approved centred Instagram icon/link.');
  expect(/Retail Display Direct Pty Ltd[\s\S]*?3 Wordie Place, Padstow, NSW 2211, Australia/i.test(html) &&
      /\{% unsubscribe_link %\}/i.test(html) && /privacy-policy\//i.test(html),
    'rdd-visual-footer-legal', 'RDD Weekly footer includes the centred company, address, unsubscribe, and privacy block.');
  expect(/class="[^"]*\brdd-weekly-footer\b[^"]*"[\s\S]*?<td\s+align="center"/i.test(html),
    'rdd-visual-footer-centred', 'RDD Weekly footer uses centred table-based content.');

  // Product card description quality — category labels alone are not descriptions.
  const CATEGORY_ONLY_RE = /^(monitor mount|sit stand desk|desk accessories?|tv stands?|projector screen|cable management)\.?\s*$/i;
  const PLACEHOLDER_RE = /^(lorem ipsum|placeholder|tbd|todo|test description|insert|description here|n\/a)\.?$/i;
  const pdcPat = /class="pnc"[\s\S]*?<(?:p|a)[^>]*>([\s\S]*?)<\/(?:p|a)>[\s\S]*?class="pdc"[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/gi;
  let pdcM;
  let rddTotal = 0, rddEmpty = 0, rddCatOnly = 0, rddTitleDup = 0, rddPlaceholder = 0;
  while ((pdcM = pdcPat.exec(html)) !== null) {
    rddTotal++;
    const title = pdcM[1].replace(/<[^>]+>/g, '').trim();
    const desc = pdcM[2].trim();
    if (!desc) { rddEmpty++; continue; }
    if (PLACEHOLDER_RE.test(desc)) { rddPlaceholder++; continue; }
    if (CATEGORY_ONLY_RE.test(desc)) { rddCatOnly++; continue; }
    const nt = title.toLowerCase().replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').replace(/\.$/, '');
    const nd = desc.toLowerCase().replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').replace(/\.$/, '');
    if (nd === nt) rddTitleDup++;
  }
  if (rddTotal > 0 && rddEmpty > 0) {
    findings.push(finding('blocker', 'rdd-visual-product-desc-empty',
      `${rddEmpty}/${rddTotal} product card(s) have empty descriptions.`, 'platform/qa/brand-visual.js'));
  }
  if (rddTotal > 0 && rddCatOnly > 0) {
    findings.push(finding('blocker', 'rdd-visual-product-desc-category-only',
      `${rddCatOnly}/${rddTotal} product card(s) show only a category label instead of a product-specific description.`, 'platform/qa/brand-visual.js'));
  }
  if (rddTotal > 0 && rddTitleDup > 0) {
    findings.push(finding('blocker', 'rdd-visual-product-desc-title-dup',
      `${rddTitleDup}/${rddTotal} product card description(s) are identical to the product title.`, 'platform/qa/brand-visual.js'));
  }
  if (rddTotal > 0 && rddPlaceholder > 0) {
    findings.push(finding('blocker', 'rdd-visual-product-desc-placeholder',
      `${rddPlaceholder}/${rddTotal} product card(s) contain placeholder text.`, 'platform/qa/brand-visual.js'));
  }
  if (rddTotal > 0 && rddEmpty === 0 && rddCatOnly === 0 && rddTitleDup === 0 && rddPlaceholder === 0) {
    findings.push(finding('pass', 'rdd-visual-product-desc', `All ${rddTotal} product card descriptions are professional and product-specific.`, 'platform/qa/brand-visual.js'));
  }

  // Product-card brandmark (RDD-2026-W32 authority, CLAUDE.md Task Router
  // "Lock RDD brandmark" requirement) — every product card must carry exactly
  // one small top-right brandmark image, using the brand's CURRENT logo asset
  // (config/brands/RDD.config.json logo.url), never a stale/duplicated/missing
  // one. Card count is anchored on `.pimg` (one per card, structure-locked)
  // rather than a hardcoded campaign product count, so this check applies to
  // any future RDD Weekly build regardless of product count.
  const cardCount = (html.match(/class="pimg"/gi) || []).length;
  const brandmarkImgs = [...html.matchAll(/<img[^>]*class="brandmark"[^>]*>/gi)];
  const expectedBrandmarkUrl = (brand.brandmark && brand.brandmark.url && brand.brandmark.url.value) || (brand.logo && brand.logo.url && brand.logo.url.value);
  if (cardCount > 0) {
    if (brandmarkImgs.length !== cardCount) {
      findings.push(finding(
        'blocker',
        'rdd-visual-brandmark-count',
        `Expected exactly ${cardCount} product-card brandmark(s) (one per card), found ${brandmarkImgs.length} — missing or duplicated brandmark.`,
        'platform/qa/brand-visual.js'
      ));
    } else {
      findings.push(finding('pass', 'rdd-visual-brandmark-count', `All ${cardCount} product card(s) carry exactly one brandmark.`, 'platform/qa/brand-visual.js'));
    }
    const wrongAsset = expectedBrandmarkUrl
      ? brandmarkImgs.filter((m) => !m[0].includes(expectedBrandmarkUrl))
      : [];
    if (expectedBrandmarkUrl && wrongAsset.length) {
      findings.push(finding(
        'blocker',
        'rdd-visual-brandmark-asset',
        `${wrongAsset.length} brandmark(s) do not use the current brand logo asset (${expectedBrandmarkUrl}) — wrong/stale image.`,
        'platform/qa/brand-visual.js'
      ));
    } else if (expectedBrandmarkUrl) {
      findings.push(finding('pass', 'rdd-visual-brandmark-asset', 'All brandmarks use the current brand logo asset.', 'platform/qa/brand-visual.js'));
    }
    const wrongPlacement = brandmarkImgs.filter((m) => !/width="15"\s+height="15"/.test(m[0]));
    const misalignedRows = (html.match(/<tr><td\s+align="right"[^>]*><img[^>]*class="brandmark"/gi) || []).length;
    if (wrongPlacement.length || misalignedRows !== brandmarkImgs.length) {
      findings.push(finding(
        'blocker',
        'rdd-visual-brandmark-placement',
        `${wrongPlacement.length} brandmark(s) are not 15x15px and/or not top-right aligned in their own row — must match the RDD-2026-W32 authority (align="right", width="15" height="15", class="brandmark").`,
        'platform/qa/brand-visual.js'
      ));
    } else {
      findings.push(finding('pass', 'rdd-visual-brandmark-placement', 'All brandmarks are 15x15px, top-right aligned in their own row.', 'platform/qa/brand-visual.js'));
    }
  }

  return findings;
}

module.exports = { checkSsWeeklyVisualContract, checkRddWeeklyVisualContract };
