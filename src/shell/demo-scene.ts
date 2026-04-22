import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { findRepoRoot } from "./repo-root.js";
import {
  loadGlyphRegistry,
  pickGlyph,
  type GlyphRegistryBundle,
} from "./glyph-registry.js";
import { SceneModel } from "./scene-model.js";
import { sampleAmbientDots } from "./ambient-field.js";
import { composePortraitBlock, loadPortraitPack } from "./portrait-compose.js";
import type { PortraitPackYaml } from "./portrait-compose.js";
import { hashSeed } from "./rng.js";
import { mulberry32 } from "./rng.js";
import { orbitCell } from "./companion-orbit.js";
import type { CapabilityTier, CompanionMode } from "./types.js";
import type { Viewport } from "./viewport.js";
import type { SchedulerFrame } from "./animation-scheduler.js";

export const PORTRAIT_ROW = 2;
export const PORTRAIT_COL = 2;
export const PORTRAIT_W = 42;

/** Default when not using TTY geometry (tests, pipes). */
export const DEFAULT_VIEWPORT: Viewport = { cols: 80, rows: 24 };

export interface DemoContext {
  repo: string;
  bundle: GlyphRegistryBundle;
  portraitPack: PortraitPackYaml;
  config: {
    shell: {
      glyph_registry: string;
      ambient_density: number;
      promotion_policy?: string;
    };
    identity: { seed_ref: string };
  };
  identitySeed: number;
  seedStr: string;
  promotionPolicyPath: string | null;
}

export function loadDemoContext(fromFileUrl: string): DemoContext {
  const repo = findRepoRoot(fromFileUrl);
  const configPath = path.join(repo, "config", "companion.defaults.yaml");
  const config = YAML.parse(fs.readFileSync(configPath, "utf8")) as DemoContext["config"];
  const glyphPath = path.join(repo, config.shell.glyph_registry);
  const portraitPath = path.join(repo, "packs/core/portrait-pack/pack.manifest.yaml");
  const bundle = loadGlyphRegistry(glyphPath);
  const portraitPack = loadPortraitPack(portraitPath);
  const seedStr =
    process.env.COMPANION_SEED ??
    (config.identity.seed_ref.startsWith("env:")
      ? process.env[config.identity.seed_ref.slice(4)!] ?? "dreamer-default"
      : "dreamer-default");
  const identitySeed = hashSeed(seedStr);
  const promo = config.shell.promotion_policy?.trim();
  return {
    repo,
    bundle,
    portraitPack,
    config,
    identitySeed,
    seedStr,
    promotionPolicyPath: promo ? promo : null,
  };
}

/** Optional symbolic hints from Memory → Shell (see MEMORY_MODEL, PORTRAIT_SPEC). */
export interface BuildDemoSceneExtras {
  /** First-pin relic exists — draw a glint above the portrait frame. */
  relicFirstPin?: boolean;
  /** At least one pinned long-term row — attune eyes toward listen variant when idle. */
  memoryAttunement?: boolean;
  /** Strain / scar artifact — subtle vertical seam beside portrait. */
  portraitScar?: boolean;
  /** Milestone halo — corner brackets around portrait bounds. */
  portraitHalo?: boolean;
}

