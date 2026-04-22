# Shell (implementation placeholder)

**Owns:** terminal UI as a **layered cell simulation** (SceneModel), portrait region, ambient field engine, transmission log + distortion, command input, overlays, cosmetics, capability detection, optional hybrid graphics adapter.

**Must not:** import model providers or persist curated memory except via declared Shell rituals that delegate to Mind/Memory APIs.

Wire against `scene-model.interface.md`, `text-ui-layer.interface.md`, `shell-frame-bundle.interface.md`, `shell-renderer.interface.md`, `portrait-compositor.interface.md`, `glyph-language-registry.interface.md`, `animation-scheduler.interface.md`, `ambient-field-engine.interface.md`, `event-distortion-engine.interface.md`, `render-diff-engine.interface.md`, `capability-detector.interface.md`, and optionally `hybrid-graphics-adapter.interface.md`. See `PROCEDURAL_ANIMATION.md`, `TERMINAL_CAPABILITY.md`, and `IMPLEMENTATION_CHECKLIST.md`.

**Runnable stub:** `src/shell/run-demo.ts` — SceneModel, `detectCapability()`, glyph registry, ambient strip, portrait YAML compose, **companion orbit** (symbolic glyph in ambient strip), diff stats, `ShellFrameBundle` placeholder. Also: `demo-scene.ts` (shared builder), `dump-snapshot.ts`, `smoke.test.ts`.

Run `npm run demo` (Node 20+). Override tier: `DREAMER_TIER=T0_pure_text` (or `T1_rich_unicode`).
