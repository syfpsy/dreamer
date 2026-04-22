# Interface: PortraitCompositor

**Layer:** Shell (library usable by Mind for validation previews)  
**Purpose:** Resolve portrait **packs + slot state** into a layered composite for the renderer.

## Inputs

- `PortraitPack` manifests (validated)
- `PortraitState` — selected variants per slot, unlock flags, artifact bindings, **deformation state** (bounded)
- `ModeId`, scheduler tick, seeded RNG streams
- `GlyphLanguageRegistry` — family-aware substitution for tier
- **Mutation constraints** from pack: approved zones, max intensity, allowed modes

## Methods

- `compose(state: PortraitState, ctx: ComposeContext): CompositeFrame`
- `applyProcedural(state: PortraitState, ctx: ComposeContext): CompositeFrame` — micro-motion + constrained deformation (never full rescramble)
- `explain(state: PortraitState): SlotResolution[]` — debug / tooling

## Invariants

- Unknown slots use pack **fallback**, never throw in production path.
- Output dimensions fixed by contract for current layout preset.
- **Silhouette / identity** remain recognizable; procedural passes cannot replace structural family with random decay family except in declared dream/strain channels.
