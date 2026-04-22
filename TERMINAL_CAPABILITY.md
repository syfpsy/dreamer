# Terminal capability & rendering strategy

## Intent

Dreamer must **adapt** to the environment without **artistic collapse**: the same **Sacred Machine + Industrial Ghost + light Dream Organism** identity at **T0 pure text** as at richer tiers. Do **not** assume truecolor, wide Unicode fidelity, GPU acceleration, or graphics protocols everywhere.

## What gets detected (conceptual)

Implementations expose a **CapabilityProfile** (see `contracts/schemas/capability-profile.schema.json`):

- **Color:** none / 16 / 256 / truecolor (best-effort).
- **Unicode:** ASCII-only / common BMP / wide (emoji, CJK, symbols)—**substitute via GlyphLanguageRegistry** when character unavailable.
- **Cell geometry:** monospace assumption; optional cell size for hybrid surfaces.
- **Graphics protocols:** none / sixel / iTerm inline / OSC 133 / canvas (web) / other—**optional** T2 path.
- **Performance hints:** budget for frame rate, max cells/sec redraw.

## Rendering strategy

1. **SceneModel first** — every tier consumes the same logical scene (grid + layers + attributes).
2. **Tier selection** — `CapabilityDetector` → `T0 | T1 | T2` (names align with `PROCEDURAL_ANIMATION.md`).
3. **Degradation rules:**
   - Drop to fewer Unicode codepoints; stay **within glyph family**.
   - Reduce motion amplitude before removing motion entirely.
   - Collapse rare effects before core silhouette.
   - Never degrade **text/UI layer** readability—prompt and command stay crisp.
4. **Hybrid (T2)** — **HybridGraphicsAdapter** may draw overlays (image, blur, cinematic transition) **above** or **beside** the cell grid; **must not** become the only path for core identity.

## Graceful failure

If a capability probe fails, assume **T0**. If a glyph is missing, use family **fallback table**, not `?` spam.

## Relation to Shell

Only **Shell** (and presentation adapters) depend on this document. Mind and Memory consume **none** of it directly.
