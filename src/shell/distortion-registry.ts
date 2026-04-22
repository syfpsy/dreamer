/**
 * Loads procedural transmission one-liners over built-in defaults (future-proof packs).
 * See packs/core/procedural/distortion-presets/baseline.yaml → `transmission_one_liners`.
 */
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { EVENT_DISTORTION, type DistortionEventKey } from "./event-distortion.js";

export interface DistortionPackOverlay {
  transmission_one_liners?: Partial<Record<DistortionEventKey, string>>;
}

const CACHE = new Map<string, DistortionPackOverlay>();

export function loadDistortionOverlay(repoRoot: string): DistortionPackOverlay {
  const cached = CACHE.get(repoRoot);
  if (cached) return cached;
  const p = path.join(
    repoRoot,
    "packs/core/procedural/distortion-presets/baseline.yaml",
  );
  let overlay: DistortionPackOverlay = {};
  try {
    if (fs.existsSync(p)) {
      overlay = YAML.parse(fs.readFileSync(p, "utf8")) as DistortionPackOverlay;
    }
  } catch {
    overlay = {};
  }
  CACHE.set(repoRoot, overlay);
  return overlay;
}

export function resolveTransmissionLine(
  repoRoot: string,
  key: DistortionEventKey,
): string {
  const o = loadDistortionOverlay(repoRoot).transmission_one_liners?.[key];
  if (typeof o === "string" && o.trim()) return o.trim();
  return EVENT_DISTORTION[key];
}
