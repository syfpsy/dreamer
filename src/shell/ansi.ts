/** Minimal ANSI — dim structural / soft signal for T0 readability. */
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";
const FG_SIGNAL = "\x1b[38;5;109m";

import type { GlyphFamily } from "./types.js";

export function styleForFamily(family: GlyphFamily, useColor: boolean): string {
  if (!useColor) return "";
  if (family === "structural") return DIM;
  if (family === "soft_signal") return FG_SIGNAL;
  if (family === "symbolic") return "\x1b[38;5;179m";
  return "";
}

export function reset(): string {
  return RESET;
}
