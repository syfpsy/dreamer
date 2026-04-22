/**
 * Shared TTY + HTTP demo state: Mind commands, Memory store, tape, promotion, persist.
 */
import fs from "node:fs";
import path from "node:path";
import type { DemoContext } from "./demo-scene.js";
import { loadDemoContext } from "./demo-scene.js";
import {
  capabilityProfileForTier,
  detectCapability,
  type CapabilityProfile,
} from "./capability.js";
import type { CapabilityTier } from "./types.js";
import { resolveTransmissionLine } from "./distortion-registry.js";
import type { DistortionEventKey } from "./event-distortion.js";
import { CuratedStore } from "../memory/curated-store.js";
import {
  defaultDemoPersistPath,
  DEMO_PERSIST_VERSION,
  loadDemoPersist,
  saveDemoPersist,
  type DemoPersistPayload,
} from "../memory/persist-demo.js";
import { SessionTape } from "../memory/session-tape.js";
import {
  loadPromotionPolicy,
  type PromotionPolicyFile,
} from "../memory/promotion.js";
import { createModelProviderFromEnv } from "../mind/model-provider-factory.js";
import type { ModelProvider } from "../mind/model-provider.js";
import { routeInput } from "../mind/command-route.js";
import {
  executeDemoCommand,
  type DemoCommandContext,
} from "../mind/demo-commands.js";

const DREAM_JOURNAL_CAP = 80;

const DEFAULT_MODEL_PROMPT_MAX = 12_000;

function modelPromptMaxChars(): number {
  const raw = process.env.DREAMER_MODEL_PROMPT_MAX;
  if (!raw) return DEFAULT_MODEL_PROMPT_MAX;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 1) return DEFAULT_MODEL_PROMPT_MAX;
  return Math.min(n, 100_000);
}

export interface DemoSessionOptions {
  ctx: DemoContext;
  capability: CapabilityProfile;
  promotion: PromotionPolicyFile | null;
  persistEnabled: boolean;
  modelProvider?: ModelProvider;
}

export class DemoSession {
  readonly ctx: DemoContext;
  private readonly baseCapability: CapabilityProfile;
  private tierOverride: CapabilityTier | null = null;
  readonly store: CuratedStore;
  readonly sessionTape: SessionTape;
  promotion: PromotionPolicyFile | null;
  readonly persistEnabled: boolean;
  readonly modelProvider: ModelProvider;

  /** UI chrome id — maps to theme packs / CSS `data-theme`. */
  themeId = "sacred_machine";

  mode = "standby";
  tick = 0;
  lastReply = "";
  /** When true (browser preview only), tick does not advance — freezes animation. */
  animationFrozen = false;

  /** Industrial Ghost — ritual transmission line (meta), decays with ticks. */
  distortionLine: string | null = null;
  private distortionTicksLeft = 0;

  private dreamJournal: string[] = [];

  get capability(): CapabilityProfile {
    return this.tierOverride
      ? capabilityProfileForTier(this.tierOverride)
      : this.baseCapability;
  }

  constructor(opts: DemoSessionOptions) {
    this.ctx = opts.ctx;
    this.baseCapability = opts.capability;
    this.promotion = opts.promotion;
    this.persistEnabled = opts.persistEnabled;
    this.modelProvider = opts.modelProvider ?? createModelProviderFromEnv();
    this.store = new CuratedStore();
    this.sessionTape = new SessionTape();
  }

  /** Dev / preview: override glyph tier without restarting the process. */
  setTierOverride(tier: CapabilityTier | null): void {
    this.tierOverride = tier;
  }

  static create(
    fromFileUrl: string,
    opts?: { persistEnabled?: boolean; modelProvider?: ModelProvider },
  ): DemoSession {
    const ctx = loadDemoContext(fromFileUrl);
    const capability = detectCapability();
    let promotion: PromotionPolicyFile | null = null;
    if (ctx.promotionPolicyPath) {
      try {
        promotion = loadPromotionPolicy(
          path.join(ctx.repo, ctx.promotionPolicyPath),
        );
      } catch {
        promotion = null;
      }
    }
    const persistEnabled =
      opts?.persistEnabled ?? process.env.DREAMER_SKIP_PERSIST !== "1";
    return new DemoSession({
      ctx,
      capability,
      promotion,
      persistEnabled,
      modelProvider: opts?.modelProvider ?? createModelProviderFromEnv(),
    });
  }

  getDreamJournal(): readonly string[] {
    return this.dreamJournal;
  }

  private appendDreamLine(line: string): void {
    this.dreamJournal.push(line);
    while (this.dreamJournal.length > DREAM_JOURNAL_CAP) {
      this.dreamJournal.shift();
    }
  }

  triggerDistortion(message: string, ticks = 5): void {
    this.distortionLine = message;
    this.distortionTicksLeft = Math.max(1, ticks);
  }

  /** Uses pack overlays from `distortion-presets/baseline.yaml` when present. */
  triggerDistortionEvent(key: DistortionEventKey, ticks = 5): void {
    this.triggerDistortion(
      resolveTransmissionLine(this.ctx.repo, key),
      ticks,
    );
  }

