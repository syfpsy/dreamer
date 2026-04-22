# Dreamer

A **lifelong modular AI companion** with a **terminal soul**: continuity, memory, visible evolution, rituals, and an artistically disciplined **ASCII-native identity**. This repository is the **product skeleton**—architecture, contracts, packs, and docs—so implementations can swap engines, models, renderers, and orchestration without collapsing the conceptual system.

## What this is not

- A themed chat skin or novelty terminal.
- A single blob of UI + LLM + database.

## What this is

- **Shell** — visible terminal experience: transmission log, portrait, status, memory surfaces, rituals, cosmetics, overlays.
- **Mind** — behavior: conversation, tools, routing, skills, modes, extraction into memory.
- **Memory** — durable continuity: curated facts, narrative, artifacts, evolution state—distinct from raw session tape.

## Creative spine

**Sacred Machine** (primary), **Industrial Ghost** (secondary), **Dream Organism** (accent). Calm, intimate, mythic, machine-poetic, loyal, slightly haunted, premium. **70% iconic stability · 20% controlled ambient life · 10% rare magic.**

## Documentation map

| Document | Purpose |
|----------|---------|
| [PLAN.md](./PLAN.md) | Product vision, principles, scope |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Shell / Mind / Memory, boundaries, interfaces |
| [ART_DIRECTION.md](./ART_DIRECTION.md) | Glyph language, ambient field, color doctrine, motion |
| [PROCEDURAL_ANIMATION.md](./PROCEDURAL_ANIMATION.md) | Cell-grid simulation, layers, tiers, pipeline, glyph registry, ambient, mapping |
| [TERMINAL_CAPABILITY.md](./TERMINAL_CAPABILITY.md) | T0/T1/T2, detection, graceful degradation |
| [IMPLEMENTATION_CHECKLIST.md](./IMPLEMENTATION_CHECKLIST.md) | Slice 1 verification checklist |
| [MEMORY_MODEL.md](./MEMORY_MODEL.md) | Categories, lifecycle, artifacts, promotion to symbolism, import/export |
| [COMMAND_MAP.md](./COMMAND_MAP.md) | Command domains, rituals, availability by mode |
| [MODULE_SPEC.md](./MODULE_SPEC.md) | Module packs: manifests, behaviors, panels |
| [PORTRAIT_SPEC.md](./PORTRAIT_SPEC.md) | Slot anatomy, layers, evolution, packs |
| [ROADMAP.md](./ROADMAP.md) | Vertical slices, risks, simplifications |
| [RANDOMNESS_RULES.md](./RANDOMNESS_RULES.md) | Seeded, regional, temporal RNG composition |
| [DEVELOPMENT_NOTES.md](./DEVELOPMENT_NOTES.md) | Concise repo history / initializer log |

## Repository layout

- `contracts/schemas/` — JSON Schemas for packs, memory, session, config.
- `contracts/interfaces/` — Stack-agnostic interface contracts (markdown).
- `config/` — Default companion config and pack registry entry points.
- `packs/` — Data-driven portrait parts, modules, themes, **procedural** manifests (`packs/core/procedural/`).
- `examples/` — Sample exports and golden shapes for contracts.
- `src/` — Reserved for future implementation; boundaries documented per folder.

## Quick start

**Shell demo (Slice-1 stub):** from the repo root, Node 20+:

See `.env.example` for optional `DREAMER_*` variables. With **`DREAMER_LOAD_DOTENV=1`**, the demo and preview API merge repo **`.env`** into the process (without overriding existing variables).

```bash
npm install
npm run verify          # typecheck + tests (tests include a non-TTY run-demo subprocess)
npm run demo            # interactive TTY — type /help, /pin …, q to quit
npx dreamer             # same entry as npm run demo (local `bin`)
npm run demo:smoke      # print one frame to stdout (same as CI step; eyeball / pipe)
npm test
npm run snapshot        # sparse scene JSON to stdout; --out=file.json also supported
npm run snapshot:check  # CI: compare deterministic scene to examples/golden-scene-standby.json
npm run snapshot:emit   # rewrite that golden after intentional scene/layout changes
```

