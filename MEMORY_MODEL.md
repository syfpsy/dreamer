# Memory model

## Separation of concerns

| Store | Contents | Volatility |
|-------|-----------|------------|
| **Raw session tape** | Ordered events: user/assistant/tool/mode/system | Append-only; prune by policy |
| **Active / working memory** | Short horizon context, scratchpad | Session-scoped; may reset on mode |
| **Long-term personal** | Facts, preferences, boundaries user confirmed or policy-approved | Durable; user can edit/forget |
| **Project / task memory** | Goals, specs, checklists, repo facts | Durable; scoped by project ID |
| **Relationship / narrative** | Shared story, tone, milestones | Durable; high care on edit |
| **World / system memory** | Environment facts, tool outcomes, integrations | Durable; may expire |
| **Cosmetic / state memory** | Theme, unlocks, evolution flags, portrait loadout | Durable; user-visible |

**Rule:** curated memory is never a dump of raw tape; promotion follows **extraction policy** (Mind proposes, Memory commits or rejects).

## Lifecycle

1. **Capture** — events enter session tape.
2. **Propose** — Mind emits structured `MemoryOperation` candidates (with confidence, category, sensitivity).
3. **Commit** — MemoryManager applies merges, dedupe, caps, consent rules.
4. **Surface** — eligible items appear in shell surfaces (recent, pins, artifacts).
5. **Symbolize** — selected records become **artifacts** (visual + narrative binding).
6. **Forget** — user or policy prunes; tombstones optional for audit.

## What becomes long-term vs ephemeral

| Typically ephemeral | Typically long-term (with policy) |
|---------------------|-----------------------------------|
| Draft reasoning, tool noise | Explicit preferences, stable facts |
| High-churn debug | Milestones, unlocks |
| Unconfirmed inference | User-corrected statements |
| Session scratchpad | Project facts user pinned |

**User control:** inspect, correct, prune, export—see `import-export` interface.

## Artifacts (symbolic memory)

Artifacts are **first-class records** with:

- `artifact_id`, `type`, `created_at`, `source_memory_ids`
- **Visual binding** — slot targets, glyph token, orbit path, rarity
- **Narrative label** — short human-readable title
- **Audit** — optional hash chain or version for export

Types are declared in **module packs** and validated by schema (`contracts/schemas/artifact.schema.json`).

## Edits and correction

- **Correction** supersedes prior fact; old value may be retained as tombstone for trust.
- **Conflict** — surface in shell for merge; Mind does not silently overwrite narrative memory.

## Import / export

- **Bundle** includes: profile subset, memory stores subset, artifact manifest, theme/pack versions, export schema version.
- **Portable** — same JSON shapes as internal contracts where possible.

## Evolution flags

Separate small store for **visible evolution**: portrait mutations applied, cooldown timestamps, last milestone IDs—kept in cosmetic/state memory or dedicated `evolution` section (implementation choice) but **conceptually** under Memory.

---

## Memory-to-visual promotion (symbolic layer)

**Symbolic visibility is not automatic storage.** Curated memory lives in structured stores; **only records that pass promotion rules** become visible artifacts, scars, sigils, orbiting objects, stitched seams, halo marks, or gallery snapshots. **MemoryToSymbolMapper** (see `contracts/interfaces/memory-to-symbol-mapper.interface.md`) separates:

| Concern | Owner |
|---------|--------|
| What is true in memory | **MemoryManager** |
| What may be shown as symbol | **Promotion policy** + user consent |
| How it looks | **Artifact** + portrait/module packs + **GlyphLanguageRegistry** |

### Eligibility (typical — tune in policy)

Candidates often include:

- **Long-lived preferences** — durable, user-confirmed or high-confidence stable facts.
- **Shared milestones** — explicit narrative or relationship memory events.
- **Repeated project themes** — project/task memory with recurrence or pin.
- **Repaired misunderstandings** — relationship/narrative corrections (high care).
- **Persistent goals** — long-horizon task/project anchors.
- **Major identity events** — vows, renames, covenant rituals (as defined by product).

### Anti-patterns

- Auto-symbolizing every message.
- Covert symbolism user cannot inspect or remove.
- Visual noise that contradicts **calm / 70-20-10** doctrine.

### Revocation

User **forget**, **correct**, or **revoke symbol** flows update artifacts and may leave tombstones per audit policy—see `import-export` and ArtifactManager invariants in architecture docs.

### Policy file (example)

Concrete rule shapes (pins, milestones, cooldowns) can live in a YAML file such as [`config/promotion-policy.example.yaml`](./config/promotion-policy.example.yaml); the mapper implementation validates and applies **user consent** and caps.
