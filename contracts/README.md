# Contracts

Machine-readable **JSON Schemas** describe packs, config, memory, and session shapes. Human-readable **interface** specs describe runtime boundaries implementations must honor.

## Schemas (`schemas/`)

| File | Describes |
|------|-----------|
| `companion-config.schema.json` | Top-level companion + pack registry pointers. |
| `session-state.schema.json` | Session envelope: mode, ids, portrait snapshot refs. |
| `memory-record.schema.json` | Curated memory row shape. |
| `memory-operation.schema.json` | Proposed write from Mind. |
| `artifact.schema.json` | Symbolic artifact with visual binding. |
| `mode-definition.schema.json` | Mode behavior + UI + command matrix. |
| `command-definition.schema.json` | Single command registration record. |
| `portrait-pack.schema.json` | Portrait pack manifest + slot graph. |
| `module-pack.schema.json` | Module pack manifest. |
| `theme-tokens.schema.json` | Color roles + motion budgets. |
| `session-event.schema.json` | Session tape events. |
| `transmission-distortion.schema.json` | Typed line/region distortion. |
| `capability-profile.schema.json` | Terminal / surface tier + color + Unicode hints. |
| `scene-snapshot.schema.json` | SceneModel snapshot for tests / debug export. |
| `ambient-field-module.schema.json` | Ambient simulation manifest shape. |
| `glyph-registry-bundle.schema.json` | Tiered glyph tables per family. |

Version field: use `dreamer.contracts` semver in manifests; align with git tags later.

## Interfaces (`interfaces/`)

Markdown specs: methods, inputs/outputs, invariants—**no** implementation.
