# CLAUDE.md — Klaviyo Campaign Email System (Production)

Lean operational router. Read only the files required for the current task — never recursively load
every linked document. Detailed standards live in `Standards/`, components in `Components/`, brand
facts in `03-Brands MD Files/`, playbooks in `Playbooks/`. Full legacy reference: `Archive/CLAUDE-LEGACY.md`
(archival — MUST NOT be loaded during normal campaign generation).

---

## 1. Project Role

- **Production** workspace for email campaigns — briefed, generated, reviewed, shipped.
- **Completely separate** from the Klaviyo Flow project.
- The BRD defines *what/why/standards*; this workspace *executes* them. Never blur the two.

## 2. Source of Truth Hierarchy

On conflict, the higher source wins:

1. **BRD** — `BRD.md` (compiled, read-only). Edit sources in `00-…`–`09-…` folders, never BRD.md.
2. **Brand facts** — `03-Brands MD Files/<CODE>.md`.
3. **Visual system** — `Shared/design-tokens.md` + `Shared/Fonts/font-stacks.md`.
4. **The send's `Brief/`** — the specific campaign instance.

Shared governance layers (`Shared/Engineering/`) and standards (STD-CREATIVE, STD-DESIGN, STD-HERO,
Cerberus) sit above this list on conflict. See `Shared/Engineering/Engineering-Document-Relationships.md`.

> `BrandConfig.md` and `Design.md` do not exist here — they are Flow-project documents.

## 3. Context-Efficiency Policy

**Read only files required for the current task.**

- Do not recursively read every linked document.
- Do not read previous campaigns or historical reviews unless the task requires comparison/debugging.
- Prefer targeted sections/searches over loading an entire large reference document.
- `Archive/CLAUDE-LEGACY.md` is archival. MUST NOT be loaded during normal campaign generation.
- Reusable findings belong in the appropriate canonical standard or runtime contract.
  Do not grow CLAUDE.md unless the rule applies to nearly every task in this repository.
- Do not load the full BRD.md for every campaign — use only if requirements are ambiguous.
- Do not load the full `config/campaign-calendar.generated.json` — resolve campaigns through the
  calendar service (`getCampaignById`, `getCampaignByWeek`, `getNextCampaign`).
- Do not automatically load `Shared/design-tokens.md` or `Shared/Fonts/font-stacks.md` — normal
  generation uses values already baked into components/templates. Load only for visual system decisions.

## 4. Task Router — load ONLY what the task needs

**Cadence vs topic_category_slug vs campaign_type — THREE separate concepts, not two
(disambiguated 2026-09 — a prior version of this section used "campaign_type" for two
different things):**
- **`cadence`** = structural workflow (weekly, monthly, product-launch, holiday, seasonal,
  category, clearance, brand-story, educational, automation). Determines: playbook, template
  family, folder path, structural workflow. Use cadence to select the Playbook.
- **`topic_category_slug`** (Calendar Service field; was named `campaign_type` before the
  2026-09 rename) = a slug DERIVED from the calendar's topic/type text (product-insights,
  promotional-sale, holiday-gifting, clearance, educational-tips, etc.). Determines: messaging
  approach, content emphasis, promotional vs editorial treatment. Use it for content decisions.
- **`campaign_type`** (a real Lark planning-taxonomy column, added 2026-09-18) = a human
  SINGLE_SELECT: Product Focus / Seasonal / BAU / Promo / Educational. Planning-tier only
  today — carried through import as a passthrough extra, not read by any generation/Klaviyo
  code path. Do not confuse it with `topic_category_slug` above; they come from different Lark
  columns and mean different things despite once sharing a name.
- **Resolve campaigns through the calendar service** (`getCampaignById`, `getCampaignByWeek`,
  `getNextCampaign`). Do NOT load the full `config/campaign-calendar.generated.json` into prompt
  context.
- **Calendar source of truth: live Lark (default), generated JSON is an explicit fallback
  only.** `--calendar json` opts into `config/campaign-calendar.generated.json`, which is
  refused if it is >= 10 days stale (`--allow-stale-calendar` overrides). A stale JSON export
  previously caused a wrong date/topic/audience to resolve for a live campaign — never trust it
  as current without checking `_generatedAt`.
- **Only `pending`/unset-status calendar rows resolve automatically.** `sent`, `superseded`,
  `archived`, and `cancelled` rows are excluded from week/next-campaign auto-resolution (not
  from an explicit `--campaign <id>` lookup, which always works). Never hand-pick a superseded
  row's content for a new send — check `status` first.
