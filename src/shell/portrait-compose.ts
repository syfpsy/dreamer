import fs from "node:fs";
import YAML from "yaml";
import type { CompanionMode } from "./types.js";

interface VariantFrames {
  /** Each entry is one row; row may be `[string]` from YAML. */
  frames: (string | string[])[];
}

interface SlotYaml {
  default_variant: string;
  variants: Record<string, VariantFrames>;
}

export interface PortraitPackYaml {
  slots: Record<string, SlotYaml>;
  procedural?: { mutation_policy?: "strict" | "normal" | "dream_loose" };
  animation_personality?: {
    breath_rate_hz?: number;
    eye_flicker_per_minute_max?: number;
    glitch_budget_per_hour?: number;
  };
}

export function loadPortraitPack(path: string): PortraitPackYaml {
  const raw = fs.readFileSync(path, "utf8");
  return YAML.parse(raw) as PortraitPackYaml;
}

function frameRows(variant: VariantFrames | undefined): string[] {
  if (!variant?.frames) return [];
  return variant.frames.map((row) => {
    if (Array.isArray(row)) return row.join("");
    return String(row);
  });
}

function padWidth(lines: string[], width: number): string[] {
  return lines.map((l) => l.padEnd(width));
}

function maxWidth(lines: string[]): number {
  return lines.reduce((m, l) => Math.max(m, l.length), 0);
}

export interface ComposePortraitOpts {
  /** When false, softens first `◇` (breath phase); when true, full glyph. */
  breathShimmer?: boolean;
  /** Pinned long-term memory present — prefer `listen` eyes in standby/thinking (memory → portrait). */
  memoryAttunement?: boolean;
}

function applyBreathShimmer(lines: string[], shimmer: boolean): string[] {
  if (shimmer) return lines;
  return lines.map((line) =>
    line.includes("◇") ? line.replace("◇", "·") : line,
  );
}

/** Which eyes variant is active (for meta / debug). */
export function portraitEyesVariantKey(
  pack: PortraitPackYaml,
  mode: CompanionMode,
  tick: number,
  opts?: { memoryAttunement?: boolean },
): string | null {
  const eyes = pack.slots.eyes;
  if (!eyes?.variants) return null;
  const vars = eyes.variants;
  if (opts?.memoryAttunement && vars.listen) {
    if (mode === "standby" || mode === "thinking") return "listen";
  }
  if (mode === "listening" && vars.listen) return "listen";
  if (mode === "thinking" && vars.listen) return "listen";
  if (mode === "dreaming" && vars.listen && (tick >> 3) % 4 < 2) return "listen";
  return eyes.default_variant;
}

function resolveEyesRows(
  pack: PortraitPackYaml,
  mode: CompanionMode,
  tick: number,
  eyeOpts?: { memoryAttunement?: boolean },
): string[] {
  const eyes = pack.slots.eyes;
  if (!eyes?.variants) return [];
  const key =
    portraitEyesVariantKey(pack, mode, tick, eyeOpts) ?? eyes.default_variant;
  const table = eyes.variants as Record<string, VariantFrames | undefined>;
  const variant =
    table[key] ?? table[eyes.default_variant] ?? ({} as VariantFrames);
  return frameRows(variant);
}

/**
 * Stack chassis → head → eyes (if pack defines) → core.
 * Respects `mutation_policy` for how far micro-motion may go (Slice-1: breath + eyes variant by mode).
 */
export function composePortraitBlock(
  pack: PortraitPackYaml,
  mode: CompanionMode,
  tick: number,
  opts?: ComposePortraitOpts,
): string[] {
  void pack.procedural?.mutation_policy;
  const slots = pack.slots;
  const chassis = frameRows(slots.chassis?.variants?.[slots.chassis.default_variant]);
  const head = frameRows(slots.head?.variants?.[slots.head.default_variant]);
  const eyes = resolveEyesRows(pack, mode, tick, {
    memoryAttunement: opts?.memoryAttunement,
  });
  const core = frameRows(slots.core?.variants?.[slots.core.default_variant]);

  const w = Math.max(
    maxWidth(chassis),
    maxWidth(head),
    maxWidth(eyes),
    maxWidth(core),
  );

  let block = [
    ...padWidth(chassis, w),
    ...padWidth(head, w),
    ...padWidth(eyes, w),
    ...padWidth(core, w),
  ];
  if (opts?.breathShimmer !== undefined) {
    block = applyBreathShimmer(block, opts.breathShimmer);
  }
  return block;
}
