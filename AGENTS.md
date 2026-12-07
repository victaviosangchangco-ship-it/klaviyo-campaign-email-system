# AGENTS.md — Codex Entry Point

This file exists so that **Codex** (OpenAI's coding agent) receives project instructions when it opens
this repository. It is a **routing file**, not a governance document.

**All campaign rules, brand governance, email-design standards, QA gates, Klaviyo safety rules, and
workflow instructions live in [`CLAUDE.md`](CLAUDE.md).** That file is the single canonical operational
guide for this project. Codex must read and follow it exactly as written.

> **One source of truth — no duplication.** This project's own governance (ADR-007,
> `Shared/Engineering/README.md` §5.6) prohibits duplicating governed knowledge across files.
> AGENTS.md therefore references CLAUDE.md rather than restating its 2,100+ lines of rules.

## Task Routing

`CLAUDE.md` is the canonical operational guide.

Follow its context-efficiency policy (§3) and task router (§4).

Do not treat every referenced document as mandatory. Load only what the current task requires.

### Routine campaign execution

For a normal campaign run with no shared-code, structural, debugging, or new-design work,
load only:

1. Relevant sections of `CLAUDE.md`
2. The sending brand's facts file — `03-Brands MD Files/<CODE>.md`
3. `07-Prompt Library/00-START-HERE.md`
4. The selected cadence playbook
5. The exact campaign Calendar/Brief record
6. Only the operation-specific contracts required by the run (`Standards/`)
7. The exact campaign Draft only when reusing/regenerating it

Do NOT preload:

- `BRD.md`
- unrelated historical campaigns
- unrelated `References/`
- `Shared/Creative-Workflow-Standard.md`
- `Shared/Email-Design-System/`
- `Shared/Email-Hero-Engineering-Standard.md`
- `Shared/Frameworks/Cerberus/` research corpus
- `Archive/`
- broad Draft/Output/Review history
- full test-suite output

unless the task genuinely requires them.

### Conditional reads

- `BRD.md`: only when business requirements are ambiguous.
- Creative Workflow Standard / Email Design System: new design work only.
- Full Hero Engineering Standard: new Hero architecture only.
- Cerberus research: structural/email-client engineering only.
- Historical Draft/Output/Review: explicit comparison, review, or debugging only.
- Full test suite: shared-system changes, renderer/contract changes, dependency upgrades,
  or release/regression validation only.

### Routine campaign test policy

For normal campaign generation, run only:
- normal pipeline QA
- inventory checks
- structural checks
- visual checks
- link verification

Do NOT run the entire repository test suite unless shared code changed or a regression
needs investigation.

### Search/output policy

For routine campaign execution:
- avoid repository-wide scans
- avoid recursive historical artifact scans
- prefer exact campaign/brand paths
- keep command/test output bounded
- do not print full HTML/JSON/diffs unless needed for debugging

## What CLAUDE.md Governs (do not reimplement)

All of the following are defined exclusively in CLAUDE.md. Codex must follow them as written:

- **Source-of-truth hierarchy** (§2) — BRD → Brand facts → Visual system → Brief
- **File-driven workflow** (§4) — Brief → Draft → Review → Output pipeline
- **Production rules** (§5) — never-invent, verified-source, product verification, theme consistency
- **HTML generation standards** (§6.1–§6.29) — every email-client safety rule, responsive pattern,
  component standard, Cerberus integration, and Gmail/Outlook/Apple Mail fix
- **Asset & reference workflow** (§7) — Vercel hosting, image rules
- **QA workflow** (§8) — Ghost Element Inspection, Gmail QA, email-client compatibility gates
- **Output rules** (§9) — Draft versioning, Output sync, send-approval gate
- **Naming conventions** (§10)
- **Multi-brand Klaviyo credentials** (§12) — brand isolation, one key per brand
- **Credential protection** (§6A) — never read/dump env files; inspect config only with `npm run credentials:status`
- **Klaviyo draft automation** (§13) — audience confirmation gate, approved-creative attachment,
  publish-sync, campaign synchronization
- **Engineering governance** (§3.1) — `Shared/Engineering/` layer

## Codex-Specific Compatibility Notes

CLAUDE.md was written for Claude Code. Where it references a Claude Code mechanism that Codex does not
support, Codex must follow the **intent** of the rule using its own supported workflow. It must not
invent unsupported mechanisms or skip the rule.

| CLAUDE.md reference | Codex interpretation |
|---------------------|----------------------|
| "Claude Code **PostToolUse** hook" (§13.5) | Codex does not have PostToolUse hooks. The underlying rule still applies: campaign sync (`sync-campaign-draft.js`) is a manual, QA-gated step — never automatic. If Codex cannot set up a hook, the sync remains manual. |
| "Claude Code hooks" (general) | Codex uses its own task/tool system. The governed rules (Draft-only safety, no-send, brand isolation, verify-after-write) apply regardless of the triggering mechanism. |
| `/commands` or Claude Code CLI features | If a CLAUDE.md instruction references a Claude Code slash command or CLI feature, follow the intent (e.g. "start from `07-Prompt Library/00-START-HERE.md`") rather than looking for the literal command. |

## Klaviyo Authentication Routing

Follow the [API-first workflow in CLAUDE.md](CLAUDE.md#6b-klaviyo-api-access). Start with the local integration and its configured, same-brand role.

## Rules for Codex

1. **Follow CLAUDE.md.** Every rule in CLAUDE.md applies to Codex identically.
2. **Never invent brand values, product data, URLs, or campaign content** (CLAUDE.md §5).
3. **Never send, schedule, or activate a Klaviyo campaign** (CLAUDE.md §8.1, §9, §13).
4. **Never skip Draft.** All HTML is authored in `Draft/` first, always (CLAUDE.md §4.1).
5. **Never edit `BRD.md` directly** — edit the modular section sources (CLAUDE.md §5).
6. **If information is missing, stop and request clarification** — do not guess.
7. **Findings go into CLAUDE.md, not AGENTS.md.** When a production lesson becomes a permanent rule
   (CLAUDE.md §8.1.7), add it to CLAUDE.md — that is where all agents read from.

---

_Created: 2026-09-13 · Reduced from full CLAUDE.md duplicate to a thin Codex routing file (Option C).
Canonical rules live in CLAUDE.md; this file routes Codex to them. No campaign, brand, QA, or Klaviyo
governance rule was changed._
