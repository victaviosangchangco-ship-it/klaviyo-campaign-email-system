# Weekly Campaign masters

The approved December 8 V2 design foundation is versioned under `Masters/`. The authoritative brand and cadence mapping is `MASTER_FILES` in [weekly-master.js](../../platform/render/weekly-master.js). The existing Campaign ID pipeline selects the mapped master after it resolves a regular Weekly campaign and verifies products. The older skeletons support existing specialised and historical workflows.

## Fixed design

- RDD retains the official orange header, product brand marks, compact orange prices and approved PNG Trust Cards. Its stock eyebrow is optional and requires a successful live inventory check.
- Safety Sector retains the white logo header, industrial cards, red linked prices and approved PNG Trust Cards.
- SectorCare retains the white logo header, editorial typography, slate price buttons and original Trust Cards. Its verified hero product leads the grid when the product is supplied in the campaign data.
- Each master owns the container, backgrounds, hero and intro geometry, product card and image sizes, centred odd-row structure, responsive CSS, footer and unsubscribe tag.

## Campaign data and operation

The pipeline fills the subject, preview, hero artwork and click destination, introduction, product order, image URLs, names, categories, prices and minimum orders from the campaign package. Product count comes from that package. If a campaign provides no hero destination, use the brand-configured storefront URL, as the existing renderer does. The Lark cadence or a documented entry in config/cadence-defaults.json classifies the workflow. Live RDD and SectorCare runs review the configured Lark Product Launch Tracker and record matching SKU activations in QA. A New Arrival row requires an explicit eligibility decision with a verified first-public date and source. A completed listing draft or an empty launch-email stage does not establish eligibility. Review previous campaign exposure before certifying a new label. Recipient settings and tracking remain in the existing Klaviyo workflow and are subject to its audience approval gate.

Use the Campaign ID entry point and review its generated working copy. A missing mapped master stops a regular Weekly run. The draft route stops before a Klaviyo write until the operator confirms the resolved audiences and exclusions with `--audience-confirmed`. Preserve the versioned master and prior campaign files when updating campaign content. Make permanent design changes only with explicit approval.

## Product count

A regular Weekly campaign (cadence weekly, no promotion or special type) targets **25 unique products** for every brand (`product.weeklyDefaultCount` in the brand config). A campaign's own `product_count` or a manual brief's `product_count` overrides it. Every other campaign type keeps its own default. The target is never met by padding: if fewer than 25 eligible, in-stock, theme-relevant products exist, the run stops with `INSUFFICIENT_IN_STOCK_THEME_RELEVANT_PRODUCTS` and the counts, and a human decides (broaden the categories or set a lower `product_count`). An odd final card is centred by the master.

## Supported commands

Claude Code and Codex use the same CLI and the same `MASTER_FILES` mapping.

| Brand | Mode | Command |
| --- | --- | --- |
| RDD | Calendar Campaign ID | `node platform/engine/cli.js "Run this campaign: RDD-2026-43"` (add `--dry-run` to preview only) |
| SS | Calendar Campaign ID | `node platform/engine/cli.js "Run this campaign: SS-2026-36"` (add `--dry-run` to preview only) |
| SC | Manually planned brief | `node platform/engine/cli.js create --brand SC --brief <path-to-brief.json> --dry-run` |

### SectorCare manual brief

SectorCare has no Lark calendar by design; campaign direction is set manually from Bruce's guidelines. `--brief` accepts a JSON file (see `manual-brief.example.json`) with `send_date`, `subject_line`, `key_topic` and `product_categories` (required) plus optional `preview_text`, `tone`, `notes`, `campaign_id`, `campaign_name`, `product_count`. It bypasses Lark only, only for brands without a configured calendar (it is refused for RDD and SS), and is not valid with `--klaviyo`. The run still verifies products, stock and prices live, reviews the Product Launch Tracker, requires a campaign-specific hero (a hosted file `sc-<year>-<week>-*` in `Image kit hosting/sc/hero-banners/` or an entry in `config/campaign-heroes.json` for the campaign id), renders the approved SC master and runs QA. It builds the review draft only. To place an approved draft into an existing Klaviyo Draft use `npm run sync:campaign -- --brand SC --campaign <id>`, which keeps the audience guard. Audience is confirmed at that step, not in the brief.

Safety Sector has no Product Launch Tracker, so its runs report that limitation and a New Arrival label needs explicit verified evidence.
