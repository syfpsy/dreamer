# Procedural animation & cell simulation — design note

This document extends **ART_DIRECTION.md** and **RANDOMNESS_RULES.md** with the **rendering and motion system**: layered simulation on a **character grid**, capability tiers, multi-pass pipeline, glyph semantics, ambient field as a subsystem, and memory-linked symbolism. It does **not** replace prior art doctrine; it **operationalizes** it for implementations.

## 1. Rendering model — layered simulation (not static frame swap)

The Shell visual field is a **scene** updated each tick from **state + packs + deterministic RNG**. The user-facing “ASCII” is the output of **compositing passes**, not a single monolithic string swap—though packs may still supply keyframes where appropriate.

### Conceptual layers (compositing order → bottom to top)

| Order | Layer | Role |
|-------|--------|------|
| L0 | **Core silhouette** | Stable iconic portrait; strongest read; least motion amplitude. |
| L1 | **Ambient field** | Sparse drifting signal, environmental life, “empty” space that is not dead. |
| L2 | **State** | Mode-specific behavior: density, directionality, veil, pressure. |
| L3 | **Event** | Rare high-impact transitions, distortions, unlocks, dream ingress, strain. |
| L4 | **Text / UI** | Prompts, transmission log, status, memory surfaces—**readability first**. |

**Clarity rule:** L4 always wins for legibility; L3 never permanently damages L4; L2 never fills the entire grid.

---

## 2. Capability tiers (scale without lock-in)

Implementations detect capabilities (see `TERMINAL_CAPABILITY.md`) and select a **quality tier**. Higher tiers **add** expressiveness; they are **not** required for identity.

| Tier | Name | Expectations | Identity |
|------|------|----------------|----------|
| **T0** | **Pure text** | Character cells + ANSI (16/256 color as available); minimal assumptions. | Must feel **intentional and premium**—sparse motion, strong silhouette, disciplined glyphs. |
| **T1** | **Rich Unicode** | Wider glyph sets, denser choices, richer color when available. | Same scene model; substitute glyphs **within family** via **GlyphLanguageRegistry**. |
| **T2** | **Hybrid graphics** | Optional cinematic beats: image-like overlays, canvas/WebGL, sixel/iTerm protocols, browser surfaces—**only where supported**. | Same **scene model** and **spec**; **HybridGraphicsAdapter** is optional; core loop never depends on it. |

**Architecture rule:** Mind and Memory stay agnostic of tier. Shell uses **CapabilityDetector** + **SceneModel** → **ShellRenderer** path; T2 adapters are plug-in.

---

## 3. Glyph-language system (first-class semantics)

Characters are grouped into **semantic families**. The renderer treats families differently for substitution, animation, and caps—**not** as interchangeable noise.

| Family | Meaning | Typical use |
|--------|---------|-------------|
| **structural** | Architecture, stable body, frame geometry | Chassis, borders, panels |
| **soft_signal** | Breath, haze, calm drift, low-energy field | Ambient field, veils |
| **dense_pressure** | Thinking load, processing density | Thinking/research pressure |
| **decay** | Residue, damage, unstable memory, dream drift | Dream, recovery, strain |
| **symbolic** | Ritual, relics, soul states, unlocks, vows | Artifacts, sigils, rare marks |

**Registry:** **GlyphLanguageRegistry** maps `(family, tier, codepoint set)` → allowed substitutions and animation constraints. Randomness stays **within family + region + timing** (see `RANDOMNESS_RULES.md`).

---

## 4. Procedural animation doctrine — micro-motion first

- **Avoid** giant looping “ASCII GIF” energy.
- **Prefer** tiny deltas: eye flickers, scan sweeps, contour breathing, ambient dot drift, relic orbit steps, panel pulse, border recompilation, signal shimmer, rare dream-phase distortion.
- **Large effects** — reserved for: wake, dream entry, severe strain, unlock, memory resurfacing, major mode transition, companion evolution.

**Motion hierarchy (stability):** portrait center > portrait edge > panels > ambient field (field may move more, but still capped). **Command / input area:** minimal motion; always readable.

**Timing:** very small per-frame deltas; **temporal dithering**; variable windows; **slow non-uniform phase** to avoid obvious loops (see §6).

---

## 5. Four controlled randomness categories (authorial, not noisy)

Aligned with `RANDOMNESS_RULES.md`:

1. **Seeded identity** — blink personality, preferred noise family, contour asymmetry, signature drift, ornament density, relic orbit style.
2. **State-based** — mode alters density, softness, field activity, distortion eligibility.
3. **Region-based** — portrait core vs edge, empty field, borders, command area, memory surfaces: different caps and families.
4. **Time-based** — variable timing windows, rare events, slow phase drift; **no synchronized chaos** across all regions.

---

## 6. Multi-pass frame loop (conceptual)

Each frame (or throttled tick):

