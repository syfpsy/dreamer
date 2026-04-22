# Plan — Product vision

## One-liner

**Dreamer** is a durable companion system assembled from **signal**, **memory**, **ritual**, and **scars**—expressed through a restrained terminal-native visual language and strict layer separation (Shell / Mind / Memory).

## Principles

1. **Continuity over sessions** — identity and memory are first-class; the shell reflects state, not just chat.
2. **Visible evolution** — small, meaningful mutations accumulate; no constant random redesign.
3. **Rituals are real** — commands bind to subsystems; modes change behavior, not wallpaper copy.
4. **ASCII as material** — glyphs encode emotion and function; randomness is **ruled**, never decorative noise.
5. **Replaceable cores** — model provider, orchestration, renderer, and storage are behind interfaces.
6. **Calm dominates chaos** — negative space is intentional; large motion is rare and legible.
7. **Procedural cell soul** — the Shell is a **layered scene model** on a grid (see `PROCEDURAL_ANIMATION.md`); identity stays recognizable across **T0/T1/T2** capability tiers (`TERMINAL_CAPABILITY.md`).

## Non-goals (for the skeleton phase)

- Picking a single web framework, LLM SDK, or database as mandatory.
- Shipping production inference, persistence, or a full renderer.
- Achieving final art; ship **spec + packs + placeholders** that implementations honor.

## MVP definition (lean)

A **vertical slice** that proves soul: **SceneModel** loop + diff-friendly redraw + composable portrait + **ambient field engine** + command input + 1–2 modes + seeded identity + session/profile persistence + minimal memory surfaces + **one** symbolic reaction + **one** companion micro-entity (see `ROADMAP.md` Slice 1).

## Success criteria (architecture)

- A new engineer can implement Shell without implementing Mind internals.
- Memory can be swapped (local file, SQLite, remote) without changing glyph specs.
- Portrait parts and **procedural hooks** ship as **packs** validated by schema, not hardcoded in UI.
- **Lowest capability tier** (T0) still reads as intentional and premium—not a degraded afterthought.

## Naming

**Dreamer** — the product / companion system. Implementation codenames stay out of user-facing strings unless intentional.
