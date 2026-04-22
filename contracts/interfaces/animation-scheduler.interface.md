# Interface: AnimationScheduler

**Layer:** Shell  
**Purpose:** Enforce **motion hierarchy** and **budgets**: micro-motion first; rare large effects only for meaningful causes; **glitch budget** for distortion-adjacent visuals.

## Motion hierarchy (enforced)

Stability order: **portrait core** > portrait edge > panels > ambient field. **Command / input region** — minimal motion; readability wins.

## Methods

- `tick(dtMs: number, ctx: SchedulerContext): ScheduledEffect[]`
- `requestRare(kind: RareEventKind, cause: string): ReservationResult`
- `remainingGlitchBudget(): number` — aligns with `PROCEDURAL_ANIMATION.md` / `ART_DIRECTION.md`

## Invariants

- Randomness uses **seeded** RNG mixed with identity + session salt + **region** + **time bucket** (see `RANDOMNESS_RULES.md`).
- **No** giant looping “ASCII GIF” patterns as default; prefer tiny deltas and temporal dithering.
- Glitch-like effects refuse when budget exhausted; **cause** logged for audit.
- Effects are **typed** (breath, flicker, orbit step, scan sweep, shimmer, glitch frame)—never unconstrained noise dumps.
