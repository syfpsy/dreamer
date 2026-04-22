import type { SceneModel } from "./scene-model.js";
import type { CapabilityTier } from "./types.js";

export interface SceneSnapshotJson {
  version: string;
  rows: number;
  cols: number;
  tier?: CapabilityTier;
  cells: Array<{
    r: number;
    c: number;
    ch: string;
    family: string;
    weight?: number;
  }>;
}

/** Sparse snapshot: only non-neutral / non-space cells (keeps files small). */
export function exportSceneSnapshotSparse(
  scene: SceneModel,
  version: string,
  tier?: CapabilityTier,
): SceneSnapshotJson {
  const cells: SceneSnapshotJson["cells"] = [];
  for (let r = 0; r < scene.rows; r++) {
    for (let c = 0; c < scene.cols; c++) {
      const cell = scene.getCell(r, c);
      if (cell.ch === " " && cell.family === "neutral") continue;
      cells.push({
        r,
        c,
        ch: cell.ch,
        family: cell.family,
        ...(cell.weight !== undefined ? { weight: cell.weight } : {}),
      });
    }
  }
  return { version, rows: scene.rows, cols: scene.cols, tier, cells };
}
