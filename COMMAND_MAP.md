# Command map

Commands are **first-class**: they invoke **real subsystems** or **rituals**, not flavor text. Parsing may be prefix-based (`/`), sigil-based (`:`), or configurable—implementation detail—but the **domain** is stable.

## Syntax convention (suggested)

- `/domain action [args]` — primary ritual surface.
- Short aliases may exist per pack; **registry wins** on conflict.

## Domains

### `send` / `speak`

| Command | Purpose |
|---------|---------|
| `/send` | Send message body to Mind (default free text without prefix also maps here). |
| `/speak as <voice?>` | Optional future: tone hint—policy-gated. |

### `help` / `directives`

| Command | Purpose |
|---------|---------|
| `/help` | Show available commands for **current mode**. |
| `/directives` | List active system directives (safety, scope). |
| `/map` | Compact command map (or link to COMMAND_MAP). |

### `soul` / `identity`

| Command | Purpose |
|---------|---------|
| `/soul status` | Seed, name, evolution summary. |
| `/soul rename <label>` | User-facing companion label (policy). |
| `/soul vow <short>` | Optional ritual string stored as narrative artifact (confirm step). |

### `memory` / `ledger` / `archive`

| Command | Purpose |
|---------|---------|
| `/memory recent` | Curated recent surfaces. |
| `/memory search <q>` | Search durable stores (permissions). |
| `/ledger tail [n]` | Raw session tail (with warnings). |
| `/archive pin <ref>` | Pin memory item to surfaces. |
| `/archive export` | Trigger export bundle (see import-export). |

### `dream` / `reflection`

| Command | Purpose |
|---------|---------|
| `/dream enter` | Request dream mode (confirm + policy). |
| `/dream line` | Append controlled dream journal line (seeded rules). |
| `/reflect` | Short guided reflection ritual (module-provided script). |

### `essence` / `config`

| Command | Purpose |
|---------|---------|
| `/essence` | Core companion configuration (non-cosmetic). |
| `/config get <key>` | Read config key. |
| `/config set <key> <val>` | Set key (confirm sensitive). |

### `gallery` / `evolution`

| Command | Purpose |
|---------|---------|
| `/gallery` | Timeline of visible evolution, artifacts, milestones. |
| `/evolution` | Same or subset; implementation may alias. |

### `forget` / `prune` / `correction`

| Command | Purpose |
|---------|---------|
| `/forget <ref>` | Remove or tombstone curated memory. |
| `/prune policy` | Show retention policy summary. |
| `/correct <ref> <text>` | Explicit correction record. |

### `tweaks` / `cosmetics` / `modules`

| Command | Purpose |
|---------|---------|
| `/tweaks` | Density, motion budget, field intensity. |
| `/cosmetics` | Themes, loadouts, unlocked cosmetics. |
| `/modules list` | Loaded module packs. |
| `/modules load <id>` | Hot-load where supported (policy). |

---

## Mode matrix (command availability)

Legend: **·** = limited or read-only, **✓** = full, **—** = hidden/disabled.

| Command area | standby | listening | thinking | building | researching | dreaming | recovering | focused |
|--------------|---------|-----------|------------|----------|---------------|----------|------------|---------|
| send/speak | ✓ | ✓ | · | ✓ | ✓ | · | · | ✓ |
| help/map | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| soul | ✓ | ✓ | · | ✓ | ✓ | ✓ | · | ✓ |
| memory search | ✓ | ✓ | · | ✓ | ✓ | · | ✓ | ✓ |
| ledger tail | · | · | · | ✓ | ✓ | — | · | ✓ |
| dream | ✓ | ✓ | — | · | · | ✓ | — | — |
| essence/config | ✓ | ✓ | · | ✓ | ✓ | · | ✓ | ✓ |
| gallery | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| forget/correct | ✓ | ✓ | · | ✓ | ✓ | · | ✓ | ✓ |
| modules | ✓ | · | · | ✓ | ✓ | — | ✓ | ✓ |

**Note:** Exact matrix is **data-driven** in mode definitions (`mode-definition` schema); this table is the baseline intent.

## Modes (baseline set)

| Mode | Intent |
|------|--------|
| `standby` | Idle presence; ambient field dominant; minimal input urgency. |
| `listening` | Active attention; soft signal emphasis; capture nuance. |
| `thinking` | Internal processing; dense glyphs near core; may throttle chatty output. |
| `building` | Execution: tools, tasks, structured work; clear status language. |
| `researching` | Long-horizon exploration; citation-oriented memory proposals. |
| `dreaming` | Controlled liminal state; dream journal; symbolic overlay; strict randomness rules. |
| `recovering` | After error/strain; decay glyphs legible; reduced scope; healing copy. |
| `focused` | Debug / deep work; expanded ledger access; industrial ghost panels OK. |

Aliases like `debug` → `focused` are allowed in packs.

---

## Demo runtime (`npm run demo`, browser preview)

The **Slice-1** TypeScript demo implements a subset of the map above plus input affordances:

| Input | Effect |
|-------|--------|
| `/help` | Lists implemented commands (includes `/reset`, `/export`, `/tape`, `/persist`, …). |
| `/reset` | Clears curated memory, session tape, **dream journal**, mode → `standby`; shows a short **transmission distortion** line (Industrial Ghost meta). |
| Plain text | Stored as active memory; in **`dreaming`** mode, the same line is also appended to the **dream journal** (capped) and recorded on tape as `dream`. |
| Empty line + **Tab** | Cycles `standby` → `listening` → `thinking` → `standby`. |
| Empty line + **d** | Toggles **`dreaming`**; entering dream triggers a distortion pulse (`EVENT_DISTORTION.dreamEnter`). |
| `/pin …` | Pins long-term memory; first relic promotion may show **symbolic** in the reply and triggers **relic-bound** distortion. |
| `/export full` \| `/export write …` | JSON bundle; includes **`dream_journal`** when non-empty (same shape as `GET /api/export` in preview). |
| `/journal [n]` | Prints last **n** dream journal lines (default 8, max 48); empty if none. |
| `/map` | Compact ritual map + pointer to **COMMAND_MAP.md** + current theme id. |
| `/ask <prompt>` | Invokes **`ModelProvider.complete`** (echo / OpenAI-compat); shows `mind: composing…` then the reply when ready. |
| `/directives` | Short safety / scope copy for the demo (`DREAMER_LOCALE`). |

**Golden scene CI:** `npm run snapshot:check` compares a deterministic sparse scene dump (`COMPANION_SEED=dreamer-golden-ci`) to `examples/golden-scene-standby.json`. Regenerate with `npm run snapshot:emit` after intentional scene changes.

**Preview API meta** (`GET /api/frame`): `distortionLine`, `dreamJournalLines` (count), **`dreamJournalTail`** (last 6 lines), plus motion/tape fields. Browser UI shows a readable meta strip + optional dream tail block. **`POST /api/ask`** `{ "prompt": "…" }` runs the same path as **`/ask`** (no `/` prefix in the JSON body). **`GET /api/health`** includes **`version`** (from repo `package.json`). The web client polls the frame after **`/ask`** / **`/complete`** lines (send button or **ask**) until `lastReply` leaves the composing state.
