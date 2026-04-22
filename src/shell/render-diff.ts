import type { SceneCell } from "./types.js";

export interface DirtyRect {
  r0: number;
  c0: number;
  r1: number;
  c1: number;
}

export interface CellChange {
  r: number;
  c: number;
  before: SceneCell;
  after: SceneCell;
}

export function diffGrids(
  prev: SceneCell[][],
  next: SceneCell[][],
): { changes: CellChange[]; dirty: DirtyRect | null } {
  const changes: CellChange[] = [];
  const rows = Math.min(prev.length, next.length);
  for (let r = 0; r < rows; r++) {
    const cols = Math.min(prev[r]?.length ?? 0, next[r]?.length ?? 0);
    for (let c = 0; c < cols; c++) {
      const a = prev[r]![c]!;
      const b = next[r]![c]!;
      if (a.ch !== b.ch || a.family !== b.family) {
        changes.push({ r, c, before: { ...a }, after: { ...b } });
      }
    }
  }
  if (changes.length === 0) return { changes, dirty: null };
  let r0 = Infinity,
    c0 = Infinity,
    r1 = -Infinity,
    c1 = -Infinity;
  for (const ch of changes) {
    r0 = Math.min(r0, ch.r);
    c0 = Math.min(c0, ch.c);
    r1 = Math.max(r1, ch.r);
    c1 = Math.max(c1, ch.c);
  }
  return { changes, dirty: { r0, c0, r1, c1 } };
}
