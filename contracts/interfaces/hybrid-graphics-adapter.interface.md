# Interface: HybridGraphicsAdapter

**Layer:** Shell (optional, **T2**)  
**Purpose:** Optional **cinematic** or image-like overlays, transitions, or GPU-backed effects **alongside** the cell-grid scene—protocol-specific (canvas, WebGL, sixel, etc.).

## Methods

- `attach(surface: unknown): void` — environment-specific
- `syncWithScene(scene: SceneModel, intent: HybridIntent): void`
- `beginTransition(kind: string, spec: object): void`
- `dispose(): void`

## Invariants

- **Not** required for core identity; T0/T1 must remain complete experiences.
- SceneModel + specs stay canonical; adapter is **presentation** only.
- Must not block text/UI readability when user is typing.
