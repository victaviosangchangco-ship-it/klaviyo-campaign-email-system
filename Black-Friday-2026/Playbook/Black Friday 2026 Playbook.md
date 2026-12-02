# Black Friday 2026 Playbook v1.0

Oct 7, 2026 · @Bruce

## At a glance

Version 1.0, 8 Oct 2026. English edition of the Chinese playbook 《2026 黑五执行手册》; if the two ever differ, the Chinese edition wins until Bruce updates this one.

| Topic | Detail |
| --- | --- |
| Campaign period | 23 Nov 00:00 – 1 Dec 23:59 (AEDT), hard stop, no extension. Customer early access 21–22 Nov |
| Brands in | RDD (main driver), Safety Sector (light), SectorCare (gift / trust angle), Stack (EGC001 Follow Me Electric Golf Buggy only) |
| Channels in | Own sites, Google Ads, Meta paid ads (SectorCare only), Klaviyo email (RDD, SS, SC), WMP, Kogan |
| Channels out | Amazon AU, eBay, Bing, SMS |
| Which SKUs | Only what is in BF2026SKUlist issued by Bruce. Nobody adds or removes SKUs |
| How we run it | Each owner follows the rules in this playbook without waiting for approval and logs what they did; Bruce reads the daily report once a day |

| Owner | Responsible for |
| --- | --- |
| Victavios | Email (Klaviyo): email-only promo codes, customer early access |
| Regine | Websites: automatic site discount, banners on every site |
| Lorelie | Google Ads (RDD, SS, SC, Stack accounts) |
| Danilo | Meta paid ads (SectorCare only) |
| Marnyl | Marketplaces: WMP, Kogan, Bunnings, eBay, Amazon (shipping settings, listings, promotions) |
| Bruce | NetSuite data, SKU list, discount table, daily report, approvals |

## Timeline

&#91;embedded content: BF 2026 timeline · 7 Oct to 12 Dec]

Platform promotions are submitted by 13 Nov, everything is set up and tested by 18 Nov, customer early access opens 21 Nov and the campaign goes live 23 Nov. Exact deadlines are in each owner's checklist.

## Channel SKU list

Which SKUs go on which channel is decided only by "BF2026SKUlist.xlsx" issued by Bruce. Bruce pulls the data from NetSuite and calculates the list; no channel picks its own BF products. Stock means Padstow + CSG on hand combined.

**Issue dates**

- v1: 20 Oct (locked; use it for all set-up work)
- v2: 13 Nov (adjusted for latest stock, if anything changed)
- v3: 19 Nov (last version before early access)
- During the campaign: stock changes come through the daily report; the list is not reissued

**How to use each column**

| Column | Used by | How |
| --- | --- | --- |
| Own site 5% off | Regine (automatic site discount), Lorelie (GMC Promotions) | Y = include in the 5% product list |
| Email 15% code | Victavios | Y = include in the promo code's product list |
| Email hero OK | Victavios | Y = can be featured in emails (stock normal) |
| WMP / Kogan promotion | Marnyl | All "TBD" for now. Discount depth comes from Bruce's discount table, by channel and by SKU. Submit nothing before you receive it |
| Google OK | Lorelie | N = exclude from Shopping/PMax listing groups |
| Break-even ROAS | Lorelie, Danilo | If ROAS in the ad platform (GST-inclusive) is below this number, we lose money. A campaign's break-even ROAS is the average of its main SKUs |
| Stock status | Everyone | "Low stock" or "Out of stock" SKUs follow the low-stock rule |

Column headers in the file are in Chinese: 自有站 95折 = Own site 5% off; Email 85折码 = Email 15% code; Email 可主推 = Email hero OK; WMP / Kogan 促销 = WMP / Kogan promotion; 可投 Google = Google OK; 保本 ROAS = Break-even ROAS; 库存状态 = Stock status (正常 normal, 低库存 low stock, 无货 out of stock). 待定 = TBD, 缺数据 = missing data, 不适用 = not applicable.

