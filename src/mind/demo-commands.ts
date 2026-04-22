import fs from "node:fs";
import path from "node:path";
import type { CuratedStore } from "../memory/curated-store.js";
import { buildDemoExportBundle } from "../memory/export-bundle.js";
import type { PromotionPolicyFile } from "../memory/promotion.js";
import { evaluateAfterMemoryWrite } from "../memory/promotion.js";
import type { SessionTape } from "../memory/session-tape.js";
import type { RouteResult } from "./command-route.js";
import { t } from "../i18n/strings.js";

export interface DemoCommandContext {
  store: CuratedStore;
  promotion: PromotionPolicyFile | null;
  seedLabel: string;
  mode: string;
  /** Repo root (for safe export paths). */
  repoRoot: string;
  persistPath: string;
  sessionTape: SessionTape;
  saveState: () => string;
  loadState: () => { ok: boolean; mode?: string; message: string };
  /** TTY + shared session — clears memory, tape, mode (same as browser POST /api/reset). */
  resetSession?: () => void;
  /** When set, `/export` bundles include `dream_journal` (demo Slice-1). */
  getDreamJournal?: () => readonly string[];
  /** Active theme id (browser / preview chrome). */
  themeId?: () => string;
  /** Fire-and-forget model completion (`/ask`). */
  queueModelAsk?: (prompt: string) => void;
}

function resolvePathUnderRepo(repo: string, userRel: string): string {
  const base = path.resolve(repo);
  const target = path.resolve(base, userRel);
  const rel = path.relative(base, target);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error("path must stay under repo");
  }
  return target;
}

export function executeDemoCommand(
  routed: RouteResult,
  ctx: DemoCommandContext,
): { reply: string; mode?: string } {
  if (routed.kind === "text") {
    if (!routed.body) return { reply: "" };
    ctx.store.add({
      category: "active",
      content: routed.body,
      confidence: 0.5,
    });
    return { reply: `stored (active): ${routed.body.slice(0, 60)}${routed.body.length > 60 ? "…" : ""}` };
  }

  const { domain, args } = routed;

  if (domain === "help" || domain === "?") {
    return {
      reply:
        "commands: /help · /map · /directives · /ask <prompt> · /reset · /memory recent · /soul status · /pin · /artifacts · /persist save|load · /export [full|write <path>] · /tape [n] · /journal [n] · tab=mode · d=dream (text in dream → journal)",
    };
  }

  if (domain === "map") {
    return {
      reply: `${t("mapCompact")} · theme ${ctx.themeId?.() ?? "default"}`,
    };
  }

  if (domain === "directives") {
    return { reply: t("directivesBody") };
  }

  if (domain === "ask" || domain === "complete") {
    const text = args.join(" ").trim();
    if (!text) return { reply: "usage: /ask <prompt>" };
    if (!ctx.queueModelAsk) {
      return { reply: "[mind] /ask not wired in this runtime" };
    }
    ctx.queueModelAsk(text);
    return { reply: "mind: composing…" };
  }

  if (domain === "reset") {
    if (!ctx.resetSession) {
      return { reply: "reset not available in this context" };
    }
    ctx.resetSession();
    return {
      reply: "session cleared · memory · artifacts · tape · mode standby",
      mode: "standby",
    };
  }

  if (domain === "memory") {
    const sub = args[0] ?? "recent";
    if (sub === "recent") {
      const rows = ctx.store.listRecent(5);
      if (rows.length === 0) return { reply: "(no curated memory yet)" };
      return {
        reply: rows.map((r) => `[${r.category}] ${r.content.slice(0, 40)}`).join(" · "),
      };
    }
    return { reply: "unknown /memory subcommand (try recent)" };
  }

  if (domain === "soul") {
    const sub = args[0] ?? "status";
    if (sub === "status") {
      return {
        reply: `seed ${ctx.seedLabel} · mode ${ctx.mode} · promotion ${ctx.promotion ? "on" : "off"}`,
      };
    }
    return { reply: "unknown /soul subcommand (try status)" };
  }

  if (domain === "pin") {
    const text = args.join(" ").trim();
    if (!text) return { reply: "usage: /pin <text to remember>" };
    const rec = ctx.store.add({
      category: "long_term_personal",
      content: text,
      pinned: true,
      confidence: 0.9,
    });
    const art = evaluateAfterMemoryWrite(ctx.promotion, ctx.store, rec);
    if (art) {
      return { reply: `pinned · symbolic: ${art} (memory → visual)` };
    }
    return { reply: "pinned (no new artifact rule matched)" };
  }

  if (domain === "artifacts") {
    const list = ctx.store.listArtifacts();
    if (list.length === 0) return { reply: "(no artifacts yet)" };
    return { reply: list.map((a) => `${a.type}×${a.count}`).join(", ") };
  }

  if (domain === "persist") {
    const sub = args[0] ?? "";
    if (sub === "save") {
      const p = ctx.saveState();
      return { reply: `saved → ${p}` };
    }
    if (sub === "load") {
      const r = ctx.loadState();
      if (!r.ok) return { reply: r.message };
      return {
        reply: `loaded · ${r.message}`,
        mode: r.mode,
      };
    }
    return { reply: "usage: /persist save | /persist load" };
  }

  if (domain === "export") {
    const sub = args[0] ?? "summary";
    const dreamJournal = ctx.getDreamJournal?.() ?? [];
    const bundle = buildDemoExportBundle(ctx.store, {
      seedLabel: ctx.seedLabel,
      ...(dreamJournal.length > 0 ? { dreamJournal: [...dreamJournal] } : {}),
    });
    if (sub === "write" && args[1]) {
      const rel = args.slice(1).join(" ").trim();
      try {
        const out = resolvePathUnderRepo(ctx.repoRoot, rel);
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, JSON.stringify(bundle, null, 2), "utf8");
        return { reply: `export written → ${out}` };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        return { reply: `export failed: ${msg}` };
      }
    }
    if (sub === "full" || sub === "summary") {
      const json = JSON.stringify(bundle, null, 2);
      const max = 3600;
      if (json.length <= max) return { reply: json };
      return {
        reply:
          json.slice(0, max) +
          `\n… truncated (${json.length} chars) · /export write exports/bundle.json`,
      };
    }
    return { reply: "usage: /export full | /export write <path under repo>" };
  }

  if (domain === "tape" || domain === "sessions") {
    const n = Math.min(24, Math.max(1, Number.parseInt(args[0] ?? "6", 10) || 6));
    const t = ctx.sessionTape.tail(n);
    if (t.length === 0) return { reply: "(tape empty)" };
    return {
      reply: t
        .map((e) => `[${e.kind}] ${e.detail.slice(0, 48)}`)
        .join(" · "),
    };
  }

  if (domain === "journal" || domain === "dream_journal") {
    const n = Math.min(48, Math.max(1, Number.parseInt(args[0] ?? "8", 10) || 8));
    const lines = ctx.getDreamJournal?.() ?? [];
    if (lines.length === 0) return { reply: "(dream journal empty)" };
    const tail = lines.slice(-n);
    const start = lines.length - tail.length + 1;
    return {
      reply: tail
        .map((s, i) => `[${start + i}] ${s.slice(0, 100)}`)
        .join(" · "),
    };
  }

  return { reply: `unknown command /${domain}` };
}
