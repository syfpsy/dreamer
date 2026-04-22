# Roadmap — vertical slices, risks, simplifications



This roadmap extends prior slices with **procedural soul early**: cell-grid scene model, ambient field, capability tiers, diff-based redraw, and symbolic continuity. See `PROCEDURAL_ANIMATION.md` and `TERMINAL_CAPABILITY.md`.



## Phased vertical slices (build order)



### Slice 1 — Procedural soul proof (MVP heart, extended)



**Goal:** Prove **felt continuity** on a **layered cell simulation**—not static ASCII swaps.



Deliver:



- **SceneModel + multi-pass loop** (concept in code): evaluate state/mode → RNG → ambient step → portrait compose → mode overlay → event distortion (optional stub) → composite → **RenderDiff** → draw.

- **Stable iconic portrait** — silhouette + identity read from portrait pack; **micro-motion** (breath / flicker class) not GIF loops.

- **AmbientFieldEngine v1** — at least one region (e.g. peripheral field) with **one** pluggable behavior (e.g. flow-field drift) + density caps.

- **CapabilityDetector** stub — default **T0**; optional path to T1 substitutions via **GlyphLanguageRegistry** tables.

- **Seeded identity profile** — blink/orbit/drift personality parameters persisted.

- **Modes:** at least **standby** + **listening** with **visibly different** ambient + portrait micro-motion (restrained).

- **Session + profile** — persist seed, mode, evolution flags via `persistence`.

- **One symbolic memory artifact** — promotion path (MemoryToSymbolMapper policy stub) → visible **scar**, **relic**, or **halo** slot change.

- **One companion object** — single micro-entity (e.g. archive shard) with orbit / ambient motion personality.

- **Diff-based redraw** — **RenderDiffEngine** v1 (dirty rects or cell lists); full-frame fallback OK behind interface.



Exit criteria: demo shows **calm iconic presence**, **alive empty space**, **identity-consistent motion**, **one** readable symbolic change, **one** satellite, **efficient redraw path** exercised.



---



### Slice 2 — Dream, distortion, memory-driven mutation



- **Dream mode** behavior: softer residue, loosened geometry **within caps**; dream journal lines.

- **EventDistortionEngine** — 1–2 **typed** transmission distortions (e.g. phase slip, ghost line) on ritual events only.

- **Memory-driven portrait mutation** — constrained zone updates from promoted memory (policy + packs).

- **Glitch budget** wired end-to-end with AnimationScheduler.

- **Gallery / evolution** timeline (text-first OK) reflecting symbolic layer.



---



### Slice 3 — Installable procedural packs + richer capability-aware rendering



- **Hot-load** procedural contributions: ambient modules, portrait behavior manifests, distortion presets, companion entities.

- **T1** path: richer Unicode + color tables per **GlyphLanguageRegistry**.

- **T2** optional: **HybridGraphicsAdapter** for one cinematic transition or overlay—**without** depending on it for core UX.

- CI: validate packs + **scene snapshots** for golden tests.



---



### Slice 4 — Identity continuity & Mind integration



- Full **mode set** baseline (see `COMMAND_MAP`).

- **MemoryManager** raw tape vs curated; extraction proposals from Mind (stub → real).

- **Import/export** minimal bundle including artifact manifest + scene/pack versions.



---



### Slice 5 — Deeper behavior



- **ModelProvider** integration (swappable).

- **Tool/action** pipeline with audit log.

- **Skills/modules** load from registry at scale.



---



### Slice 6 — Productization



- Onboarding ritual, backups, privacy controls, retention policies.

- Stress ambient + diff + scheduler; optional cloud sync behind interfaces.



---



## Risks



| Risk | Mitigation |

|------|------------|

| Pack explosion / unmaintained YAML | Strict schemas, CI validation, small **core** procedural pack set first. |

| Visual noise / motion fatigue | Motion hierarchy, density caps, glitch budget; center calmer than edge. |

| Memory creep / surveillance feel | Transparent promotion rules; forget/export; mapper auditable. |

| Tier divergence (“only T2 looks good”) | **T0 must pass** art review; same SceneModel, tier swaps presentation only. |

| Implementation sprawl | Slice gates; procedural interfaces before optional polish. |



## Simplifications (explicitly allowed)



- **T0-only** until Slice 3; monochrome-first OK.

- **File-based persistence** before SQLite.

- **Mind stub** until Slice 5.

- **Single ambient behavior** + **single companion** in Slice 1.

- **No hybrid graphics** until Slice 3.



## Next actions (immediate)



1. Freeze **contracts_version** + add CI: schemas + pack manifests + example scene snapshots.

2. Implement Slice 1 behind **interfaces** — SceneModel, AmbientFieldEngine, RenderDiffEngine, CapabilityDetector (stub), GlyphLanguageRegistry (data); track with **`IMPLEMENTATION_CHECKLIST.md`**.

3. Add golden tests: one frame snapshot diff for standby vs listening.


