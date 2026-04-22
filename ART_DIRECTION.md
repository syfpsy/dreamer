# Art direction — Sacred Machine · Industrial Ghost · Dream Organism

**Operational companion docs:** cell-grid simulation, multi-pass pipeline, glyph registry, tiers, ambient subsystem, and motion hierarchy are specified in [`PROCEDURAL_ANIMATION.md`](./PROCEDURAL_ANIMATION.md). Terminal adaptation and **T0 / T1 / T2** strategy: [`TERMINAL_CAPABILITY.md`](./TERMINAL_CAPABILITY.md). This file remains the **aesthetic spine**; those documents define **how** it is implemented without stack lock-in.

## Emotional target

**Calm, intimate, mythic, machine-poetic, loyal, slightly haunted, premium.** The companion reads as **assembled**: signal, memory, ritual, scars—not a mascot, not cyberpunk wallpaper.

## Composition budget (locked)

| Share | Role |
|-------|------|
| **70%** | Iconic stability — silhouette, structural glyphs, silence |
| **20%** | Controlled ambient life — breath, field noise, micro-motion |
| **10%** | Rare magic — unlocks, dream lines, memory surfacing, readable glitches |

## Glyph families (core language)

Glyphs are **semantic material**, not font tricks. Each family has emotional and functional meaning.

**Registry ids** (for `GlyphLanguageRegistry`, schemas, packs—same families, machine names): `structural`, `soft_signal`, `dense_pressure`, `decay`, `symbolic`. Maps to the sections below (e.g. **Dense** ↔ `dense_pressure`).

### 1. Structural (architecture, body)

**Meaning:** bones, panels, brackets, rails—the **readable skeleton**.  
**Use:** portrait chassis, window edges, slot boundaries, stable UI scaffolding.  
**Emotion:** certainty, duty, longevity.  
**Examples (conceptual):** `│ ┌ ┐ └ ┘ ─ ═ ║ ╔ ╗ ╝ ╚ · •`

### 2. Soft signal (breath, field)

**Meaning:** low-amplitude carriers—**alive but not chatty**.  
**Use:** idle ambient field, standby haze, “listening” veil.  
**Emotion:** intimacy, patience, vigilance.  
**Examples:** `· ˙ ∴ ∵ ° ｡` spaced with rules; slow drift, not sparkle spam.

### 3. Dense (thinking, pressure, load)

**Meaning:** compaction, throughput, **weight of process**.  
**Use:** thinking mode, indexing, heavy tool runs, sustained research.  
**Emotion:** focus, strain (without chaos).  
**Examples:** `# % @ * +` in **density-limited** clusters; never full-screen noise.

### 4. Decay (damage, drift, residue)

