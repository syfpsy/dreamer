# Runtime interfaces

Stack-agnostic **behavioral contracts** for Shell, Mind, Memory boundaries. Implementations may be classes, modules, or RPC—shape and invariants matter, not language.

## Shell / presentation

| File | Role |
|------|------|
| `scene-model.interface.md` | Authoritative cell grid + layer tags |
| `shell-renderer.interface.md` | ShellFrameBundle → output for tier |
| `shell-frame-bundle.interface.md` | Facade: scene + text_ui + capability + diff + theme |
| `text-ui-layer.interface.md` | L4 text regions; transmission + prompt |
| `portrait-compositor.interface.md` | Packs → composite + constrained procedural mutation |
| `glyph-language-registry.interface.md` | Family-aware glyphs per capability tier |
| `animation-scheduler.interface.md` | Motion hierarchy, budgets, rare events |
| `ambient-field-engine.interface.md` | Sparse ambient simulations by region |
| `event-distortion-engine.interface.md` | Typed transmission distortions |
| `render-diff-engine.interface.md` | Minimal redraw between frames |
| `capability-detector.interface.md` | Probe → CapabilityProfile |
| `hybrid-graphics-adapter.interface.md` | Optional T2 overlays |

## Mind / orchestration

| File | Role |
|------|------|
| `command-router.interface.md` | Parse, mode-gated dispatch |
| `session-manager.interface.md` | Session tape |
| `model-provider.interface.md` | LLM / completion provider |
| `tool-action.interface.md` | Tools + audit |
| `module-loader.interface.md` | Pack discovery + registration |
| `mode-manager.interface.md` | Modes + transitions |

## Memory / continuity

| File | Role |
|------|------|
| `memory-manager.interface.md` | Curated stores |
| `artifact-manager.interface.md` | Symbolic artifacts |
| `memory-to-symbol-mapper.interface.md` | Promotion to visible symbolism |
| `persistence.interface.md` | Load/save backends |
| `import-export.interface.md` | Bundles |

See also `../README.md` and root `ARCHITECTURE.md`, `PROCEDURAL_ANIMATION.md`, `TERMINAL_CAPABILITY.md`.
