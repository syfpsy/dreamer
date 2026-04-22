# Interface: RenderDiffEngine

**Layer:** Shell  
**Purpose:** Compute **minimal redraw** from frame *n-1* to *n* for performance and calm—prefer **dirty regions** or cell lists.

## Methods

- `diff(prev: SceneSnapshot, next: SceneSnapshot): RenderDiff`
- `mergeTextUiDiff(art: RenderDiff, textChanges: TextUiDiff): RenderDiff`

## Invariants

- Pure function of snapshots (deterministic).
- ShellRenderer may still full-redraw on capability loss or resize; diff is an optimization path, not sole correctness.
