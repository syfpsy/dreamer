# Interface: MemoryManager

**Layer:** Memory  
**Purpose:** Curated stores, policies, merge/dedupe, forget/prune, proposals from Mind.

## Methods

- `apply(operation: MemoryOperation, policyCtx: PolicyContext): ApplyResult`
- `query(q: MemoryQuery): MemoryRecord[]`
- `get(id: string): MemoryRecord | null`

## Invariants

- Raw tape is not the same store as curated rows (separate tables/files).
- Deletes may tombstone per policy.
