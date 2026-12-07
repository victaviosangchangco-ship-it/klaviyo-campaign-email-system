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
