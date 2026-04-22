import type { CompanionMode } from "./types.js";
import { pickGlyph, type GlyphRegistryBundle } from "./glyph-registry.js";
import type { CapabilityTier } from "./types.js";
import { mulberry32 } from "./rng.js";

export interface AmbientFieldParams {
  mode: CompanionMode;
  density: number;
  tick: number;
  seed: number;
  region: { r0: number; c0: number; r1: number; c1: number };
}

/**
 * Sparse drift: a few soft_signal glyphs appear in empty cells of the region.
 */
export function sampleAmbientDots(
  bundle: GlyphRegistryBundle,
  tier: CapabilityTier,
  p: AmbientFieldParams,
): { r: number; c: number; ch: string }[] {
  const rng = mulberry32(p.seed ^ (p.tick * 0x9e3779b9));
  const modeFactor =
    p.mode === "listening" ? 1.15 : p.mode === "thinking" ? 1.35 : p.mode === "dreaming" ? 1.25 : 1;
  const effective = Math.min(1, p.density * modeFactor);
  const area =
    Math.max(0, p.region.r1 - p.region.r0 + 1) * Math.max(0, p.region.c1 - p.region.c0 + 1);
  const count = Math.floor(area * effective * 0.02);
  const out: { r: number; c: number; ch: string }[] = [];
  for (let i = 0; i < count; i++) {
    const r =
      p.region.r0 + Math.floor(rng() * (p.region.r1 - p.region.r0 + 1));
    const c =
      p.region.c0 + Math.floor(rng() * (p.region.c1 - p.region.c0 + 1));
    const ch = pickGlyph(bundle, tier, "soft_signal", rng);
    out.push({ r, c, ch });
  }
  return out;
}
