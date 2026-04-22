# Interface: EventDistortionEngine

**Layer:** Shell  
**Purpose:** Apply **typed**, **budgeted** distortions to transmission / ritual lines or transient overlays—**ceremonial**, readable, rare.

## Methods

- `begin(event: DistortionEventSpec): DistortionHandle`
- `tick(handle: DistortionHandle): DistortionFrame | done`
- `abort(handle: DistortionHandle): void`

Specs align with `contracts/schemas/transmission-distortion.schema.json` and presets from module packs.

## Invariants

- **Glitch budget** consulted via AnimationScheduler / policy.
- Does not obscure **command input** or persistent status critical to operation.
- Causes: dream, memory resurfacing, unlock, major mode transition, strain, error class, symbolic reveal—not routine chat.