SKUs marked "missing data" are in no promotion. These products are in no BF activity and are not on the list: Item Tier R1; Class Gift or Accessories (e.g. wheelchair accessories, scooter accessories, gifts); Class Golf Supplies except EGC001; all kits (Kit/Package). Do not put them in any promotion, email feature or BF ad. Stack has one SKU only: EGC001.

## Victavios: Email (Klaviyo)

You own two offers:

- **Email-only promo code:** 15% off in total (does not stack with or repeat the automatic 5% site discount), valid 23 Nov 00:00 – 1 Dec 23:59, sent only to email subscribers. Applies only to products with "Email 15% code = Y" in the SKU list.
- **Customer early access:** 21 Nov 00:00 – 22 Nov 23:59, a separate 15% EARLY code for everyone who has bought from that brand, two days before the public sale.

Stack has no email customers, so no BF emails for Stack. SectorCare gets campaigns only; SC flows are fixed in Q1. **Products under $10 inc GST (mostly acrylic) are not in BF emails**; they get one dedicated email before BF week. Their two Email columns in the SKU list are already N.

**Brand rules**

| Brand | Role | Tone and content |
| --- | --- | --- |
| RDD | Main GMV driver | From BF week (21 Nov) each email covers as many categories and sub-brands as possible (RDD, ErgoDC, Ergoup, Totguard, etc.), never a single category. Countdown and a clear deadline. All engaged lists |
| Safety Sector | Light | From BF week each email covers several categories, never a single one. Business tone, no hard-sell sale language |
| SectorCare | Gift / trust | "Gifts for a loved one" guide covering several SectorCare and Infinity categories. Gentle tone, no countdowns or pressure language |

**Promo codes (create in BigCommerce: Marketing > Promotions > Coupon promotion)**

| Code (proposed) | Discount | Valid (AEDT) | Sent to |
| --- | --- | --- | --- |
| RDDEARLY26 / SSEARLY26 / SCEARLY26 | 15% off | 21 Nov 00:00 – 22 Nov 23:59 | Everyone who has bought from that brand |
| RDDBF26 / SSBF26 / SCBF26 | 15% off | 23 Nov 00:00 – 1 Dec 23:59 | All email recipients of that brand |

Every code must be set up so that:

- It applies only to SKUs with "Email 15% code = Y".
- It works only on its own brand's channel. SS and SC share one store, so test that an SS code fails on the SC site and vice versa.
- It does not stack with the automatic 5% site discount. A test order during the campaign must come to 85% of list price, not 80.75%.
- Apart from the first-subscription 10% coupon, it cannot be combined with any other code.

Codes will leak to deal sites. That is fine: they only work on products on the list.

**Audiences**

| Send | RDD | Safety Sector | SectorCare |
| --- | --- | --- | --- |
| Early access (EARLY code, 21 Nov) | All past customers | All past customers | All past customers |
| BF code (preview 21 Nov, main send 24 Nov) | All engagement lists combined | 60-day active segment | All subscribers |
| Last chance (30 Nov) | 1-year active list | Engaged 240-day + customer list | All subscribers |
| Suppress | On every send from 21 Nov, exclude anyone who ordered in the last 7 days | Same | Same |

**Send calendar (every three days from 21 Nov)**

| Date | RDD | Safety Sector | SectorCare |
| --- | --- | --- | --- |
| 27 Oct – 8 Nov | Weekly cadence + one BF teaser line, no discount numbers | Weekly cadence + footer teaser | Weekly cadence, product education |
| 9–20 Nov | Weekly: category features, gift guide, mention "customer early access on 21 Nov". One of these is a low-price acrylic feature (the only email that shows products under $10) | Weekly: safety essentials | Weekly: care gift guide, no hard sell |
| 21 Nov | Past customers: early access opens, EARLY code (valid today and tomorrow); other subscribers: BF preview with the BF code, valid from 23 Nov. Several categories and sub-brands | Same, several categories | Past customers: EARLY code, gentle tone; other subscribers: gift guide preview |
| 24 Nov | BF week is on: BF code + picks across categories and sub-brands | Same, several categories | Gift guide with BF code, several categories |
| 27 Nov | Black Friday: BF code reminder, a fresh set of categories and sub-brands | Same | No send |
| 30 Nov | Cyber Monday + last chance (ends tomorrow), another fresh set of categories | Fresh categories, last chance | Gentle reminder |
| From 1 Dec | No BF emails; weekly cadence resumes 7 Dec | Weekly cadence resumes | Weekly cadence resumes |

