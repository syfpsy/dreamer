# Architecture — Shell, Mind, Memory

## Layer model (strict boundaries)

```
┌─────────────────────────────────────────────────────────────┐
│                        SHELL                                 │
│  Input, transmission log, portrait, ambient field, panels,  │
│  overlays, cosmetics, transitions, ritual affordances         │
└───────────────────────────┬─────────────────────────────────┘
                            │ contracts: UI state, commands,
                            │ portrait frame, theme tokens
┌───────────────────────────▼─────────────────────────────────┐
│                         MIND                                 │
│  Conversation loop, tool/action dispatch, routing, skills,    │
│  mode orchestration, memory extraction proposals, modules     │
└───────────────────────────┬─────────────────────────────────┘
                            │ contracts: memory writes, artifacts,
                            │ session events, mode transitions
┌───────────────────────────▼─────────────────────────────────┐
│                        MEMORY                                │
│  Session history (raw), curated stores, artifacts, exports, │
│  evolution flags, unlocks, profile                            │
└─────────────────────────────────────────────────────────────┘
```

**Rule:** Shell never writes long-term memory directly without Mind policy. Mind never owns rendering. Memory never runs tools without Mind.

## Core runtime concepts

| Concept | Owns | Consumes |
|--------|------|----------|
| **Session** | ordered events, ephemeral working set | user input, mind outputs |
| **Profile** | identity seed, preferences, unlock map | memory writes, user edits |
| **Mode** | behavioral + UI contract | mind + user commands |
| **Portrait state** | slot assignments, layer params, deformation state | mode, memory artifacts, packs |
| **Scene model** | composited cell grid + metadata for one frame | compositor + ambient + events |
| **Artifact** | symbolic memory with visual binding | memory layer + pack rules |
| **Capability profile** | detected terminal / surface features | CapabilityDetector |

## Procedural rendering (Shell)

The Shell is a **layered simulation on a character grid** (see `PROCEDURAL_ANIMATION.md`): silhouette → ambient field → state → event → text/UI. Packs drive **data**; engines enforce **budgets** and **families**. The **source of truth** is the **scene model + specs**, not a particular TTY or canvas library.

### Multi-pass frame loop (conceptual)

1. Evaluate session, mode, and active events.
2. Advance deterministic RNG streams (identity + session + region + time buckets).
3. **AmbientFieldEngine** — step field simulations (sparse).
4. **PortraitCompositor** — iconic base + micro-motion + **constrained** procedural mutation (zones/intensity).
5. Apply **mode** overlays (state layer).
6. **EventDistortionEngine** — if an event window is active and budget allows.
7. Composite into **SceneModel**; **RenderDiffEngine** computes dirty cells/regions.
8. Draw **text/UI** last (transmission, prompt, status, memory surfaces).

Mind and Memory **never** depend on this loop; they emit **events and proposals** only.

## Interface index (see `contracts/interfaces/`)

| Interface | Responsibility |
|-----------|----------------|
| `shell-renderer` | Consume **ShellFrameBundle**; output ANSI/canvas/hybrid draw calls; **no** LLM. |
| `text-ui-layer` | Prompt, log, status, memory text—L4; legibility invariants. |
| `shell-frame-bundle` | Facade combining scene + text + capability + diff + theme (see interface doc). |
| `scene-model` | Authoritative logical grid + cell attrs for one frame; layer tagging. |
| `portrait-compositor` | Packs → silhouette + slots + procedural mutation **within constraints**. |
| `glyph-language-registry` | Family-aware glyph sets, substitution by tier, animation constraints. |
| `animation-scheduler` | Micro-motion first; motion hierarchy; glitch/dream **budgets**. |
| `ambient-field-engine` | Sparse ambient life; region + mode rules; optional pluggable sim modules. |
| `event-distortion-engine` | Typed transmission/event distortions; rarity; never obscures input. |
| `render-diff-engine` | Previous vs current frame → minimal redraw set. |
| `capability-detector` | Probe color, Unicode, graphics protocols → CapabilityProfile + tier. |
| `hybrid-graphics-adapter` | Optional T2 overlays; scene model remains canonical. |
| `memory-to-symbol-mapper` | Eligible memory → symbolic shell/portrait bindings (policy). |
| `command-router` | Parse, authorize, dispatch by mode and module registry. |
| `session-manager` | Session lifecycle, event ordering, correlation IDs. |
| `memory-manager` | Categories, retention, merge/dedupe proposals, forget/prune. |
| `artifact-manager` | Create/update symbolic artifacts; bind to portrait slots. |
| `mode-manager` | Valid transitions, overlays, command visibility. |
| `module-loader` | Discover packs, validate manifests, register commands/panels. |
| `persistence` | Load/save profile, memory stores, exports; pluggable backend. |
| `model-provider` | Chat/completions; swappable local/remote. |
| `tool-action` | Executable capabilities with consent + audit trail. |
| `import-export` | Portable bundles of memory + cosmetics + audit metadata. |

## Event flow (conceptual)

1. User input → Shell → **CommandRouter** (may short-circuit ritual commands).
2. Non-command text → Mind (via **ModelProvider** + **ToolAction** as needed).
3. Mind emits **SessionEvents** (assistant text, tool results, mode changes).
4. Mind proposes **MemoryOperations**; **MemoryManager** applies policy.
5. **ArtifactManager** + **MemoryToSymbolMapper** derive / update symbolic visuals; **PortraitCompositor** + **AmbientFieldEngine** update scene.
6. Shell renders via **SceneModel** → **RenderDiffEngine** → **ShellRenderer** (+ optional **HybridGraphicsAdapter**); **AnimationScheduler** governs motion budgets.

## Optional technology examples (not mandates)

- **Persistence:** SQLite, LMDB, files, or remote API—behind `persistence`.
- **Shell surface:** TUI (e.g. blessed-like), canvas DOM terminal, or native—behind `shell-renderer`.
- **Orchestration:** single loop, queue workers, or graph—Mind stays behind one façade.

## Extension points

- **Portrait part packs** — slots, variants, **glyph families**, procedural hooks, mutation constraints, narrative meaning.
- **Module packs** — commands, panels, artifact types, **ambient modules**, **distortion presets**, **companion entities**, border behaviors, mode overlays.
- **Themes** — palette + motion personality + density caps + tier hints.
- **Procedural packs** — ambient behaviors, portrait micro-motion behaviors, simulation plugins (registered by id).

## Cross-references

- `PROCEDURAL_ANIMATION.md` — full doctrine: layers, tiers, pipeline, glyph families, ambient, distortion, mapping rules.
- `TERMINAL_CAPABILITY.md` — degradation strategy and CapabilityProfile.
