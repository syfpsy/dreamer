import fs from "node:fs";
import YAML from "yaml";
import type { CapabilityTier, GlyphFamily } from "./types.js";

export interface FamilyTable {
  primary: string[];
  alternates?: string[];
  fallback: string;
}

export type TierTables = Partial<Record<GlyphFamily, FamilyTable>>;

export interface GlyphRegistryBundle {
  id: string;
  tiers: Record<string, TierTables>;
}

export function loadGlyphRegistry(path: string): GlyphRegistryBundle {
  const raw = fs.readFileSync(path, "utf8");
  return YAML.parse(raw) as GlyphRegistryBundle;
}

/** Pick alternate for micro-variation using rng in [0,1). */
export function pickGlyph(
  bundle: GlyphRegistryBundle,
  tier: CapabilityTier,
  family: GlyphFamily,
  rng: () => number,
): string {
  const tables = bundle.tiers[tier];
  if (!tables) return " ";
  const t = tables[family];
  if (!t) return " ";
  const pool = [...(t.primary ?? [])];
  if (t.alternates?.length) pool.push(...t.alternates);
  if (pool.length === 0) return t.fallback ?? " ";
  const i = Math.floor(rng() * pool.length);
  return pool[i] ?? t.fallback;
}
