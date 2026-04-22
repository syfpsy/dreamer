# Implementation checklist — Slice 1 (procedural soul proof)

Use with `ROADMAP.md` Slice 1. Check items when behavior is **verified**, not merely stubbed.

## Scene & pipeline

- [x] **SceneModel** allocates grid; cells carry optional `family`, `weight`, fg/bg.
- [x] **Multi-pass order** in `buildDemoScene` (ambient dots → portrait → companion strip) + **Text/UI** overlay last via `applyTextUi` (see `PROCEDURAL_ANIMATION.md` §6; event/state layers still shallow).
- [x] **ShellFrameBundle** constructed in `run-demo.ts` (facade toward `shell-frame-bundle.interface.md`).
- [x] **Text/UI** (`text-ui.ts`) applies after grid lines; prompt on bottom row.

## Capability & glyphs

- [x] **`detectCapability()`** (`capability.ts`); override `DREAMER_TIER`; safe defaults.
- [x] **Glyph registry** loads `packs/core/glyph-registry/bundle.yaml`; `pickGlyph` stays in family.
- [x] **T0** path works (`NO_COLOR` / default); tier shown in header.

## Motion & ambient

- [x] **`advanceScheduler()`** (`animation-scheduler.ts`): mode-based **ambient scale**, **breath phase** for portrait; meta line shows `motionMeta`.
- [x] **Ambient** sampling uses `density * sched.ambientScale` (`ambient-field.ts`).
- [x] No full-screen noise; thinking vs standby differ by scale factor.

## Portrait

- [x] **Pack metadata** on `PortraitPackYaml` (`procedural`, `animation_personality`).
- [x] **Idle micro-motion:** `composePortraitBlock` + `breathShimmer` toggles core `◇` ↔ `·` (not GIF loops).

## Memory & symbols

- [x] **Promotion policy** `config/promotion-policy.example.yaml` + `evaluateAfterMemoryWrite` → **relic.first_pin** once per profile (`promotion.test.ts`).
- [x] **Shell feedback:** artifact counts + mind reply line in `run-demo.ts` (portrait slot binding still future).

## Companion

- [x] **Orbiting symbolic glyph** in ambient strip (`demo-scene.ts` + `companion-orbit.ts`).

## Performance

- [x] **Diff** computed each frame vs previous grid (`diffGrids`); stats in meta line.
- [x] **Resize:** `readViewport()` + `stdout` `resize` event reflows grid (`viewport.ts`, `run-demo.ts`).

## Demo polish (TTY + preview)

- [x] **Dream journal:** TTY `dream:N` on status band; `/journal [n]`; persist + export; preview **dream tail** in API + web UI.
- [x] **Event distortion** meta line (pin / dream / reset) in TTY + preview human-readable strip.

## Done when

A single demo session shows: **recognizable portrait**, **alive but sparse** field, **modes** differ (ambient + tab), **symbolic artifact** path (`/pin` + policy), **companion** motion, **diff** stats, **breath** on core line, **terminal resize** — mostly on **T0**.
