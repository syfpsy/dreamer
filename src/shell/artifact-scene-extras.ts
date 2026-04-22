/**
 * Maps Memory symbolic artifacts → Shell scene hints (MEMORY_MODEL → PORTRAIT_SPEC).
 * Extend the registry as new artifact types ship.
 */
import type { CuratedStore } from "../memory/curated-store.js";
import type { BuildDemoSceneExtras } from "./demo-scene.js";

/** Resolved from store; merge into buildDemoScene extras. */
export function resolveArtifactSceneExtras(
  store: CuratedStore,
): Pick<
  BuildDemoSceneExtras,
  "relicFirstPin" | "memoryAttunement" | "portraitScar" | "portraitHalo"
> {
  const arts = store.listArtifacts();
  const totalPieces = arts.reduce((s, a) => s + a.count, 0);
  return {
    relicFirstPin: store.artifactCount("relic.first_pin") > 0,
    memoryAttunement: store.countPinned("long_term_personal") >= 1,
    portraitScar: store.artifactCount("scar.soft_strain") > 0,
    /** Second symbolic beat or explicit halo artifact — visible crown hints. */
    portraitHalo:
      store.artifactCount("halo.milestone") > 0 || totalPieces >= 2,
  };
}
