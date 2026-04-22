# Interface: Persistence

**Layer:** Memory / Profile  
**Purpose:** Pluggable load/save for profile, memory stores, evolution flags—**no** schema knowledge of Mind.

## Methods

- `loadProfile(): Profile`
- `saveProfile(profile: Profile): void`
- `loadMemoryStore(name: string): unknown`
- `saveMemoryStore(name: string, data: unknown): void`

## Invariants

- Atomic writes where possible; corruption recovery strategy documented per implementation.