There is no email on 23 Nov when the campaign starts, so the 21 Nov email must give non-customer subscribers the BF code early and state clearly when it starts working. No thank-you or review-request emails.

**Subscription pop-up and first-subscription coupon.** Get the email sign-up pop-up working on all four sites (RDD, SS, SC, Stack), with each sign-up going into that brand's Klaviyo list. New subscribers get a **10% coupon**: one use per person, and it can stack with other offers (the automatic 5% and the BF code). Add a BF line to the pop-up and Welcome flow: "Subscribers also get a members-only Black Friday code on 21 Nov." Test first whether BigCommerce and Shopify accept two codes on one order (10% coupon + BF code); if not, tell Bruce.

**Measuring.** GA4 UTMs are fixed after BF, so email results come from code usage in BigCommerce (orders and revenue per code) plus Klaviyo attributed revenue. Report both daily.

**Victavios's checklist**

Preparation: clean up all flows on the four sites, update templates, debug.

- [ ] **By 10/24** pick each brand's hero products from "Email hero OK = Y" in the SKU list; schedule the first warm-up email
- [ ] **10/27** sign-up pop-ups working and live on all four sites, first-subscription 10% coupon active; BF line added to the Welcome flow
- [ ] **11/9–11/20** send one low-price acrylic feature (products under $10)
- [ ] **11/13** all six codes created in BigCommerce
- [ ] **11/18** test order for every code: works on its own site, fails on the others, BF code does not stack with the 5%, the 10% first-subscription coupon stacks and works only once per person
- [ ] **11/18** the four emails (11/21, 11/24, 11/27, 11/30) built and approved by Bruce
- [ ] **11/20** 7-day purchaser suppression segments built; RDD and SS abandoned-checkout flows confirmed triggering
- [ ] **11/21, 11/24, 11/27, 11/30** send per the calendar
- [ ] **12/2 09:00** confirm all six codes have expired

## Regine: website offer and banners

Your offer: the **automatic 5% site discount**, 19 Nov 00:00 – 1 Dec 23:59. This is an own-site discount: when a customer adds a listed product to the cart, the site takes 5% off automatically, no code needed. Product pages still show the full price, so the **banner** is how customers find out. It only works on our own sites and does not affect any marketplace. Update the banners on all four sites and put the BF poster in the first banner slot.

**Setting up the automatic discount**

| Site | Where | Products |
| --- | --- | --- |
| RDD | BigCommerce: Marketing > Promotions > new Automatic promotion, 5% off | SKU list: site = RDD and "Own site 5% off = Y" |
| Safety Sector | BigCommerce, SS channel only | Site = SS and "Own site 5% off = Y" |
| SectorCare | BigCommerce, SC channel only | Site = SC and "Own site 5% off = Y" |
| Stack | Shopify: Discounts > new Automatic discount, 5% off | EGC001 only |

Every discount must start and end automatically, 23 Nov 00:00 – 1 Dec 23:59 (AEDT). It must not stack with the email BF code (a customer using the BF code gets 15% off only), but it can stack with the first-subscription 10% coupon. SS and SC share one store, so confirm each discount only works on its own channel. Early access on 21–22 Nov uses the EARLY code only; no automatic site discount then.

**Banners**

| Site | Banner content |
| --- | --- |
| RDD | 5% off sitewide + "subscribers get more", with the end date |
| Safety Sector | 5% off sitewide, clean business style |
| SectorCare | "Gifts for a loved one" style, gentle tone, no countdown |
| Stack | 5% off the Follow Me Electric Golf Buggy |

