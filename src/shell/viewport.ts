/** Terminal viewport; prefers `stdout` geometry when TTY. */
export interface Viewport {
  cols: number;
  rows: number;
}

const MIN_COLS = 60;
const MIN_ROWS = 16;

export function readViewport(): Viewport {
  const c = process.stdout.columns;
  const r = process.stdout.rows;
  if (c && r && Number.isFinite(c) && Number.isFinite(r)) {
    return {
      cols: Math.max(MIN_COLS, c),
      rows: Math.max(MIN_ROWS, r),
    };
  }
  return { cols: 80, rows: 24 };
}