1. **Evaluate** session + mode + emotional posture (from Mind policy surface, not raw LLM fluff).
2. **Advance** deterministic RNG streams (seeded + salted).
3. **AmbientFieldEngine** — step simulations (flow field, dust, ticks).
4. **PortraitCompositor** — micro-motion, slot state, **constrained** procedural mutation (zones + intensity caps).
5. **State overlays** — mode veil / pressure / recovery stitch.
6. **EventDistortionEngine** — apply if active event window (budgeted).
7. **Composite** to **SceneModel** (grid + attributes: fg/bg, weight, family tag per cell if needed).
8. **RenderDiffEngine** — diff vs previous frame; **invalidate** only changed regions/cells where possible.
9. **Text/UI layer** — write log, prompt, status **last**; clip distortions from obscuring input.

**Source of truth:** **SceneModel + render spec + packs**—not a particular terminal API.

---

## 7. Portrait — procedural mutation without losing icon

- Start from a **strong, stable silhouette** and identity read.
- **Mutations only** in approved **zones** and **intensities** (pack-declared): eyes, visor scan, contour breath, jaw micro-shift, halo flicker, scar activation, relic orbit, edge instability (dream), frame fragmentation under strain/repair.
- **Forbidden:** whole-portrait rescramble; family-unconstrained replacement; animation that destroys silhouette recognition.

**Constraint-based mutation** (pluggable module): emotional/long-term change within caps—see `PORTRAIT_SPEC.md`.

---

## 8. Ambient field — serious subsystem

Empty regions carry **sparse controlled life**: punctuation drift, scan residue, coordinate ticks, dormant symbols fading in/out, signal dust, directional micro-flow.

**Mode flavor:**

| Mode | Field read |
|------|------------|
| standby | sparse, calm |
| thinking | denser, more **directional** |
| dreaming | looser geometry, more residue, surreal **softness** (still capped) |
| recovering | **stitched**, cautious, reorganizing |

**Never** full-screen snowstorm.

---

## 9. Pluggable simulation behaviors (optional, abstract)

| Style | Example use |
|-------|-------------|
| Flow-field | Dust drift, orbiting fragments, signal vectors |
| Cellular / rule spread | Corruption creep, healing, memory surfacing front |
| Constraint portrait mutation | Long-term emotional / relational visual change |
| Swarm-lite | Companion satellites, archive fragments |
| Reaction-diffusion–like (slow) | Dream halos, sacred bloom (low frequency) |

These are **behavior modules** registered by packs, not hardcoded in UI.

---

## 10. Transmission distortion — ceremonial, rare

- Select events only: messages, dream lines, memory recall lines, soul transitions.
- Effects: resolve from noise, brief desync, phase-in through soft signal, ghost trail—**typed** in spec (`contracts/schemas/transmission-distortion.schema.json`).
- **Glitch budget:** most of most sessions = stable; glitch-like visuals **only** for error class, dream, unlock, major transition, strain, symbolic reveal (see **ART_DIRECTION.md**).

---

## 11. Memory → visual mapping (with promotion rules)

Curated memory **may** promote to visible symbolism **only** under explicit rules (see **MEMORY_MODEL.md** §Memory-to-visual promotion). The Shell renders **continuity**, not only text about it.

Eligible classes include: durable preferences, shared milestones, repeated project themes, repaired misunderstandings, persistent goals, major identity events—each mapped to artifacts, scars, sigils, orbit objects, seams, halos, gallery snapshots as appropriate.

**MemoryToSymbolMapper** (Memory → Shell contract) separates **storage** from **symbolic eligibility**. Example rule shapes: [`config/promotion-policy.example.yaml`](./config/promotion-policy.example.yaml).

---

## 12. Companion objects (first-class optional)

One or more **micro-entities** (archive shard, signal bird, relic drone, sentry spark, lantern mote, familiar satellite) with:

- own motion personality (seeded),
- optional state + symbolic link to memory/mode,
- future role hooks: recorder, watcher, archivist, dream-carrier, memory guide.

Architected as **slots + pack definitions**, not ad hoc sprites.

---

## 13. Minimum implementation to prove the idea (without overbuilding)

1. **SceneModel** as a grid + cell metadata; one **CapabilityDetector** stub (T0 default).
2. **Multi-pass** order hardcoded in Shell loop but **isolated** behind interfaces; output a **ShellFrameBundle** (see `shell-frame-bundle.interface.md`) for the renderer.
3. **GlyphLanguageRegistry** loading [`packs/core/glyph-registry/bundle.yaml`](./packs/core/glyph-registry/bundle.yaml) (five families + T0/T1 tables).
4. **TextUILayer** for L4; never let art layers own the prompt line.
5. **AmbientFieldEngine** v1: single region + one flow-field behavior module.
6. **RenderDiffEngine** v1: rectangular dirty regions or cell diff list.
7. **One** companion entity + **one** symbolic artifact affecting portrait slot; mapper wired to example promotion YAML or equivalent stub.
8. **Glitch budget** enforced in **AnimationScheduler** + **EventDistortionEngine**.

Slice 1 acceptance: see **`IMPLEMENTATION_CHECKLIST.md`**. Everything else can stub until later slices.