**Regine's checklist**

- [ ] **10/27** automatic discounts set up and scheduled on all four sites
- [ ] **11/6** BF banners designed for all four sites
- [ ] **11/11** test every site: listed products get 5% off automatically, unlisted products don't, no stacking with the email BF code (test with Victavios)
- [ ] **11/13** banners approved by Bruce
- [ ] **11/19** banners live on all four sites; confirm the automatic discounts are live
- [ ] **12/2** banners taken down on all four sites
- [ ] **12/2** confirm the automatic discounts have ended

## Lorelie: Google Ads

Your offer: push the **automatic 5% site discount** on Google (23 Nov – 1 Dec). Four accounts: RDD, Safety Sector, SectorCare, Stack. Stack promotes EGC001 (Follow Me Electric Golf Buggy) only. Each brand advertises only its own products.

**GMC Promotions.** Shopping ads do not show the site discount by themselves. In each brand's Merchant Center, create a promotion: "5% off selected products", no code, valid 23 Nov 00:00 – 1 Dec 23:59. Apply it only to products with "Own site 5% off = Y" in the SKU list (product filter, or a promotion\_id set in GoDataFeed). Review takes several days, so submit by 13 Nov.

**Seasonality adjustment.** Smart Bidding reacts late to a sudden jump in conversion rate. In each account go to Tools > Bid strategies > Advanced controls > Seasonality adjustments: active 27 Nov 00:00 – 1 Dec 23:59 (the five peak days from Black Friday to Cyber Monday), all Smart Bidding campaigns, with the conversion-rate uplift Bruce sets. This feature is for short events only; do not cover the whole nine-day campaign. Set it up by 31 Oct.

**Budgets.** From 23 Nov 00:00, raise each campaign's daily budget cap to 2× normal. The cap is a ceiling, not a target: the daily rules decide whether spend gets there. Restore normal budgets on 2 Dec 00:00.

**Search ads.** Add a Promotion asset (5% off, 23 Nov – 1 Dec) to Search campaigns so text ads show the offer too.

**Low-margin SKUs** stay in Shopping and PMax, watched through the daily rules. EGC001's break-even ROAS is much higher than other products; watch it separately.

**Lorelie's checklist**

- [ ] **10/31** seasonality adjustment set in all four accounts
- [ ] **11/13** GMC Promotions submitted in all four Merchant Centers
- [ ] **11/18** GMC Promotions approved (fix and resubmit the same day if rejected); Promotion assets added to Search campaigns and scheduled
- [ ] **11/23 00:00** budget caps to 2×
- [ ] **11/21–12/1 daily 09:00** act on the daily report's decision rules
- [ ] **12/2 00:00** restore normal budgets, remove Promotion assets

## Danilo: Meta paid ads (SectorCare only)

You own SectorCare's Meta paid ads, not organic social media. Scope: every product in the SKU list with site = SC and normal stock (Accessories and Gift are already off the list). The offer you push is SC's **automatic 5% site discount** (23 Nov – 1 Dec). RDD and SS do not run Meta.

**Three kinds of Meta ads**

| Ad type | What it does | When |
| --- | --- | --- |
| Video ads | Show SC hero products in use (gifts for a loved one, everyday aids for older relatives); used for prospecting | Live around 27 Oct, running to 1 Dec |
| Catalog (dynamic product) ads | Use SC's product catalog to show people the products they viewed or added to cart | Main retargeting format; BF frame added from 23 Nov |
| Image ads | Offer reminders during early access and BF | From 21 Nov |

**The Meta equivalent of Google's banner.** Meta has no platform-added offer label like GMC Promotions, and catalog ads show the full price. So put the offer into the creative yourself: add a BF frame/overlay to catalog ads with "5% OFF" and the end date; state the offer on screen and in the copy of video and image ads.