  private buildPersistPayload(): DemoPersistPayload {
    return {
      version: DEMO_PERSIST_VERSION,
      saved_at: new Date().toISOString(),
      identity_seed_label: this.ctx.seedStr.slice(0, 48),
      last_mode: this.mode,
      dream_on: this.mode === "dreaming",
      store: this.store.snapshot(),
      tape: this.sessionTape.snapshot(),
      dream_journal:
        this.dreamJournal.length > 0 ? [...this.dreamJournal] : undefined,
    };
  }

  saveState(): string {
    const p = defaultDemoPersistPath(this.ctx.repo);
    saveDemoPersist(p, this.buildPersistPayload());
    return p;
  }

  loadState(): { ok: boolean; mode?: string; message: string } {
    const p = defaultDemoPersistPath(this.ctx.repo);
    const data = loadDemoPersist(p);
    if (!data) return { ok: false, message: `no valid save at ${p}` };
    this.store.hydrate(data.store);
    this.sessionTape.hydrate(data.tape);
    this.dreamJournal = data.dream_journal ? [...data.dream_journal] : [];
    return { ok: true, mode: data.last_mode, message: p };
  }

  tryLoadPersistFromDisk(): void {
    const p = defaultDemoPersistPath(this.ctx.repo);
    if (!fs.existsSync(p)) return;
    const data = loadDemoPersist(p);
    if (!data) return;
    this.store.hydrate(data.store);
    this.sessionTape.hydrate(data.tape);
    this.mode = data.last_mode;
    this.dreamJournal = data.dream_journal ? [...data.dream_journal] : [];
  }

  commandContext(): DemoCommandContext {
    return {
      store: this.store,
      promotion: this.promotion,
      seedLabel: this.ctx.seedStr.slice(0, 12),
      mode: this.mode,
      repoRoot: this.ctx.repo,
      persistPath: defaultDemoPersistPath(this.ctx.repo),
      sessionTape: this.sessionTape,
      saveState: () => this.saveState(),
      loadState: () => this.loadState(),
      resetSession: () => this.resetSession(),
      getDreamJournal: () => this.getDreamJournal(),
      themeId: () => this.themeId,
      queueModelAsk: (prompt: string) => this.runModelCompletion(prompt),
    };
  }

  /** Async model completion into `lastReply` (noop-safe). */
  private runModelCompletion(prompt: string): void {
    const max = modelPromptMaxChars();
    const clipped =
      prompt.length > max ? `${prompt.slice(0, max)}… [truncated]` : prompt;
    const p = this.modelProvider;
    if (!p.complete) {
      this.lastReply = "[mind] this provider has no complete()";
      return;
    }
    void p.complete(clipped, {}).then((out) => {
      if (out?.trim()) {
        this.lastReply = out;
        return;
      }
      if (p.id === "noop") {
        this.lastReply =
          "[mind] provider is noop — set DREAMER_MODEL_PROVIDER=echo or openai_compat";
      }
    });
  }

  /** Submit one logical line (after Enter in TTY, or HTTP POST). */
  submitLine(line: string): void {
    if (!line.trim()) return;
    const prevMode = this.mode;
    const routed = routeInput(line);
    const result = executeDemoCommand(routed, this.commandContext());
    this.lastReply = result.reply;
    if (result.mode !== undefined) this.mode = result.mode;

    if (
      routed.kind === "command" &&
      routed.domain === "pin" &&
      this.lastReply.includes("symbolic")
    ) {
      this.triggerDistortionEvent("pinRelicBound", 7);
    }

    if (
      routed.kind === "text" &&
      routed.body?.trim() &&
      process.env.DREAMER_USE_MODEL === "1"
    ) {
      this.runModelCompletion(routed.body);
    }

    const detail = line.length > 160 ? `${line.slice(0, 160)}…` : line;
    if (
      routed.kind === "text" &&
      prevMode === "dreaming" &&
      routed.body?.trim()
    ) {
      this.appendDreamLine(routed.body.trim());
      this.sessionTape.push("dream", detail);
    } else {
      this.sessionTape.push(
        routed.kind === "command" ? "command" : "text",
        detail,
      );
    }
  }

  /** Empty line + tab in TTY — cycle standby → listening → thinking. */
  cycleModeTab(): void {
    this.mode =
      this.mode === "standby"
        ? "listening"
        : this.mode === "listening"
          ? "thinking"
          : "standby";
  }

  /** Empty line + d in TTY — dream toggle. */
  toggleDream(): void {
    const prev = this.mode;
    this.mode = this.mode === "dreaming" ? "standby" : "dreaming";
    if (this.mode === "dreaming" && prev !== "dreaming") {
      this.triggerDistortionEvent("dreamEnter", 6);
    }
  }

  advanceTick(): void {
    this.tick += 1;
    if (this.distortionTicksLeft > 0) {
      this.distortionTicksLeft -= 1;
      if (this.distortionTicksLeft === 0) {
        this.distortionLine = null;
      }
    }
  }

  /** Clear memory, tape, and mode — preview sandbox / dev only. */
  resetSession(): void {
    this.store.clear();
    this.sessionTape.hydrate([]);
    this.sessionTape.push("system", "session reset");
    this.dreamJournal = [];
    this.mode = "standby";
    this.tick = 0;
    this.lastReply = "";
    this.animationFrozen = false;
    this.distortionLine = null;
    this.distortionTicksLeft = 0;
    this.triggerDistortionEvent("resetWipe", 5);
  }
}