- **Minimum fields a calendar row needs for a reliable Klaviyo draft:** `campaign_id`,
  `scheduled_date`, `subject_line`, `product_categories` (resolvable to a real in-stock
  BigCommerce category), `audience_type` + `audience_name`/`audience_id` for at least one of
  list/segment, `key_topic`, and a cadence signal (a structural id token or an explicit
  `cadence` column). `audience_name` must match a REAL, currently-live Klaviyo list/segment —
  the draft service refuses loudly (never silently substitutes) if it doesn't resolve.
- **Multi-category `product_categories` is supported** (comma-separated, e.g. "Rope Barriers
  and Posts, Retractable Barriers and Posts, Expandable Barriers") — products are resolved and
  merged across every named category. If ANY part fails to resolve, the whole campaign STOPS
  rather than silently dropping part of the stated theme.
- **If cadence is null or unresolvable: STOP and report.** Never guess a cadence.

**Campaign resolution precedence:**
- **`--campaign <id>`** = exact campaign_id lookup. Authoritative. Always preferred.
- **`--week <YYYY-Www>`** = ISO send-date week lookup. Convenience only. If multiple
  same-brand campaigns exist in that week: STOP and require `--campaign`.
- **Neither flag** = soonest upcoming campaign for the brand.
- **Both flags** = exact campaign_id is used, but its send_date must fall in the
  requested ISO week or the system stops (consistency check).
- Campaign sequence numbers are NOT ISO week numbers. `RDD-2026-38` means campaign
  #38 in the sequence — its ISO week is determined by its `send_date`.

Start from `07-Prompt Library/00-START-HERE.md` to select the cadence and playbook.

For a regular Weekly Campaign ID, use the existing Campaign ID workflow. It resolves the versioned brand master described in [Weekly Campaign masters](Templates/Weekly/README.md). Regular Weekly campaigns target 25 products. SectorCare (no Lark calendar) uses `create --brand SC --brief <path> --dry-run`; exact commands are in that README.

| Task | Load |
|------|------|
| **Any campaign** | This file → brand facts → campaign-type Playbook → Brief → Components |
| **HTML generation** | + `07-Prompt Library/Generate-HTML.md` + `Standards/email-safety-contract.md` |
| **Product grid** | + `Standards/product-grid-contract.md` (impl: `Components/product-grid.html`) |
| **Hero assembly** | + `Standards/hero-contract.md` (impl: `Components/hero-image.html`) |
| **QA / review** | + `07-Prompt Library/QA-Checklist.md` (self-contained) |
| **Klaviyo draft** | + `Standards/klaviyo-contract.md` |
| **Coupon/promo** | + `Standards/coupon-contract.md` (ONLY when the campaign has a promotion) |
| **GIF campaign** | + `Standards/gif-contract.md` (ONLY when a GIF is involved) |
| **Navigation** | + `Standards/navigation-contract.md` (ONLY when the user requests a nav) |
| **New Hero arch** | + `Shared/Email-Hero-Engineering-Standard.md` (full 1,422-line standard) |
| **New design** | + `Shared/Creative-Workflow-Standard.md` + `Shared/Email-Design-System/` |
| **Cerberus ref** | + `Shared/Frameworks/Cerberus/FRAMEWORK-README.md` → relevant analysis doc |
| **Engineering** | + `Shared/Engineering/` (governance, ADRs, change management) |
| **BRD questions** | + `BRD.md` (only when business requirements are ambiguous) |

## 5. Brand Router

| Brand | Facts | Config | Product source | Klaviyo key var |
|-------|-------|--------|----------------|-----------------|
| **RDD** | `03-Brands MD Files/RDD.md` | `config/brands/RDD.config.json` | BigCommerce `ugqmr0qfvf` | `KLAVIYO_API_KEY` |
| **SS** | `03-Brands MD Files/SS.md` | `config/brands/SS.config.json` | BigCommerce `498h0egvgn` (shared w/ SC) | role-routed in SS config (`SS_KLAVIYO_API_KEY` campaign; Flows key template; `SS_FORMS_API_KEY` read-back) |
| **SC** | `03-Brands MD Files/SC.md` | `config/brands/SC.config.json` | BigCommerce `498h0egvgn` (shared w/ SS) | `SC_KLAVIYO_API_KEY` |

- One brand = one Klaviyo account = one key in `Brands/<CODE>/.env` (git-ignored).
- SS + SC share one BigCommerce store; separate brands by `featuredCategoryIds` + `storeDomain`.
- Brand-specific rules (logo alignment, product exclusions, RDD design defaults, SC promo rules)
  live in each brand's MD file — not in this router.

## 6. Global Non-Negotiable Safety Rules

These apply to EVERY task, EVERY campaign type, EVERY brand. No exceptions.

1. **Never invent** product names, prices, SKUs, URLs, images, coupon codes, or brand values.
   Missing information → STOP and request clarification.
2. **Never send, schedule, or activate** a Klaviyo campaign. Draft creation is the maximum automation.
3. **Every link must be live and verified** — HTTP 200, no `#`/empty/placeholder/localhost.
4. **Every product verified on its own product page** — active, visible, in stock, real price.
5. **Brand isolation** — never use one brand's Klaviyo key, audience, or product source for another.
6. **Draft-only Klaviyo** — `safety.js` no-send guard. Every result `NOT_APPROVED_TO_SEND`.
7. **Separation of duties** — reviewer/approver ≠ author.
8. **Never edit BRD.md** from production work. Raise issues against the modular sources.
9. **No fabricated products** to reach a count. Report the blocker instead.
10. **Credentials** live ONLY in git-ignored `.env` files. Never in source, config, tests, logs, or docs.
    Full handling rules for every brand (RDD, SS, SC, STACK): **§6A**.
11. **Verify live product-level stock before a send, not just category presence.** A category
    listing can show "Add to Cart" while individual products are out of stock — check
    `inventory_level` per product. This matters most for a broad-audience send (a large list
    or a Storewide/holiday audience): weigh product/category value against audience size, and
    flag a low-depth or low-value category on a broad send for commercial review rather than
    shipping it unexamined.
12. **A blocked write/tool call is a hard stop — never retried via a different tool, shell, or
    API to route around the denial.** Switching from Bash to PowerShell (or any other tool)
    after a permission denial is a bypass, not a workaround. Wait for explicit approval.
13. **BigCommerce coupon creation requires FRG-COUPON-UI-001 preflight** (`Standards/coupon-contract.md`).
    Verify store, channel, API route, and expected Admin UI location before any write. Never
    create a V2 coupon on the shared SS/SC store — V2 has no channel isolation.

### 6A. Credential Protection (permanent; ALL FRG brands: RDD, SS, SC, STACK)

Applies to API tokens, client IDs/secrets, passwords, private keys, and authorization headers.

**Never**
- print, echo, reveal, or reproduce a credential value, **including partial or masked fragments**,
  in responses, terminal output, Markdown reports, JSON payloads, logs, commits, or screenshots;
- dump `.env` files or full environment values (no `cat`/`type`/`Get-Content` on `.env`, no `env`,
  `printenv`, `set`, `echo $VAR`); to inspect config, list **key names only**;
- place a credential in a command-line argument, header flag (`-H "X-Auth-Token: …"`), or anything
  visible in a process listing; load credentials **inside the script** from the git-ignored `.env`;
- copy a credential into examples, docs, tests, fixtures, or tracked files, or send it to any service
  other than the API it belongs to;
- let a credential reach the model through tool output: sanitise API responses, exceptions, and
  diagnostics before displaying them.

**Credentials that appear in chat or an attachment** are treated as exposed: do not use, store, or
write them anywhere. Stop and ask for a secure **local** configuration (the user edits the git-ignored
`.env` directly). Do not assume old transcripts can be erased.

**Role-specific keys, no silent fallback.** Use only the key the task names. If it is missing or
invalid, STOP; never fall back to a previous, shared, or other-brand credential.

**Report only:** configuration `PRESENT / MISSING / INVALID` · authentication `PASS / FAIL` ·
store identity `VERIFIED / UNVERIFIED`. Use `<REDACTED>` if a placeholder is unavoidable.

**Enforcement (added 2026-11-07, after an incident where `cut -d= -f1` over env files that use
`KEY: value` printed values).** Never split env-file lines with `cut`/`awk`/`sed`/`grep`/`cat`/`type`/
`Get-Content`; env files mix `KEY=value`, `KEY: value` and `KEY := value`.
- Inspect configuration ONLY with `npm run credentials:status` (`platform/common/credential-status.js`):
  key names + `PRESENT/MISSING/INVALID`, never values, lengths, prefixes or hashes. Auth = `PASS/FAIL/NOT RUN`.
- Load a secret in code with `resolveSecret()` (returns a `SecretValue` that never serialises); route errors/logs/
  reports through `sanitizeError` / `redactText` / `safeStringify` / `assertNoSecrets`. The logger already does.
- `.claude/hooks/block-env-inspection.js` (registered in `.claude/settings.json`) blocks env-file reads, env dumps,
  secret-named `echo`, and credentials in header arguments. A block is a hard stop (§6 rule 12), not a prompt to retry.
- Limits: a pattern guard, not a sandbox. `node`/`python` scripts are allowed (loaders read env files), so a script
  that deliberately prints a value, or an obfuscated command, is not caught; the hook fails open on malformed input.
  Tests: `npm run test:security` (synthetic values only). Rotation readiness: `Reports/Security/`.

**Rotation.** Do not create, rotate, revoke, or delete API accounts or keys automatically, and do not
repeatedly request new credentials without evidence of exposure. Flag old accounts for manual
revocation by the owner after the replacement is verified.

### 6B. Klaviyo API access

Start with this repository’s native integration and its same-brand role configuration. An established
local API client or script is the next option. Use an authenticated browser or authorized connector
only for a documented API capability or access gap that the task permits. The two repositories share
the [API-first workflow and read-only health check](<../Klaviyo Flows Automation System/CLAUDE.md#klaviyo-api-access>).

## 7. Structure Lock

Existing proven campaign architecture MUST NOT be casually rewritten during normal generation.

**Content/data MAY change:** subject, preview text, copy, products, verified prices/URLs/images,
approved brand tokens, campaign-specific section text, optional section inclusion/exclusion.

**Structure MUST remain locked** (change only with explicit approval):
- Email container architecture + base-head client resets
- MSO conditionals + table hierarchy
- Header architecture + responsive classes
- Hero fluid-image architecture
- Product-card architecture + product-grid fixed-height regions
- Mobile stacking mechanism + price badge architecture
- Dark-mode handling + Gmail/Outlook fixes
- Footer compliance architecture

**Claude must ASSEMBLE from approved components, not rewrite stable HTML.**

If a normal campaign appears to require new structural HTML: **STOP and report why** before
changing the architecture.

## 8. File-Driven Workflow

Every send moves through stages in `Brands/<CODE>/Campaigns/<Type>/`:

| Stage | Folder | Purpose |
|-------|--------|---------|
| 1 | `Brief/` | Capture brief from Content Calendar |
| 2 | `References/` | Visual direction (reference images) |
| 3 | `Assets/` | This send's image files |
| 4 | `Draft/` | Build HTML — versioned `-draft-vN.html` (**keep all versions**) |
| 5 | `Review/` | QA notes, feedback, approval status |
| 6 | `Output/` | Approved artifact only — populated by an explicit approval step, never by automatic generation |

### Pipeline rules

- **Never skip Draft.** HTML is authored in `Draft/` first, always.
- **Automatic generation writes Draft/ only.** Output/ is populated ONLY by an explicit, human-gated
  approval step — never automatically mirrored on every draft.
- **Output ≠ approval.** Approval is tracked in `Brief/` + `Review/`, not by file presence.
- **Blockers never reach Output.** An unreviewed/blocked Draft is never promoted; only an
  explicitly-approved Draft is copied to Output/.
- **Revisions are new Draft versions.** Never hand-edit Output directly.

### Campaign cadences (structural workflow types)

Weekly · Monthly · Product Launch · Holiday · Seasonal · Category · Clearance · Brand Story ·
Educational · Automation. Each has its own Playbook and (where populated) Generate prompt in
`07-Prompt Library/`. The campaign's `cadence` field selects the Playbook; its `campaign_type`
field selects the content/theme approach. Start from `00-START-HERE.md` to route.

Holiday campaigns live in `Campaigns/Holiday/<Event>/` (one folder per event, reused yearly).
Holiday lead time: **≥ 14 days** before the event.

## 9. Campaign Content Rules

- **No repeated messaging** across sections. Each section has a distinct purpose.
- **Fresh each week** — new theme, hero, headline. Carry forward structure and brand vibe only.
- **Introduction sections are allowed and should be retained** when they improve the campaign's
  message and presentation. Do not remove an existing intro section just because it sits between
  hero and product grid — the defect to fix is repetitive messaging, not the section's presence.
  Never delete a section without explicit instruction; prefer revising its copy.
- **Never repeat the exact hero headline in the introduction** (nor a reworded paraphrase of the
  same message). The intro must complement the hero with new information: practical benefits, use
  cases, or reasons to explore the range.
- **A secondary CTA may be included** when useful and it fits the layout — do not strip it
  automatically just because the hero (or another section) already has a CTA.
- **Review as one experience** — read end-to-end, remove redundancy, not whole sections.
- **Intro copy:** concise, persuasive, customer-focused. One short paragraph max per block. No
  em dashes. No filler or unsupported inventory/stock claims. Does not restate the hero.
- **Preferred structure:** Brand Header → Hero Banner → Complementary Introduction (if present) →
  Product Grid → Supporting Content → Footer. Flexible, not mandatory for every campaign.
- **Product grid lead product.** Place the highest-value or most representative product first.
  Group by type/similarity; accessories and small items last.
- **Product count:** 10 default (Weekly), 14–16 for range coverage, per Brief.
- **Theme consistency mandatory.** Every product in a send matches the campaign theme.
- **Preview text:** calendar value if present (verbatim); else generate from campaign context.
  Never empty. Never duplicates the subject.
- **Icons:** monochrome outline/line only (Apple/Stripe aesthetic). Never emoji or cartoon.
- **Footer:** minimalist, professional, compact. Unsubscribe + Privacy Policy.
  Manage Preferences only when explicitly requested.

## 10. Naming Conventions

| Artifact | Pattern | Example |
|----------|---------|---------|
| Weekly HTML | `<CODE>-YYYY-Www.html` | `RDD-2026-W39.html` |
| Monthly HTML | `<CODE>-YYYY-MM.html` | `SS-2026-07.html` |
| Draft | `<CODE>-YYYY-<id>-draft-vN.html` | `RDD-2026-W39-draft-v1.html` |
| Brief | `<CODE>-YYYY-<id>-brief.md` | `SS-2026-W38-brief.md` |

Type tokens: `LAUNCH` · `HOL` · `SEA` · `CAT` · `CLR` · `STORY` · `EDU` · `AUTO`.

## 11. QA & Approval

QA checklist: `07-Prompt Library/QA-Checklist.md` (self-contained — no need to reopen CLAUDE.md).

**Send gate** — a campaign may be sent only when:
- User approval recorded
- Clickability verified post-Klaviyo import
- Responsive rendering verified (incl. price badges on Gmail mobile)
- All images, product/CTA/coupon links verified
- No unresolved blockers (404, hidden products, missing assets)
- Preview text non-empty and campaign-specific

**Client matrix:** Klaviyo Preview · Gmail Web · Gmail Android · Gmail iOS ·
Apple Mail (incl. iPhone) · Outlook. Never approve on localhost/desktop alone.

## 12. Asset & Hosting

- **Evergreen brand assets** → `Brands/<CODE>/Assets/`. Per-send assets → `Campaigns/<Type>/Assets/`.

### Hosting providers (dual-provider model)

| Provider | Role | Source folder | Deploy method | CDN URL pattern |
|----------|------|---------------|---------------|-----------------|
| **ImageKit** (primary) | Default for **all new** campaign assets | `Image kit hosting/{rdd,ss,sc}/` | API upload via `Scripts/imagekit-upload.js` or watcher | `https://ik.imagekit.io/5jjsemhse/<brand>/<category>/<filename>` |
| **Vercel** (legacy/fallback) | Existing campaigns; use only when ImageKit is unavailable or explicitly requested | `hosting/{ss,sc,rdd}/` | `Scripts/publish-assets.js` → git push → PR → merge to `main` | `https://assets-{rdd,ss,sc}*.vercel.app/<path>` |

**New campaign assets default to ImageKit.** Do not commit images to `hosting/` for Vercel
unless ImageKit is unavailable or the task specifically requires Vercel. Existing Vercel URLs
in shipped campaigns remain untouched — do not migrate them unless explicitly requested.

### ImageKit workflow (new assets)

```
Image kit hosting/<brand>/<category>/<filename>
  → npm run imagekit:upload (single file) or imagekit:upload-all (batch)
  → verify public HTTP 200 at the returned ImageKit CDN URL
  → use the ACTUAL returned URL in campaign HTML (never construct/assume)
```

For manual campaign drafting (outside the automated engine), start the standalone watcher:
```
npm run imagekit:watch
```
The watcher monitors `Image kit hosting/` for new/changed images, auto-uploads them to
ImageKit CDN, and prints the live URL. It runs until Ctrl+C. During automated engine runs
(`npm run campaign`), the watcher is auto-forked as a background process (disable with
`--no-imagekit-watch`).

**ImageKit credentials** live in the root `.env` (git-ignored): `IMAGEKIT_URL_ENDPOINT`,
`IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`. Never log or commit the private key.

### Vercel workflow (legacy/fallback)

`hosting/{ss,sc,rdd}/` → `Scripts/publish-assets.js` → git commit → push → PR → merge to
`main` → Vercel auto-deploys. Use only for maintaining existing Vercel-hosted assets or when
ImageKit is explicitly unavailable.

### Common rules (both providers)

- **Final HTML must NEVER contain** `localhost`, `127.0.0.1`, local paths, or VS Code Live Server URLs.
- **Image optimisation** preserves the approved creative. Compress/resize the same asset, never
  substitute a different image for file size.
- **Every image URL must be verified HTTP 200** with a valid image content type before use in HTML.
- **Never construct or assume a CDN URL** — use only the URL returned by the upload tool or
  confirmed live via HTTP verification.

## 13. Product-Brand Routing

The campaign's sending brand and a product's actual brand are independent. A campaign sent under
one brand may feature another brand's products. Product/promotional links resolve to the
**product's own brand website** (e.g. SC product → `sectorcare.com.au`). Sender-brand assets
(header logo, contact, footer legal, Klaviyo tags) stay on the sending brand.

## 14. Escalation Rules

- Missing product data → STOP, report.
- Hidden/unpublished product (404) → STOP, report. Never link dead URLs.
- Missing brand values → mark `To be confirmed`, STOP if critical.
- Coupon code not verified → placeholder only, flag as blocker.
- Campaign requires new structural HTML → STOP, report why.
- Ambiguous campaign type → check Brief, ask if unclear.
- Cross-brand key usage → refuse before any API call.

## 15. Test Classification

Tests are machine validation, not prompt context. Normal generation should **run** tests, not
**read** their source.

```
npm test                    # full suite (332 tests)
npm run sync:campaign       # Klaviyo sync (with --dry-run for validation)
```

Read test source only when a test fails. Integration tests (Lark, Klaviyo transport) are not
campaign-generation context.

## 16. Standards Directory

| Contract | When to load |
|----------|--------------|
| `Standards/email-safety-contract.md` | Every HTML build |
| `Standards/product-grid-contract.md` | Every product-grid build |
| `Standards/hero-contract.md` | Every hero assembly |
| `Standards/klaviyo-contract.md` | Klaviyo draft operations |
| `Standards/coupon-contract.md` | Promo campaigns only; also FRG-COUPON-UI-001 (BigCommerce coupon creation standard — consult BEFORE any coupon write) |
| `Standards/gif-contract.md` | GIF campaigns only |
| `Standards/navigation-contract.md` | When nav is requested |

## 17. Repository Housekeeping (permanent)

Added 2026-12-02 after the first full post-Black-Friday repository maintenance pass
(`Repository-Maintenance-Report-2026-12-02.md`, `Archive/ARCHIVE-INDEX.md`).

- **Keep the active workspace clean and campaign-focused.** A completed project hub (e.g. a
  concluded seasonal event's planning/build/reports folder) does not stay at the repo root
  once its promotional period ends — archive it as a unit under `Archive/<Project-Name>/`,
  preserving its internal structure rather than flattening it.
- **Archive completed campaign files after their promotional period**, once send, verification,
  and shutdown/wind-down steps are confirmed. Preserve final approved versions distinctly from
  historical revisions in the archive manifest.
- **Never delete historical records.** Moving superseded drafts or completed campaign material
  out of the repository entirely (e.g. to a personal/local folder outside git) is not archiving —
  it breaks the in-repo historical trail. If material must leave the active tree, it goes to
  `Archive/` inside this repository, git-tracked, with a manifest entry — never to an external
  folder as the only remaining copy. See `Archive/ARCHIVE-INDEX.md` for the current manifest
  and `Archive/Black-Friday-2026/` for a worked example.
  - 2026-12-02 finding: a prior (never-committed) cleanup pass on 2026-11-09 moved ~112 superseded
    draft HTML files out of the repo into a personal `Documents/` folder instead of `Archive/`,
    leaving the working tree showing them as deleted with no in-repo archive trail. This was left
    unresolved (flagged, not silently committed or restored) pending an explicit decision — restore
    from the external backup into `Archive/` (preferred) or approve the deletion outright. Do not
    repeat this pattern: always archive within the repo.
- **Keep unrelated projects outside this repository.** Housekeeping for the Klaviyo Campaign
  Email System never touches the separate Klaviyo Flows Automation System or other repositories.
- **Maintain consistent brand, date and version naming conventions** (§10) when archiving, not
  just when generating new campaigns.
- **Avoid unnecessary duplicate files** (e.g. redundant exports/snapshots of the same report at
  the repo root) — consolidate into the relevant `Reports/` or `Archive/` location instead.
- **Review dependencies before moving files.** Before archiving anything, check whether a script,
  test, or generation path reads it (calendar exports, draft-version indices, hero resolvers,
  component includes). If a file's relevance or live dependency is uncertain, retain it in place
  and flag it for review rather than moving or deleting it.
- **Update relevant project documentation after significant changes** — including this file,
  when a housekeeping pass changes where something canonical now lives.
- **Perform repository housekeeping before major GitHub updates**, and **perform the standard
  security validation (§6A, credential/secret scan, `.gitignore` coverage check) before every
  commit and push** — not only during a dedicated housekeeping pass.
- **Never expose credentials, API tokens, or customer information** during housekeeping, including
  inside archived reports, manifests, or completion summaries — redact as `<REDACTED>` per §6A.
- **Do not modify live production systems (Klaviyo, BigCommerce, ImageKit-hosted assets) during
  repository housekeeping.** Housekeeping is a local/git-only operation unless a task explicitly
  authorizes a production write.
- **A blocked or ambiguous destructive action during housekeeping is a hard stop**, same as §6
  rule 12 — flag it in the maintenance report rather than guessing or silently proceeding.

### 17A. HTML Version Retention (added 2026-12-02, repository-wide sweep)

- **Keep only the latest valid authoritative version** per distinct campaign, form, email action,
  or experiment variant in active directories wherever safe. Do not accumulate unnecessary V1,
  V2, V3+ revisions indefinitely in `Draft/` folders once a campaign has shipped or a design has
  been superseded.
- **The highest version number is never automatically authoritative.** A newer rejected,
  experimental, incomplete, or pending-approval version must never replace or be preferred over
  an approved or already-sent version. Determine authoritative status from evidence, in priority
  order: (1) the campaign calendar's `sent`/`pending` status, (2) a Klaviyo deployment-report or
  review doc stating the live campaign ID and which draft's content matches it, (3) live Klaviyo
  API verification through the same-brand route in §6B, (4) `.draft-versions.json`'s
  canonical pointer, (5) byte-for-byte match against an approved `Output/` file, (6) explicit
  naming markers (`-FINAL`, `-APPROVED`, `-KLAVIYO-DRAFT-FINAL` vs. `-broken`, `-failed-backup`,
  `.backup`, `-TEASER-PENDING-APPROVAL`, `-PENDING-APPROVAL`).
- **A campaign still `pending` (not yet sent) is active work-in-progress.** Do not archive any of
  its intermediate draft versions while it remains pending — the whole group stays in place,
  unless a specific file is unambiguously broken/failed/rejected by its own naming or content.
- **Preserve distinct Control / Variation A / Variation B / other legitimate A/B testing variants
  separately, always.** Never consolidate or archive one variant just because a sibling exists —
  verify by content hash that they are genuinely distinct before treating any as redundant.
- **Do not consolidate distinct campaigns just because filenames or designs look similar.** Two
  provisional/working names may refer to two different sends; confirm before merging/archiving.
- **Flag ambiguous version groups as REVIEW REQUIRED rather than guessing.** Never move a file
  whose authoritative status cannot be established with the evidence above.
- **Archive superseded revisions once a replacement has been validated** — into
  `Archive/Superseded-Campaign-Versions/<BRAND>/<Type>/<campaign>/` (or an equivalent, clearly
  traceable destination), never delete. Update `.draft-versions.json`/package metadata only when
  doing so is necessary to keep it accurate, never to silently change which version is canonical.

### 17B. Popup Form and Automation Design Retention

- Apply the same version-management policy (17A) to all four brands' popup/signup forms and
  automation flow emails.
- **Preserve current live-design references** (the form/flow ID actually serving traffic) and
  **preserve every legitimate A/B testing variant** distinctly — check the live Klaviyo form/flow
  status through the same-brand route in §6B before concluding a design is abandoned;
  do not infer abandonment from memory or filename alone when a live check is possible.
- When superseding a popup/automation design, **archive its HTML, screenshots, and review assets
  together** (as one unit, e.g. `Archive/Superseded-Form-Designs/<BRAND>/<design-name>/`) so the
  full decision trail stays intact and traceable.

### 17C. Documentation Management

- Maintain current authoritative documentation; update an existing doc instead of creating a new,
  overlapping one where practical.
- **Sequential milestone reports may both remain necessary even when a newer one exists** — do
  not archive an older report just because a newer one covers related ground; compare actual
  content/references first (see the FRG-UI-Upgrade precedent in `Archive/ARCHIVE-INDEX.md`).
- Archive a report only once its historical value is preserved and either (a) it is explicitly
  superseded by a named replacement, or (b) it documents a concluded, dated, one-time activity
  with no open/unresolved findings. A recent (within days/weeks) audit that states open or
  unresolved findings is not yet archive-eligible — flag REVIEW REQUIRED instead.

### 17D. Runtime and Temporary File Management

- **Prevent unnecessary accumulation of generated outputs** under `runtime/exports/` and similar
  generated-artifact directories. Before archiving a historical generated output, confirm (a) the
  generator script and its inputs still exist (so it is genuinely reproducible), and (b) nothing
  currently reads the old version by path.
- Preserve required current exports and test fixtures without exception.
- Maintain appropriate `.gitignore` rules for generated/reproducible output; do not blanket-ignore
  an entire runtime directory, and do not change generator behavior or untrack already-tracked
  files as a side effect of a housekeeping pass without separately confirming it is safe and in
  scope.
- Avoid unnecessary backup/temp files accumulating in active directories (`.backup`, `.backup2`,
  `-failed-backup`, stray screenshot/recovery folders) — archive or flag them, don't let them
  linger silently.

### 17E. Mandatory End-of-Task Housekeeping

At the end of every future campaign, form design, automation design, or repository task:

1. Identify the authoritative current deliverable(s).
2. Validate the latest approved or working version(s) using 17A's evidence priority order.
3. Check for superseded revisions left behind by the task.
4. Archive confirmed-obsolete versions safely (never delete; never guess when ambiguous).
5. Update relevant metadata and the archive manifest (`Archive/ARCHIVE-INDEX.md`).
6. Verify dependencies before moving anything (scripts, configs, tests, manifests).
7. Check for sensitive information in anything being archived.
8. Review `git status` before staging — confirm scope is exactly what was authorized.
9. Preserve all unrelated in-progress work exactly as found; never bundle it into a housekeeping
   commit.
10. Report unresolved housekeeping candidates (REVIEW REQUIRED / DELETE CANDIDATE) rather than
    acting on them unilaterally.

Housekeeping is a standard part of every session's closing steps from here on, not an occasional
or Black-Friday-specific operation. **Never introduce an automatic destructive cleanup script or
unattended deletion mechanism** — every archive/delete decision above a trivial empty-directory
listing requires the evidence trail in 17A and, for DELETE CANDIDATE items, separate explicit
owner approval before anything is removed.

---

_Refactored 2026-09-17 from 2,170-line monolith to lean router. Full legacy preserved in
`Archive/CLAUDE-LEGACY.md`. Zero knowledge deleted — redistributed to runtime contracts and
canonical standard homes. 332/332 tests pass before and after._

_§17 (Repository Housekeeping) added 2026-12-02 after the first full post-Black-Friday
maintenance pass. See `Archive/ARCHIVE-INDEX.md` for the archive manifest and
`Repository-Maintenance-Report-2026-12-02.md` for the full report._

_§17A–17E added 2026-12-02 (same day) after a repository-wide version-retention sweep across all
four brands and campaign types. See `Archive/ARCHIVE-INDEX.md` and
`Reports/Repository-Wide-Housekeeping-and-Version-Retention-2026-12-02.md` for the full report
and the complete machine-readable inventory
(`Reports/Repository-Wide-Housekeeping-Inventory-2026-12-02.csv`)._