| Phase | Dates | Audience | Ads and message |
| --- | --- | --- | --- |
| Prospecting | 27 Oct – 20 Nov | Broad, lookalikes of past customers | Mainly video; "Subscribe and get a 10% coupon", bringing new visitors to the SC site |
| Early access | 21–22 Nov | Uploaded past-customer list | Image ads: "Customer early access is on; your code is in your inbox" |
| Retargeting | 23 Nov – 1 Dec | 60-day site visitors, add-to-cart non-buyers, uploaded Klaviyo lists; exclude 7-day purchasers | Catalog ads (with BF frame) + video: "5% off this week" |

- **Pixel limit:** SC's Pixel is under Meta's health-data restriction, so it can only optimise for AddToCart or ViewContent, not Purchase. Judge SC Meta results on actual site sales, not Meta-reported purchases.
- **Tone:** same as SC email: "gifts for a loved one", gentle, no countdowns.

**Danilo's checklist**

- [ ] **Around 10/27** SC video ads live (prospecting)
- [ ] **11/18** BF creatives (video, image, catalog BF frame) approved by Bruce; early-access and retargeting audiences built, Klaviyo lists uploaded
- [ ] **11/21 00:00** early-access reminder ads live
- [ ] **11/23 00:00** switch to retargeting; catalog ads get the BF frame
- [ ] **11/21–12/1 daily 09:00** act on the daily report's decision rules
- [ ] **12/2 00:00** stop BF creatives, back to normal activity

## Marnyl: Marketplaces

Your offer: **marketplace promotions**, 23 Nov – 1 Dec. Discount depth is not decided yet: Bruce is testing it and may set it by channel and by SKU; it will come as a "discount table". Amazon and eBay run no BF promotions.

**Preparation (before BF)**

- Audit the shipping settings on every marketplace (WMP, Kogan, Bunnings, eBay, Amazon) and report problems to Bruce.
- Launch Bunnings.
- Delist every product in Class Accessories or Gift from all marketplaces.

| Channel | BF action | Ads | How |
| --- | --- | --- | --- |
| WMP (Woolworths MarketPlus) | Promotion, discount per the discount table | Keep current level, judged by the daily rules | We submit the promotion in the WMP seller portal |
| Kogan | Promotion, discount per the discount table | None (tested, did not work) | Agreed with the Kogan team. When the discount table arrives, check their SKUs, discount and dates |
| Bunnings | Launch; any BF promotion depends on the discount table | None | Follow the launch plan |
| Amazon AU | Nothing | No increase | Account is at risk. No promotions, no BF deals. Account health is the only Q4 goal |

Find out WMP's submission process and deadline in advance.

**Marnyl's checklist**

- [ ] **10/16** confirm WMP's lead time for promotion submissions
- [ ] **10/24** audit shipping settings on all marketplaces; report problems to Bruce
- [ ] **10/31** delist Accessories and Gift products from all marketplaces
- [ ] **Before BF** Bunnings live
- [ ] **When the discount table arrives** submit the WMP promotion (13 Nov at the latest); confirm final discount and dates with Kogan in writing (by 13 Nov)
- [ ] **11/18** confirm Amazon has no BF promotion or deal scheduled
- [ ] **11/20** set the Omnivore buffer to 1
- [ ] **11/23 08:00** confirm promotions are live on every platform
- [ ] **11/21–12/1 daily 09:00** act on the daily report's rules
- [ ] **12/2 09:00** confirm all promotions have ended and the Omnivore buffer is restored

## Stock protection

Overselling is the most likely way BF hurts us: Amazon and eBay account health is already poor, and Omnivore sync runs about 30 minutes behind despite being described as real-time. Bruce provides the stock data.

**Buffer.** Marketplaces show Padstow + CSG on hand minus 3: 2 units held by the existing NetSuite/BigCommerce buffer, plus 1 that Marnyl sets in Omnivore (by 20 Nov, removed 2 Dec).

**Low-stock rule.** When the daily report or SKU list shows a promoted SKU as "Low stock" (Padstow + CSG on hand ≤ 3) or "Out of stock", do all of this the same day:

