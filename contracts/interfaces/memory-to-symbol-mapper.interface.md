# Interface: MemoryToSymbolMapper

**Layer:** Memory → Shell (policy boundary)  
**Purpose:** Decide when curated memory **promotes** to **visible** symbolism (artifacts, scars, halos, companion links)—separate from raw storage.

## Methods

- `evaluate(record: MemoryRecord, ctx: PromotionContext): PromotionPlan | null`
- `revoke(symbolId: string, reason: string): void` — user/policy

## Inputs

- Memory category, confidence, user pins, milestone flags, relationship weight.
- Current portrait loadout and artifact capacity (caps).

## Invariants

- Does **not** delete or alter raw curated text without MemoryManager rules.
- Output is **declarative** (bind artifact type, slot, glyph)—Shell/packs render.
- Mind may **propose**; mapper + policy **commit** visibility.
