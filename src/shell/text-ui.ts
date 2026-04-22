/**
 * L4 text surfaces — plain strings merged onto full-width terminal rows after art composite.
 * Does not own ANSI for the art grid; status/footer here are mostly dim metadata.
 */
export interface TextUiOverlay {
  headerLine?: string;
  metaLine?: string;
  /** Mind / transmission line (above “recent”) */
  statusLine?: string;
  recentLine?: string;
  keysLine?: string;
  promptLine?: string;
}

export function applyTextUi(
  lines: string[],
  cols: number,
  overlay: TextUiOverlay,
): void {
  if (overlay.headerLine !== undefined) {
    lines[0] = pad(overlay.headerLine, cols);
  }
  if (overlay.metaLine !== undefined && lines.length > 1) {
    lines[1] = pad(overlay.metaLine, cols);
  }
  const n = lines.length;
  if (overlay.statusLine !== undefined && n > 5) {
    lines[n - 5] = pad(overlay.statusLine, cols);
  }
  if (overlay.recentLine !== undefined && n > 4) {
    lines[n - 4] = pad(overlay.recentLine, cols);
  }
  if (overlay.keysLine !== undefined && n > 3) {
    lines[n - 3] = pad(overlay.keysLine, cols);
  }
  if (overlay.promptLine !== undefined && n > 2) {
    lines[n - 2] = pad(overlay.promptLine, cols);
  }
}

function pad(s: string, cols: number): string {
  const plain = s.replace(/\x1b\[[0-9;]*m/g, "");
  if (plain.length >= cols) return s.slice(0, cols);
  return s + " ".repeat(cols - plain.length);
}
