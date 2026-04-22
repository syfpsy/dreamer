# Interface: ShellRenderer

**Layer:** Shell  
**Purpose:** Turn a **SceneModel** (and text/UI overlay plan) into **terminal output** for the active **CapabilityProfile** / tier—**no** Mind or Model I/O.

## Inputs

- `SceneModel` — authoritative cell grid + attributes for art layers (see `scene-model.interface.md`).
- `TextUILayer` — prompt, transmission log, status, memory surfaces (legibility-first; applied **after** art composite in the pipeline).
- `CapabilityProfile` — from `capability-detector.interface.md`; selects T0/T1/T2 strategies.
- `ThemeTokens` — palette and motion caps.
- Optional: `RenderDiff` — dirty regions/cells from `render-diff-engine.interface.md` to minimize output.
- Optional: `HybridGraphicsLayer` — T2-only overlay handles from `hybrid-graphics-adapter.interface.md`.

`ShellViewModel` may remain a façade that bundles the above; the **canonical** inputs are SceneModel + Text/UI + capabilities.

## Methods (conceptual)

- `renderFrame(bundle: ShellFrameBundle): void`
- `resize(cols: number, rows: number): void`
- `setTheme(tokens: ThemeTokens): void`
- `setCapability(profile: CapabilityProfile): void`

## Invariants

- No network or model I/O.
- **Text/UI** remains readable; distortions do not own the input line.
- **Degrades** gracefully: same SceneModel logic, fewer glyphs/colors/motions at lower tiers—not identity collapse.
- Deterministic given the same bundle + profile.
