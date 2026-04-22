/**
 * Slice-1 demo: Shell + Mind stubs (commands) + Memory store + promotion policy.
 * Run: npm run demo
 * Keys: tab (mode, when line empty) · d (dream) · Enter (run line) · backspace · q quit
 */
import { advanceScheduler } from "./animation-scheduler.js";
import { resolveArtifactSceneExtras } from "./artifact-scene-extras.js";
import { buildDemoScene, DEFAULT_VIEWPORT } from "./demo-scene.js";
import { tryLoadDotenv } from "./load-dotenv.js";
import { findRepoRoot } from "./repo-root.js";
import { readViewport } from "./viewport.js";
import { styleForFamily, reset } from "./ansi.js";
import { diffGrids } from "./render-diff.js";
import { applyTextUi } from "./text-ui.js";
import { makeFrameId, type ShellFrameBundle } from "./shell-frame.js";
import type { SceneModel } from "./scene-model.js";
import { DemoSession } from "./demo-session.js";

tryLoadDotenv(findRepoRoot(import.meta.url));

const session = DemoSession.create(import.meta.url);

const useColor =
  process.stdout.isTTY &&
  (process.env.NO_COLOR === undefined || process.env.NO_COLOR === "");

function gridToLines(scene: SceneModel): string[] {
  const out: string[] = [];
  for (let r = 0; r < scene.rows; r++) {
    let line = "";
    for (let c = 0; c < scene.cols; c++) {
      const cell = scene.getCell(r, c);
      const st = styleForFamily(cell.family, useColor);
      line += st + cell.ch + (useColor ? reset() : "");
    }
    out.push(line);
  }
  return out;
}

let prevGrid: ReturnType<SceneModel["snapshotCells"]> | null = null;
let inputBuffer = "";
let viewport = DEFAULT_VIEWPORT;

function dim(s: string): string {
  return useColor ? `\x1b[2m${s}${reset()}` : s;
}

function render(): string {
  const sched = advanceScheduler(
    session.tick,
    session.mode,
    session.ctx.portraitPack.animation_personality,
  );
  const scene = buildDemoScene(
    session.ctx,
    session.mode,
    session.tick,
    session.capability.tier,
    viewport,
    sched,
    {
      ...resolveArtifactSceneExtras(session.store),
    },
  );
  const grid = scene.snapshotCells();
  let diffLine = dim(sched.motionMeta);
  if (session.distortionLine) {
    diffLine += dim(`  ◆ ${session.distortionLine}`);
  }
  if (prevGrid) {
    const { changes, dirty } = diffGrids(prevGrid, grid);
    diffLine =
      dim(
        `tick ${session.tick}  mode ${session.mode}  tier ${session.capability.tier}  Δcells ${changes.length}`,
      ) +
      (dirty
        ? dim(`  dirty [${dirty.r0},${dirty.c0}]-[${dirty.r1},${dirty.c1}]`)
        : "") +
      " · " +
      diffLine;
  }
  prevGrid = grid;

  const frameBundle: ShellFrameBundle = {
    sceneGrid: grid,
    themeId: "sacred_machine",
    capability: session.capability,
    glyphBundle: session.ctx.bundle,
    frameId: makeFrameId(session.tick),
  };
  void frameBundle;

  const lines = gridToLines(scene);
  const head =
    (useColor ? "\x1b[1;36m" : "") +
    " DREAMER · shell demo · " +
    session.capability.tier.replaceAll("_", " ") +
    " " +
    (useColor ? reset() : "") +
    dim(` seed ${session.ctx.seedStr.slice(0, 10)}…`);

  const memN = session.store.listRecent(99).length;
  const arts = session.store.listArtifacts();
  const relicBound = session.store.artifactCount("relic.first_pin") > 0;

  const w = viewport.cols;
  applyTextUi(lines, w, {
    headerLine: head,
    metaLine: diffLine || undefined,
    statusLine: session.lastReply
      ? "  " + dim("mind:") + " " + session.lastReply.slice(0, Math.max(20, w - 12))
      : "  " + dim("mind:") + " — type /help · plain text stores as active memory",
    recentLine:
      "  " +
      dim("memory:") +
      ` ${memN} rows · ` +
      dim("artifacts:") +
      ` ${arts.map((a) => `${a.type}×${a.count}`).join(", ") || "—"} · ` +
      dim("companion:") +
      " orbit" +
      (relicBound ? dim(" · relic↔frame") : "") +
      dim(" · tape:") +
      ` ${session.sessionTape.length}` +
      (session.getDreamJournal().length > 0
        ? dim(" · dream:") + ` ${session.getDreamJournal().length}`
        : ""),
    keysLine:
      "  " +
      dim("keys:") +
      " Enter=send · tab=mode (empty line) · d=dream · q=quit" +
      (session.persistEnabled ? dim(" · persist") : ""),
    promptLine: "> " + inputBuffer + (useColor ? dim("_") : "_"),
  });

  return "\x1b[2J\x1b[H" + lines.join("\n") + "\x1b[0m\n";
}

function submitLine(): void {
  const line = inputBuffer;
  inputBuffer = "";
  if (!line.trim()) return;
  session.submitLine(line);
}

function main(): void {
  if (!process.stdout.isTTY) {
    const sched = advanceScheduler(
      0,
      "standby",
      session.ctx.portraitPack.animation_personality,
    );
    const scene = buildDemoScene(
      session.ctx,
      "standby",
      0,
      session.capability.tier,
      DEFAULT_VIEWPORT,
      sched,
      { ...resolveArtifactSceneExtras(session.store) },
    );
    const lines = gridToLines(scene);
    process.stdout.write(lines.join("\n") + "\n");
    process.exit(0);
  }

  viewport = readViewport();

  if (session.persistEnabled) session.tryLoadPersistFromDisk();

  const stdin = process.stdin;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding("utf8");

  const redraw = () => {
    process.stdout.write(render());
  };

  if (process.stdout.isTTY) {
    process.stdout.on("resize", () => {
      viewport = readViewport();
      redraw();
    });
  }

  redraw();
  const id = setInterval(() => {
    session.advanceTick();
    redraw();
  }, 150);

  const quit = (): void => {
    clearInterval(id);
    stdin.setRawMode(false);
    if (session.persistEnabled) {
      try {
        session.saveState();
      } catch {
        /* ignore persist errors on exit */
      }
    }
    process.stdout.write("\x1b[?25h\x1b[0m\n");
    process.exit(0);
  };

  process.once("SIGINT", quit);

  stdin.on("data", (chunk: string) => {
    for (const key of chunk) {
      const k = key.charCodeAt(0);
      if (k === 3 || key === "q") {
        quit();
      }
      if (key === "\t" && inputBuffer.length === 0) {
        session.cycleModeTab();
        redraw();
        continue;
      }
      if (key === "d" && inputBuffer.length === 0) {
        session.toggleDream();
        redraw();
        continue;
      }
      if (key === "\r" || key === "\n") {
        submitLine();
        redraw();
        continue;
      }
      if (key === "\u007f" || key === "\b") {
        inputBuffer = inputBuffer.slice(0, -1);
        redraw();
        continue;
      }
      if (key.charCodeAt(0) < 32 && key !== "\t") continue;
      if (inputBuffer.length < 200) {
        inputBuffer += key;
        redraw();
      }
    }
  });

  process.stdout.write("\x1b[?25l");
}

main();
