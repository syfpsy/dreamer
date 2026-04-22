# Interface: TextUILayer

**Layer:** Shell  
**Purpose:** **L4** content: command prompt, transmission log, status, memory surfaces—**always readable**, drawn **after** art composite (or merged with explicit z-order rules).

## Methods (conceptual)

- `layout(cols: number, rows: number, regions: LayoutRegions): TextUILayout`
- `setPrompt(s: string): void`
- `appendTransmission(line: TransmissionLine): void` — may carry optional `distortion_hint` for renderer styling only

## Invariants

- Input/prompt region has **minimum motion** from ambient engines (may be clipped from drift).
- Long lines truncate or wrap per policy; never corrupt user typing.
- Mind/Memory **strings** arrive as data; this layer does not call models.
