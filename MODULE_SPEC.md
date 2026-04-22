# Module pack specification

## Purpose

A **module pack** extends behavior without forking core: commands, optional panels, memory artifact types, companion entities, and small rituals. **Manifest-first**; validated by `contracts/schemas/module-pack.schema.json`.

## Pack structure (logical)

```
module-pack/
├── pack.manifest.yaml          # id, version, dependencies, contributions
├── commands/
│   └── *.yaml                  # command definitions → handler keys
├── panels/
│   └── *.yaml                  # optional shell panels (region, refresh)
├── artifacts/
│   └── types.yaml              # artifact type contributions
├── entities/
│   └── companion-entities.yaml # optional satellite definitions
├── ambient/                    # optional: ambient field module refs
│   └── *.yaml
├── distortions/                # optional: named distortion presets
│   └── *.yaml
├── simulations/                # optional: flow / cellular / swarm ids
│   └── *.yaml
├── memory/
│   └── extraction-hints.yaml   # optional patterns for Mind (policy)
└── README.md
```

## Manifest fields (required conceptually)

| Field | Description |
|-------|-------------|
| `id` | Reverse-DNS slug, e.g. `dreamer.baseline.shell`. |
| `version` | Semver string. |
| `compat` | `dreamer.contracts` version range. |
| `depends_on` | Portrait packs or other modules (optional). |
| `commands` | List of command contribution paths or inline defs. |
| `permissions` | memory:read, memory:write, tools:invoke, etc. |
| `modes` | Mode compatibility overrides (optional). |
| `contributions` | See below — procedural and shell registrations. |

### `contributions` (procedural / Shell)

Optional block (see `contracts/schemas/module-pack.schema.json`):

| Key | Purpose |
|-----|---------|
| `ambient_modules` | Ids/paths to ambient simulation manifests (flow-field, dust, ticks). |
| `distortion_presets` | Named transmission/event distortion recipes. |
| `companion_entities` | Micro-entity defs (orbit, glyph, future role: recorder, archivist, …). |
| `simulation_modules` | Pluggable engines: flow-field, cellular spread, swarm-lite, slow bloom. |
| `border_behaviors` | Panel border recompilation / shimmer hooks. |
| `mode_overlays` | Extra state-layer overlays beyond portrait pack defaults. |
| `artifact_renderers` | Map `artifact.type_id` → renderer hook key for Shell. |

All remain **data-first**; code registers **handlers** by id.

## Command contribution

Each command references a **handler key** resolved by implementation:

```yaml
id: memory.search
domain: memory
syntax: "/memory search <query>"
handler: mind.handlers.memorySearch
modes_allowed: [standby, listening, building, researching, focused, recovering]
```

**Shell** only knows presentation + dispatch key; **Mind** implements handler.

## Panels

Optional data for Shell: region (`status`, `side`, `footer`), update cadence, schema for payload. No business logic in YAML beyond declarative hints.

## Artifact types

Define new `artifact.type` values with:

- validation fields
- default portrait binding (slot, layer)
- rarity tier

## Companion entities

Satellite definitions: orbit path id, **glyph family** + tier fallbacks, attachment slot, optional **future role** (`recorder`, `watcher`, `archivist`, `dream_carrier`, `memory_guide`). Start **aesthetic**; architecture reserves hooks for real subsystem meaning.

## Loader behavior

1. Validate manifest against schema.
2. Topological sort on `depends_on`.
3. Register commands with CommandRouter (mode filter).
4. Register artifact types with ArtifactManager.
5. Register **contributions**: ambient modules, distortion presets, simulation modules, companion entities, border behaviors, mode overlays, artifact renderers — with **AmbientFieldEngine**, **EventDistortionEngine**, and Shell registries.
6. Expose panels to ShellRenderer registry.

## Baseline pack

See `packs/core/module-pack-baseline/` for starter manifest and placeholders.
