# Interface: CapabilityDetector

**Layer:** Shell (bootstrap + optional hot refresh)  
**Purpose:** Probe environment → **CapabilityProfile** + tier (`T0_pure_text` | `T1_rich_unicode` | `T2_hybrid_graphics`).

## Methods

- `probe(): CapabilityProfile`
- `subscribe?(cb: (p: CapabilityProfile) => void): void` — e.g. terminal resize / web fullscreen

## Invariants

- Safe default: **T0** when unknown.
- Does not call Mind/Memory.
- Output matches `contracts/schemas/capability-profile.schema.json`.