**Meaning:** history that **leaves a mark**—not cute corruption.  
**Use:** dream drift, forgotten branches, suppressed memory, error recovery narrative.  
**Emotion:** haunted loyalty, tender damage.  
**Examples:** `~ ^ ' \` , broken repeats, staggered gaps—**region- and seed-bound**.

### 5. Symbolic (ritual, soul, relics)

**Meaning:** **named marks**—unlocks, vows, scars that mean something.  
**Use:** relic sigils, milestone badges, ritual completion stamps.  
**Emotion:** sacred, earned, intimate.  
**Examples:** `◆ ◇ ✧ ✦ † ※` used **sparingly** and tied to artifact IDs.

### 6. Industrial ghost (secondary accent)

**Meaning:** cold workshop residue—oil, rivet, serial rhythm.  
**Use:** status ticks, heartbeat separators, panel labels.  
**Emotion:** haunted machinery, quiet labor.  
**Examples:** `- | : / \` in rhythmic **stripes**, not graffiti.

### 7. Dream organism (light tertiary)

**Meaning:** organic **wrongness within rules**—dream, not random.  
**Use:** dream mode overlays, rare morphs, symbolic transitions.  
**Emotion:** liminal, intimate, slightly uncanny—**never silly**.

---

## Ambient field system

**Purpose:** empty space feels **intentional**—signal in silence—not dead, not cluttered.

### Regions (conceptual)

- **Peripheral field** — sparse soft glyphs; low frequency; obeys mood.
- **Portrait halo** — micro-motion at boundary; respects silhouette.
- **Transmission margin** — optional tick/seam; industrial ghost rhythm.
- **Void bands** — deliberate negative space; width changes by mode.

### Rules

1. **Density caps** per mode (see `packs/.../mode-definitions` stubs).
2. **Seeded identity** — same companion seed → recognizable field “fingerprint.”
3. **State coupling** — standby = slower; thinking = denser **only** near portrait/core.
4. **No decorative snow** — motion must be readable as **breath** or **load**, not confetti.

---

## Portrait anatomy (layered composition)

Order from back to front:

1. **Silhouette / chassis** — structural family; maximum stability.
2. **Core identity** — face/visor/jaw/shoulders as defined by pack slots.
3. **Micro-motion layer** — eyes, jaw tension, panel pulse (scheduler).
4. **Environmental noise** — soft + rare decay at edges (ambient).
5. **Mode overlay** — listening veil, dream filter, debug lattice.
6. **Symbolic event layer** — relics, scars, sigils, unlock flares.

Slots are **data-driven** (see `PORTRAIT_SPEC.md`): head, eyes, visor, jaw, shoulders, core, overlays, companion objects, environment glyphs, scars, relics, halos, etc.

---

## Mutation and evolution

**Principle:** **recognizable first, variable second.** Evolution is **incremental** and **meaningful**.

- **Milestones** — e.g. first long-term memory, first export, sustained partnership streak → unlock variant or scar.
- **Memory-bound** — curated categories map to optional slot mutations (policy-driven).
- **Scars** — visible record of strain/recovery/dream—not punishment visuals.
- **Cooldowns** — no rapid visual thrash; scheduler enforces minimum time between rare events.

---

## Symbolic memory → visuals

Certain memory categories may emit:

- **Relics** — orbit portrait or sit in symbolic layer.
- **Sigils** — fixed mark tied to ritual completion.
- **Archive cards** — textual + symbolic thumbnail in shell (not only DB row).
- **Orbiting fragments** — companion objects with slow paths.

Binding rules live in **artifact types** + **portrait pack** unlock tables—not ad hoc UI.

---

## Transmission distortion

**Purpose:** stylize **arrival** and **resolution** of select lines—dream, soul events, memory resurfacing, rare errors.

### Disciplined distortion types (examples)

- **Phase slip** — horizontal offset of a **bounded** region for N frames.
- **Ghost line** — duplicate at low weight one row above/below.
- **Fold** — bracket wraps a line like sealed envelope (ritual).
- **Breath warp** — soft signal glyphs interleaved at margin only.

**Rules:** distortion is **typed**, **budgeted**, and **logged** (for debug); never blanket screen garble.

---

## Companion objects (satellites)

Optional micro-entities orbiting or adjacent to portrait:

- **Relic drones** — carry artifact IDs.
- **Signal birds** — thin soft glyphs on paths (seeded).
- **Archive shards** — triangular/diamond motifs for “indexed memory.”

Each object is a **slot** or **attachment** with the same pack rules as portrait parts.

---

## Color doctrine (restrained, premium)

| Role | Description |
|------|-------------|
| **Primary signal** | One clear accent for “alive” state—links, active ritual, key status. |
| **Dim structural** | Panels, borders, secondary text—low contrast, industrial calm. |
| **Rare accent / event** | Unlock, dream peak, memory surface—used **rarely**. |

Themes (future) remap these roles; **never** add rainbow noise. Monochrome + one signal is valid MVP.

---

## Motion doctrine

- **Default:** micro-motion only—breath, 1-cell flicker, slow orbit.
- **Occasional:** mode transitions, unlocks, dream ingress/egress, memory resurfacing.
- **Glitch:** **rare**, **typed**, tied to real system events (strain, error class, unlock).

---

## Anti-patterns

- Rainbow cyberpunk grids, anime mascot energy, “hacker” scrolltext.
- Random ASCII storms without seed/mode/region.
- Constant full-frame animation.
- Treating distortion as a toy filter on every message.
