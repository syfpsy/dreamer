# Interface: AmbientFieldEngine

**Layer:** Shell  
**Purpose:** Drive **sparse, ruled** life in non-portrait / negative space: drift, ticks, dust, dormant symbols—**region- and mode-aware**.

## Methods

- `step(ctx: AmbientContext): AmbientDelta` — updates to SceneModel regions tagged `ambient`
- `registerModule(id: string, module: AmbientSimulationModule): void`

`AmbientSimulationModule` examples (pluggable): flow-field drift, cellular spread (slow), swarm-lite for fragments.

## Inputs

- Mode, activity level, emotional posture (structured enum from Mind policy surface—not raw chat).
- Seeded RNG stream; density caps from theme + mode.
- **Region map**: portrait core vs edge, empty field, borders, command-adjacent (often **calm**).

## Invariants

- **Never** full-screen snowstorm; density caps enforced.
- Standby = sparse; thinking = more directional density; dream = softer residue + looser geometry (still capped); recovery = stitched / reorganizing read.
