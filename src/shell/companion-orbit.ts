import type { SceneModel } from "./scene-model.js";
import type { SceneCell } from "./types.js";

export interface OrbitParams {
  tick: number;
  seed: number;
  centerR: number;
  centerC: number;
  radiusR: number;
  radiusC: number;
  glyph: string;
}

/** Slow ellipse in cell space; returns cell for one companion satellite. */
export function orbitCell(p: OrbitParams): { r: number; c: number } {
  const phase = p.tick * 0.06 + (p.seed & 0xffff) * 1e-4;
  const r = Math.round(p.centerR + Math.sin(phase) * p.radiusR);
  const c = Math.round(p.centerC + Math.cos(phase) * p.radiusC);
  return { r, c };
}

export function blitCompanion(scene: SceneModel, p: OrbitParams): void {
  const { r, c } = orbitCell(p);
  const cur = scene.getCell(r, c);
  const isBackground =
    cur.ch === " " || cur.family === "soft_signal" || cur.family === "neutral";
  if (isBackground) {
    scene.setCell(r, c, {
      ch: p.glyph,
      family: "symbolic",
      weight: 0.85,
    });
  }
}
