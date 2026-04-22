/**
 * Compare sparse scene snapshot to committed golden (CI).
 * Usage: COMPANION_SEED=dreamer-golden-ci npx tsx src/shell/check-golden-snapshot.ts
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { SceneSnapshotJson } from "./scene-snapshot-export.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const goldenPath = path.join(root, "examples", "golden-scene-standby.json");
const tsxCli = path.join(root, "node_modules", "tsx", "dist", "cli.mjs");
const dumpScript = path.join(root, "src", "shell", "dump-snapshot.ts");

function normalize(snap: SceneSnapshotJson): unknown {
  const cells = [...snap.cells].sort((a, b) =>
    a.r === b.r ? a.c - b.c : a.r - b.r,
  );
  return {
    version: snap.version,
    rows: snap.rows,
    cols: snap.cols,
    tier: snap.tier,
    cells,
  };
}

function main(): void {
  if (!fs.existsSync(goldenPath)) {
    console.error(`missing golden file: ${goldenPath}`);
    process.exit(1);
  }
  const goldenRaw = fs.readFileSync(goldenPath, "utf8");
  const golden = JSON.parse(goldenRaw) as SceneSnapshotJson;

  const r = spawnSync(
    process.execPath,
    [tsxCli, dumpScript],
    {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        COMPANION_SEED: "dreamer-golden-ci",
        DREAMER_TIER: "T0_pure_text",
      },
      maxBuffer: 8 * 1024 * 1024,
    },
  );
  if (r.status !== 0) {
    console.error(r.stderr || r.stdout);
    process.exit(r.status ?? 1);
  }
  const live = JSON.parse(r.stdout.trim()) as SceneSnapshotJson;

  const a = JSON.stringify(normalize(golden));
  const b = JSON.stringify(normalize(live));
  if (a !== b) {
    console.error("golden snapshot mismatch — run with COMPANION_SEED=dreamer-golden-ci npm run snapshot:emit");
    process.exit(1);
  }
  console.log("golden snapshot ok");
}

main();
