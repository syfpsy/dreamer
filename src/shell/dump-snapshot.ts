/**
 * Emit sparse scene JSON to stdout (for golden tests / CI).
 * Usage: npx tsx src/shell/dump-snapshot.ts [--pretty]
 */
import { writeFileSync } from "node:fs";
import { detectCapability } from "./capability.js";
import { advanceScheduler } from "./animation-scheduler.js";
import {
  buildDemoScene,
  loadDemoContext,
  DEFAULT_VIEWPORT,
} from "./demo-scene.js";
import { exportSceneSnapshotSparse } from "./scene-snapshot-export.js";

const pretty = process.argv.includes("--pretty");
const ctx = loadDemoContext(import.meta.url);
const cap = detectCapability();
const sched = advanceScheduler(0, "standby", ctx.portraitPack.animation_personality);
const scene = buildDemoScene(ctx, "standby", 0, cap.tier, DEFAULT_VIEWPORT, sched);
const snap = exportSceneSnapshotSparse(scene, "0.1.0", cap.tier);
const json = JSON.stringify(snap, null, pretty ? 2 : undefined);
const outArg = process.argv.find((a) => a.startsWith("--out="));
if (outArg) {
  const path = outArg.slice("--out=".length);
  writeFileSync(path, json + "\n", "utf8");
} else {
  process.stdout.write(json + "\n");
}
