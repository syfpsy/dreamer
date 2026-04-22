/**
 * Browser preview: same Text UI bands as the TTY demo (plain, no ANSI).
 */
import { advanceScheduler } from "../shell/animation-scheduler.js";
import {
  buildDemoScene,
  PORTRAIT_COL,
  PORTRAIT_ROW,
  PORTRAIT_W,
} from "../shell/demo-scene.js";
import { portraitEyesVariantKey } from "../shell/portrait-compose.js";
import type { DemoSession } from "../shell/demo-session.js";
import { resolveArtifactSceneExtras } from "../shell/artifact-scene-extras.js";
import { gridToPlainLines } from "../shell/grid-plain.js";
import { mulberry32 } from "../shell/rng.js";
import { applyTextUi } from "../shell/text-ui.js";
import type { Viewport } from "../shell/viewport.js";

/** Industrial Ghost — rare glyph substitution in ambient strip while dreaming. */
function applyDreamGhostFlicker(
  lines: string[],
  viewport: Viewport,
  session: DemoSession,
): void {
  if (session.mode !== "dreaming") return;
  const rng = mulberry32(
    (session.ctx.identitySeed ^ (session.tick * 1103515245)) >>> 0,
  );
  const rows = viewport.rows;
  const cols = viewport.cols;
  const c0 = PORTRAIT_COL + PORTRAIT_W + 1;
  const flickers = 1 + ((rng() * 3) | 0);
  for (let i = 0; i < flickers; i++) {
    const r = Math.min(
      rows - 2,
      PORTRAIT_ROW + 1 + ((rng() * 9) | 0),
    );
    const c = c0 + ((rng() * Math.max(1, cols - c0 - 2)) | 0);
    if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
    const line = lines[r];
    if (!line || c >= line.length) continue;
    const cur = line[c]!;
    if (!/[\s|·.]/.test(cur)) continue;
    const ch = rng() > 0.62 ? "░" : "·";
    lines[r] = line.slice(0, c) + ch + line.slice(c + 1);
  }
}

export function buildPlainFrameWithChrome(
  session: DemoSession,
  viewport: Viewport,
): { lines: string[]; sched: ReturnType<typeof advanceScheduler> } {
  const sched = advanceScheduler(
    session.tick,
    session.mode,
    session.ctx.portraitPack.animation_personality,
  );
  const relicFirstPin = session.store.artifactCount("relic.first_pin") > 0;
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
  const lines = gridToPlainLines(scene);
  applyDreamGhostFlicker(lines, viewport, session);

  const w = viewport.cols;
  const memN = session.store.listRecent(99).length;
  const arts = session.store.listArtifacts();

  const head =
    " DREAMER · shell · " +
    session.capability.tier.replaceAll("_", " ") +
    " · seed " +
    session.ctx.seedStr.slice(0, 10) +
    "…";
  const eyesKey = portraitEyesVariantKey(
    session.ctx.portraitPack,
    session.mode,
    session.tick,
    {
      memoryAttunement:
        session.store.countPinned("long_term_personal") >= 1,
    },
  );
  const diffLine =
    `tick ${session.tick}  mode ${session.mode}  tier ${session.capability.tier}  · ` +
    sched.motionMeta +
    (eyesKey ? ` · eyes:${eyesKey}` : "") +
    (session.distortionLine ? ` · ◆ ${session.distortionLine}` : "");
  const statusLine = session.lastReply
    ? "  mind: " + session.lastReply.slice(0, Math.max(24, w - 14))
    : "  mind: — /help · plain text → active memory";
  const recentLine =
    "  memory: " +
    memN +
    " rows · artifacts: " +
    (arts.map((a) => `${a.type}×${a.count}`).join(", ") || "—") +
    " · companion: orbit" +
    (relicFirstPin ? " · relic↔frame" : "") +
    ` · tape: ${session.sessionTape.length}` +
    (session.getDreamJournal().length > 0
      ? ` · dream:${session.getDreamJournal().length}`
      : "");
  const keysLine =
    "  keys: send · tab (empty input) · d (empty) · mode · pause · export" +
    (session.persistEnabled ? " · persist" : "");
  const promptLine = "  web · >_";

  applyTextUi(lines, w, {
    headerLine: head,
    metaLine: diffLine,
    statusLine,
    recentLine,
    keysLine,
    promptLine,
  });

  return { lines, sched };
}
