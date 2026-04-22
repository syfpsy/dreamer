import type { SceneCell } from "./types.js";

export class SceneModel {
  readonly rows: number;
  readonly cols: number;
  private grid: SceneCell[][];

  constructor(rows: number, cols: number) {
    this.rows = rows;
    this.cols = cols;
    this.grid = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => ({ ch: " ", family: "neutral" as const })),
    );
  }

  fillSpace(): void {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        this.grid[r][c] = { ch: " ", family: "neutral" };
      }
    }
  }

  setCell(r: number, c: number, cell: SceneCell): void {
    if (r < 0 || c < 0 || r >= this.rows || c >= this.cols) return;
    this.grid[r][c] = cell;
  }

  getCell(r: number, c: number): SceneCell {
    return this.grid[r][c] ?? { ch: " ", family: "neutral" };
  }

  blitLines(
    startRow: number,
    startCol: number,
    lines: string[],
    family: SceneCell["family"],
    weight = 0.7,
  ): void {
    for (let y = 0; y < lines.length; y++) {
      const line = lines[y] ?? "";
      for (let x = 0; x < line.length; x++) {
        const ch = line[x] ?? " ";
        if (ch === " ") continue;
        this.setCell(startRow + y, startCol + x, { ch, family, weight });
      }
    }
  }

  snapshotCells(): SceneCell[][] {
    return this.grid.map((row) => row.map((c) => ({ ...c })));
  }
}
