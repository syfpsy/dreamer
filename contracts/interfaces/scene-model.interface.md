# Interface: SceneModel

**Layer:** Shell  
**Purpose:** **Authoritative** logical frame for art layers: rows×cols cells with optional fg/bg, **glyph family** tag, weight, and layer id—**before** final text/UI merge.

## Methods

- `allocate(rows: number, cols: number): void`
- `writeCell(r: number, c: number, cell: SceneCell): void`
- `fillRegion(rect: Rect, cell: SceneCell | Brush): void`
- `tagLayer(region: Rect, layerId: string): void`
- `snapshot(): SceneSnapshot` — serializable; see `contracts/schemas/scene-snapshot.schema.json`

## Invariants

- **SceneModel** does not contain LLM text; transmission content is handled by Text/UI pass or separate buffer.
- Cells are **monospace**; one codepoint per cell typical (implementation may compose combining with care at T1+).
- Layer tags align with `PROCEDURAL_ANIMATION.md` (silhouette, ambient, state, event).