- Lorelie: exclude the SKU from Shopping/PMax listing groups.
- Danilo: if it is an SC product, exclude it from the Meta catalog product set.
- Marnyl: remove it from the WMP and Kogan promotions.
- Victavios: remove it from any email not yet sent.

**When to check.** Read the 08:30 daily report every day from 21 Nov to 1 Dec. 27 and 30 Nov are peak days; Bruce sends a second stock update at 14:00.

## Campaign operations (21 Nov – 1 Dec)

During the campaign, owners act on the rules below without waiting for approval and log what they did in the daily report. Bruce reads the report once a day and is called directly only for the escalation cases.

**Decision rules**

| Trigger | Action | Who | When checked |
| --- | --- | --- | --- |
| A Google campaign's ROAS yesterday was below its break-even ROAS (average of its SKUs in the SKU list) | Put that campaign's daily budget back to normal. If still below the next day, propose a further cut to Bruce | Lorelie | Daily 09:00 |
| SC Meta campaign ROAS yesterday below break-even (based on actual site sales) | Lower that campaign's budget, tell Bruce | Danilo | Daily 09:00 |
| Daily report flags a marketplace losing money yesterday | End that marketplace's promotion, tell Bruce | Marnyl | Daily 09:00 |
| A promoted SKU hits the low-stock threshold | Apply the low-stock rule (see Stock protection) | Lorelie, Danilo, Marnyl, Victavios | 08:30 report; 14:00 stock update on 27 and 30 Nov |
| A Google campaign is well above break-even and hits its cap before 18:00 | Leave it. 2× is the BF ceiling; no further increase without Bruce | Lorelie | Daily 09:00 |

**Daily routine**

1. **07:30** Bruce exports stock and yesterday's orders from NetSuite and builds the daily report.
2. **08:30** Bruce posts the report to the team chat: orders and revenue by channel, spend and ROAS by campaign, which rules triggered, stock status of every promoted SKU, and usage of each code.
3. **09:00** Owners act on the rules flagged in the report and log what they did in the "Action taken" column.
4. **All day** Lorelie watches Google, Danilo watches Meta; overspend or disapproved ads don't wait for the report.

Margin and cost figures in the report are calculated by Bruce; owners only need their own channel's row and the triggered rules.

**Call Bruce immediately if**

- A code gives the wrong discount, stacks with the 5%, or works on another brand's site.
- Checkout or any site is down.
- Amazon or eBay sends an account health warning.
- More than one order across all channels is cancelled for stock in a single day.
- Any account spends more than its 2× cap.

## After BF

Everything is switched off on 2 Dec, execution notes go to Bruce by 5 Dec, and the post-mortem is done by 12 Dec.

- [ ] **2 Dec:** each owner confirms shutdown per the last items on their checklist (codes, automatic discounts, banners, marketplace promotions, Omnivore buffer, Google budgets, Meta BF creatives)
- [ ] **5 Dec:** each owner sends Bruce their channel's execution log, problems and suggestions
- [ ] **12 Dec:** post-mortem: what to keep, stop and change for Christmas, Boxing Day and BF 2027 (all owners + Bruce)

**Q1 2027 backlog (decided):** fix GA4 UTMs; fix SectorCare's Klaviyo integration and flows; sync Klaviyo product catalogs; build an automated orders/stock/ads data pipeline. The Stack treadmill launch (Boxing Day – January) is planned separately.

## Running on defaults

Bruce is still confirming the items below. Until he does, use the default; changes will be announced.

| Item | Default | Affects |
| --- | --- | --- |
| Marketplace discount depth | TBD; Bruce issues a discount table by channel and SKU after testing | Marnyl |
| RDD and SS Thank You and Cross-Sell flows | Live by 20 Nov | Victavios |
| WMP ad budget during BF | Unchanged | Marnyl |
| Google seasonality uplift | Bruce sets it by 31 Oct | Lorelie |
