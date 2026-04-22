/**
 * Shell runtime exports — scene, registry, capability, demo scene builder.
 */
export { detectCapability, type CapabilityProfile } from "./capability.js";
export { advanceScheduler, type SchedulerFrame } from "./animation-scheduler.js";
export {
  buildDemoScene,
  loadDemoContext,
  DEFAULT_VIEWPORT,
  PORTRAIT_ROW,
  PORTRAIT_COL,
  PORTRAIT_W,
  type BuildDemoSceneExtras,
} from "./demo-scene.js";
export { readViewport, type Viewport } from "./viewport.js";
export { loadGlyphRegistry, pickGlyph, type GlyphRegistryBundle } from "./glyph-registry.js";
export { SceneModel } from "./scene-model.js";
export { diffGrids } from "./render-diff.js";
export { gridToPlainLines } from "./grid-plain.js";
export { exportSceneSnapshotSparse } from "./scene-snapshot-export.js";
export { findRepoRoot } from "./repo-root.js";
export { tryLoadDotenv } from "./load-dotenv.js";
export { DemoSession } from "./demo-session.js";
export {
  composePortraitBlock,
  loadPortraitPack,
  portraitEyesVariantKey,
} from "./portrait-compose.js";
export { EVENT_DISTORTION, type DistortionEventKey } from "./event-distortion.js";
export {
  loadDistortionOverlay,
  resolveTransmissionLine,
} from "./distortion-registry.js";
export { resolveArtifactSceneExtras } from "./artifact-scene-extras.js";
export { capabilityProfileForTier } from "./capability.js";
