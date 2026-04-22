import type { SceneModel } from "./scene-model.js";
import type { CapabilityProfile } from "./capability.js";
import type { GlyphRegistryBundle } from "./glyph-registry.js";
import type { SceneCell } from "./types.js";

/**
 * Facade matching `shell-frame-bundle.interface.md` (minimal runtime shape).
 */
export interface ShellFrameBundle {
  sceneGrid: SceneCell[][];
  themeId: string;
  capability: CapabilityProfile;
  glyphBundle: GlyphRegistryBundle;
  frameId: bigint;
  /** Optional: last frame diff cell count for metrics */
  lastDiffCellCount?: number;
}

export function makeFrameId(tick: number): bigint {
  return BigInt(tick);
}
