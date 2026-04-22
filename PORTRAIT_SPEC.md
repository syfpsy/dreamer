# Portrait specification

## Composable slots (not monolith)

The portrait is a **slot graph** resolved at runtime from **portrait part packs**. Each slot accepts **variants** with state rules, unlock rules, palette rules, transitions, and fallbacks.

### Canonical slots (baseline)

| Slot | Role |
|------|------|
| `chassis` | Outermost structural frame; silhouette anchor. |
| `head` | Primary head volume or housing. |
| `eyes` | Gaze / aperture; highest micro-motion. |
| `visor` | Optional band / screen; mode overlay partner. |
| `jaw` | Lower articulation; tension micro-motion. |
| `shoulders` | Width, load-bearing read. |
| `core` | Chest / reactor / heart glyph cluster. |
| `scar.*` | Named scar channels (e.g. `scar.left`). |
| `relic.*` | Equipped relic anchors. |
| `halo` | Signal halo; rare events. |
| `env` | Environment strip (behind figure). |
| `overlay.mode` | Mode-driven filter (listening veil, dream haze). |
| `overlay.event` | Short-lived symbolic event (unlock, glitch). |
| `companion.*` | Satellite slots (drone, shard, bird). |

Implementations may extend slots; **core** must ignore unknown slots gracefully with fallback.

## Layers (render order)

1. `silhouette` — chassis + env back.
2. `identity` — head, jaw, shoulders, core.
3. `micro_motion` — eyes, jaw subframes, panel pulse.
4. `ambient_noise` — soft/decay at edges (clipped).
5. `mode_overlay` — from ModeManager + pack.
6. `symbolic_event` — relics, sigils, unlock flares.

## Variant resolution

Priority order (typical):

1. **Event override** — short-lived symbolic layer wins.
2. **Mode variant** — if slot defines `by_mode`.
3. **State variant** — e.g. `thinking` eye aperture.
4. **Unlock variant** — milestone or artifact.
5. **Default variant** — pack-defined.
6. **Global fallback** — minimal structural glyph from chassis pack.

## Animation personality

Packs declare **personality** keys (data, not code):

- `breath_rate`, `breath_depth` (cells or normalized)
- `eye_flicker_probability` (per minute, capped)
- `glitch_budget` (per hour)
- `dream_distortion_weight`

**AnimationScheduler** enforces global budgets across packs.

## Evolution

- **Milestone unlock** — new variant ID becomes eligible.
- **Memory-bound** — artifact type maps to slot patch (e.g. scar).
- **Cooldown** — prevent visual thrash.

## Transitions

Slot `transition_rules` define cross-fade or stepped ASCII frames between variants; keyed by `mode_transition` or `artifact_equip`.

## Pack layout

See `packs/core/portrait-pack/` and `contracts/schemas/portrait-pack.schema.json`.

## Renderer independence

Packs store **logical frames** (rows of strings + metadata) or **generator rules** (deterministic). The **PortraitCompositor** maps logical frames to actual cells for the **SceneModel** (then ShellRenderer / diff), not directly to “a PNG of ASCII.”

---

## Alignment with procedural / cell-grid simulation

The portrait is **not** only cross-fading static key art. It participates in the **layered simulation** described in `PROCEDURAL_ANIMATION.md`:

- **Core silhouette + identity** stay **dominant** (iconic read first).
- **Micro-motion** — eyes, visor scan, contour breathing, halo flicker — uses small per-tick deltas and **glyph-family** rules via **GlyphLanguageRegistry**.
- **Stateful deformation** — jaw tension, edge instability (dream), frame fragmentation under strain/repair — only in **approved mutation zones** with **intensity caps** (declared in pack: `mutation_zones`, `procedural_behavior_refs`, `mutation_policy`).
- **Relics / scars / companion attachments** update slots and/or orbit parameters without breaking base silhouette.

**Forbidden:** unconstrained procedural regeneration of the entire portrait; replacing identity with noise; animation that exceeds scheduler budgets.

---

## Procedural hooks (pack-declared)

Portrait part packs may declare:

- `glyph_family` per slot (default semantic family for cells).
- `mutation_zones` — id, `max_intensity`, `allowed_modes`.
- `procedural_behavior_refs` — keys into `packs/core/procedural/portrait-behaviors/` (or pack-local) manifests.
- Pack-level `procedural.mutation_policy`: `strict` | `normal` | `dream_loose`.

See `contracts/schemas/portrait-pack.schema.json`.
