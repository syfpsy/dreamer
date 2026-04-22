import type { SceneModel } from "./scene-model.js";

/** Plain characters only (no ANSI) — for browser `<pre>` and JSON APIs. */
export function gridToPlainLines(scene: SceneModel): string[] {
  const out: string[] = [];
  for (let r = 0; r < scene.rows; r++) {
    let line = "";
    for (let c = 0; c < scene.cols; c++) {
      line += scene.getCell(r, c).ch;
    }
    out.push(line);
  }
  return out;
}