export function buildDemoScene(
  ctx: DemoContext,
  mode: CompanionMode,
  tick: number,
  tier: CapabilityTier,
  viewport: Viewport,
  sched: SchedulerFrame,
  extras?: BuildDemoSceneExtras,
): SceneModel {
  const { cols, rows } = viewport;
  const scene = new SceneModel(rows, cols);
  scene.fillSpace();

  const portraitLines = composePortraitBlock(ctx.portraitPack, mode, tick, {
    breathShimmer: sched.breathShimmer,
    memoryAttunement: extras?.memoryAttunement,
  });
  scene.blitLines(PORTRAIT_ROW, PORTRAIT_COL, portraitLines, "structural", 0.95);

  const density =
    ctx.config.shell.ambient_density * sched.ambientScale;

  const dots = sampleAmbientDots(ctx.bundle, tier, {
    mode,
    density,
    tick,
    seed: ctx.identitySeed,
    region: {
      r0: PORTRAIT_ROW,
      c0: PORTRAIT_COL + PORTRAIT_W,
      r1: Math.min(PORTRAIT_ROW + 9, rows - 6),
      c1: cols - 2,
    },
  });
  for (const d of dots) {
    scene.setCell(d.r, d.c, { ch: d.ch, family: "soft_signal", weight: 0.4 });
  }

  const dotsLeft = sampleAmbientDots(ctx.bundle, tier, {
    mode,
    density: density * 0.4,
    tick: tick + 11,
    seed: ctx.identitySeed ^ 0xabc,
    region: {
      r0: PORTRAIT_ROW + portraitLines.length,
      c0: PORTRAIT_COL,
      r1: Math.min(rows - 5, PORTRAIT_ROW + 12),
      c1: Math.min(PORTRAIT_COL + PORTRAIT_W - 1, cols - 3),
    },
  });
  for (const d of dotsLeft) {
    scene.setCell(d.r, d.c, { ch: d.ch, family: "soft_signal", weight: 0.35 });
  }

  const pw = Math.max(...portraitLines.map((l) => l.length), 1);
  const ph = portraitLines.length;
  const centerR = PORTRAIT_ROW + Math.floor(ph / 2);
  const centerC = PORTRAIT_COL + Math.floor(pw / 2);
  const rng = mulberry32(ctx.identitySeed ^ tick);
  const sym = pickGlyph(ctx.bundle, tier, "symbolic", rng);
  const oc = orbitCell({
    tick,
    seed: ctx.identitySeed,
    centerR,
    centerC,
    radiusR: 2,
    radiusC: 12,
    glyph: sym,
  });
  const stripRight = Math.min(PORTRAIT_COL + PORTRAIT_W, cols - 1);
  const inAmbientStrip =
    oc.c >= PORTRAIT_COL + pw &&
    oc.c < stripRight &&
    oc.r >= PORTRAIT_ROW &&
    oc.r < PORTRAIT_ROW + ph;
  if (inAmbientStrip) {
    const cur = scene.getCell(oc.r, oc.c);
    const ok =
      cur.ch === " " ||
      cur.family === "soft_signal" ||
      cur.family === "neutral";
    if (ok) {
      scene.setCell(oc.r, oc.c, { ch: sym, family: "symbolic", weight: 0.85 });
    }
  }

  if (sched.glitchPulse) {
    const gRng = mulberry32((ctx.identitySeed ^ tick ^ 0xbad5eed) >>> 0);
    const c0 = PORTRAIT_COL + pw + 1;
    const ar =
      PORTRAIT_ROW +
      Math.floor(gRng() * Math.min(8, Math.max(1, rows - PORTRAIT_ROW - 4)));
    const ac =
      c0 + Math.floor(gRng() * Math.max(1, cols - c0 - 3));
    if (ar >= 0 && ar < rows && ac >= 0 && ac < cols) {
      const cur = scene.getCell(ar, ac);
      if (cur.ch === " " || cur.family === "soft_signal") {
        const ch = gRng() > 0.45 ? "▒" : "░";
        scene.setCell(ar, ac, { ch, family: "structural", weight: 0.55 });
      }
    }
  }

  if (extras?.relicFirstPin && PORTRAIT_ROW > 0) {
    const gr = PORTRAIT_ROW - 1;
    const gc = Math.min(PORTRAIT_COL + PORTRAIT_W - 4, cols - 1);
    if (gr >= 0 && gr < rows && gc >= 0 && gc < cols) {
      const ch = tick % 8 < 4 ? "◆" : "·";
      const cur = scene.getCell(gr, gc);
      if (cur.ch === " " || cur.family === "neutral") {
        scene.setCell(gr, gc, { ch, family: "symbolic", weight: 0.9 });
      }
    }
  }

  if (extras?.portraitScar && PORTRAIT_COL > 0) {
    const c = PORTRAIT_COL - 1;
    for (let r = PORTRAIT_ROW; r < PORTRAIT_ROW + ph && r < rows; r++) {
      const cur = scene.getCell(r, c);
      if (cur.ch === " " || cur.family === "neutral" || cur.family === "soft_signal") {
        scene.setCell(r, c, { ch: "┊", family: "structural", weight: 0.55 });
      }
    }
  }

  if (extras?.portraitHalo) {
    const r0 = PORTRAIT_ROW - 1;
    const r1 = PORTRAIT_ROW + ph;
    const c0 = PORTRAIT_COL - 1;
    const c1 = PORTRAIT_COL + pw;
    const corners: [number, number, string][] = [
      [r0, c0, "·"],
      [r0, c1, "·"],
      [r1, c0, "·"],
      [r1, c1, "·"],
    ];
    for (const [r, c, ch] of corners) {
      if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
      const cur = scene.getCell(r, c);
      if (cur.ch === " " || cur.family === "neutral") {
        scene.setCell(r, c, { ch, family: "soft_signal", weight: 0.35 });
      }
    }
  }

  return scene;
}
