import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { advanceScheduler } from "./animation-scheduler.js";
import { detectCapability } from "./capability.js";
import {
  buildDemoScene,
  loadDemoContext,
  DEFAULT_VIEWPORT,
  PORTRAIT_COL,
  PORTRAIT_ROW,
  PORTRAIT_W,
} from "./demo-scene.js";
import { diffGrids } from "./render-diff.js";
import { SceneModel } from "./scene-model.js";
import { exportSceneSnapshotSparse } from "./scene-snapshot-export.js";

test("demo context loads", () => {
  const ctx = loadDemoContext(import.meta.url);
  assert.ok(ctx.bundle.tiers.T0_pure_text);
  assert.ok(ctx.portraitPack.slots.chassis);
});

test("buildDemoScene produces grid and sparse snapshot", () => {
  const ctx = loadDemoContext(import.meta.url);
  const cap = detectCapability();
  const sched = advanceScheduler(
    42,
    "standby",
    ctx.portraitPack.animation_personality,
  );
  const scene = buildDemoScene(
    ctx,
    "standby",
    42,
    cap.tier,
    DEFAULT_VIEWPORT,
    sched,
  );
  assert.equal(scene.rows, DEFAULT_VIEWPORT.rows);
  assert.equal(scene.cols, DEFAULT_VIEWPORT.cols);
  const snap = exportSceneSnapshotSparse(scene, "0.1.0", cap.tier);
  assert.ok(snap.cells.length > 10);
});

test("relicFirstPin extras draws symbolic glint above portrait", () => {
  const ctx = loadDemoContext(import.meta.url);
  const cap = detectCapability();
  const sched = advanceScheduler(
    0,
    "standby",
    ctx.portraitPack.animation_personality,
  );
  const base = buildDemoScene(
    ctx,
    "standby",
    0,
    cap.tier,
    DEFAULT_VIEWPORT,
    sched,
  );
  const withRelic = buildDemoScene(
    ctx,
    "standby",
    0,
    cap.tier,
    DEFAULT_VIEWPORT,
    sched,
    { relicFirstPin: true },
  );
  const gr = PORTRAIT_ROW - 1;
  const gc = Math.min(
    PORTRAIT_COL + PORTRAIT_W - 4,
    DEFAULT_VIEWPORT.cols - 1,
  );
  assert.equal(base.getCell(gr, gc).ch, " ");
  assert.ok(/[◆·]/.test(withRelic.getCell(gr, gc).ch));
});

test("render diff detects change", () => {
  const a = new SceneModel(3, 3);
  a.fillSpace();
  a.setCell(1, 1, { ch: "#", family: "structural" });
  const b = new SceneModel(3, 3);
  b.fillSpace();
  b.setCell(1, 1, { ch: "*", family: "structural" });
  const { changes } = diffGrids(a.snapshotCells(), b.snapshotCells());
  assert.equal(changes.length, 1);
});

/** Non-TTY: `run-demo` prints one frame and exits 0 (same path as CI / pipes). */
test("run-demo CLI one-frame (non-TTY) exits 0", () => {
  const repoRoot = path.resolve(fileURLToPath(new URL("../../", import.meta.url)));
  const tsxCli = path.join(repoRoot, "node_modules/tsx/dist/cli.mjs");
  const r = spawnSync(process.execPath, [tsxCli, "src/shell/run-demo.ts"], {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 2 * 1024 * 1024,
    env: { ...process.env, DREAMER_TIER: "T0_pure_text" },
  });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  // Non-TTY path prints the cell grid only (no Text UI banner — that is TTY-only).
  assert.ok((r.stdout?.length ?? 0) > 200, "expected non-empty grid output");
  assert.ok(!r.stderr?.trim(), "expected no stderr");
});