In a real terminal: **type commands** (`/help`, `/reset`, `/memory recent`, `/pin your words`) and **plain text** (stored as active memory); **Enter** sends the line. `tab` cycles mode when the line is empty; `d` toggles **dream** (plain text while dreaming appends to the **dream journal** and tape); `q` quits. Ritual moments (**pin → relic**, **enter dream**, **`/reset`**) can surface a short **distortion** line in the meta/diff strip (Industrial Ghost). The grid **follows terminal size** (`stdout.columns` / `rows`, min ~60×16) and **reflows on resize**. CI / pipes use a **one-frame** snapshot at **80×24**. `npm run snapshot` prints **sparse** scene JSON (`--out=path.json`). State can persist to `data/dreamer-demo.json` (set `DREAMER_SKIP_PERSIST=1` to disable). **`/export full`** includes **`dream_journal`** when non-empty. **`/journal [n]`** prints the last lines of the dream journal. GitHub Actions runs `typecheck`, `test`, **`snapshot:check`**, `preview:build`, and `demo:smoke` on push/PR.

**Browser preview (Shell scene + same Mind/Memory as the TTY demo, plain glyphs):**

```bash
npm install
npm run preview          # API on :8787 + Vite on :5173 — open http://127.0.0.1:5173
npm run preview:build    # static client → web/dist
npm run preview:api      # after build: serves UI + /api on http://127.0.0.1:8787
```

Optional env (Mind / locale / preview): `DREAMER_USE_MODEL=1` enables async `ModelProvider.complete` for free text. `DREAMER_MODEL_PROVIDER=noop|echo|openai_compat` (default noop). For **OpenAI-compatible** APIs set `DREAMER_OPENAI_API_KEY`, optionally `DREAMER_OPENAI_BASE_URL` (e.g. `http://127.0.0.1:1234/v1` for LM Studio) and `DREAMER_OPENAI_MODEL`. `DREAMER_LOCALE` selects demo strings (`en` today). Preview `POST /api/capability` accepts `{ themeId }` always and `{ tier }` when **`DREAMER_ALLOW_TIER_OVERRIDE=1`** (try **`?tier=T1_rich_unicode`** with override on). Distortion one-liners load from `packs/core/procedural/distortion-presets/baseline.yaml` (`transmission_one_liners`).

HTTP: `GET /api/health` (includes **`version`** from `package.json`), `GET /api/capability` (tier, theme, **`modelProviderId`**, flags), `GET /api/frame` (includes `motionMeta`, `glitchPulse`, `distortionLine`, `dreamJournalLines`, `dreamJournalTail`, `tapeTail`, `relicFirstPin`, `eyesVariant`, `themeId`, **`modelProviderId`**, …), `GET /api/tape?n=12`, `GET /api/export` (session JSON bundle), `POST /api/submit` `{ line }`, **`POST /api/ask` `{ prompt }`** (same as `/ask …` in the TTY), `POST /api/reset` (clear memory + tape + dream journal + mode), `POST /api/action` `{ type: "tab"|"dream" }`, `POST /api/mode` `{ mode }`, `POST /api/pause` `{ frozen }`, `POST /api/capability` `{ themeId?, tier? }`. In **dreaming** mode the scheduler fires rare **glitch** pulses (see `glitch_budget_per_hour` in the portrait pack) — one ambient cell briefly corrupts (`▒`/`░`). Model prompts are clipped to **`DREAMER_MODEL_PROMPT_MAX`** (default 12000 chars).

**Try in the cloud:** open the repo in **GitHub Codespaces** or **VS Code Dev Containers** (`.devcontainer/`) — `npm install` then `npm run verify`, `npm run demo`, or **`npm run preview`** (forward port **5173** for the UI).

**Contracts & packs:**

1. Validate packs against `contracts/schemas/` (see `tools/README.md`).
2. Load `config/companion.defaults.yaml` + theme + registered packs.
3. Wire Shell ↔ Mind ↔ Memory through the interfaces in `contracts/interfaces/`.

## License

Specify as the project matures.
