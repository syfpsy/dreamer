/**
 * Shared HTTP handler for the browser preview API (local Node server + Vercel serverless).
 * Animation advances on each GET /api/frame (browser polls ~150ms); no background interval.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildDemoExportBundle } from "../memory/export-bundle.js";
import { DEFAULT_VIEWPORT } from "../shell/demo-scene.js";
import { DemoSession } from "../shell/demo-session.js";
import { portraitEyesVariantKey } from "../shell/portrait-compose.js";
import { tryLoadDotenv } from "../shell/load-dotenv.js";
import { findRepoRoot } from "../shell/repo-root.js";
import type { CapabilityTier, CompanionMode } from "../shell/types.js";
import { buildPlainFrameWithChrome } from "./plain-chrome-frame.js";

tryLoadDotenv(findRepoRoot(import.meta.url));

const session = DemoSession.create(import.meta.url);
if (session.persistEnabled) session.tryLoadPersistFromDisk();

const viewport = DEFAULT_VIEWPORT;

const allowCapabilityMutation =
  process.env.DREAMER_ALLOW_TIER_OVERRIDE === "1";

function isCapabilityTier(s: string): s is CapabilityTier {
  return (
    s === "T0_pure_text" ||
    s === "T1_rich_unicode" ||
    s === "T2_hybrid_graphics"
  );
}

function framePayload() {
  const { lines, sched } = buildPlainFrameWithChrome(session, viewport);
  const tape = session.sessionTape.tail(6);
  return {
    lines,
    meta: {
      tick: session.tick,
      mode: session.mode,
      tier: session.capability.tier,
      motionMeta: sched.motionMeta,
      glitchPulse: sched.glitchPulse,
      distortionLine: session.distortionLine,
      dreamJournalLines: session.getDreamJournal().length,
      dreamJournalTail: session.getDreamJournal().slice(-6),
      ambientScale: sched.ambientScale,
      lastReply: session.lastReply,
      memoryRows: session.store.listRecent(99).length,
      artifacts: session.store.listArtifacts(),
      relicFirstPin: session.store.artifactCount("relic.first_pin") > 0,
      eyesVariant: portraitEyesVariantKey(
        session.ctx.portraitPack,
        session.mode,
        session.tick,
        {
          memoryAttunement:
            session.store.countPinned("long_term_personal") >= 1,
        },
      ),
      tapeLength: session.sessionTape.length,
      animationFrozen: session.animationFrozen,
      tapeTail: tape.map((e) => ({
        at: e.at,
        kind: e.kind,
        detail: e.detail.slice(0, 120),
      })),
      themeId: session.themeId,
      locale: process.env.DREAMER_LOCALE ?? "en",
      allowCapabilityMutation,
      modelProviderId: session.modelProvider.id,
    },
  };
}

function corsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

async function readBody(req: http.IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const repoRoot = findRepoRoot(import.meta.url);
const webDist = path.join(repoRoot, "web", "dist");

let packageVersion = "0.0.0";
try {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"),
  ) as { version?: string };
  if (typeof pkg.version === "string") packageVersion = pkg.version;
} catch {
  /* ignore */
}

function guessMime(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".html") return "text/html; charset=utf-8";
  if (ext === ".js") return "application/javascript; charset=utf-8";
  if (ext === ".css") return "text/css; charset=utf-8";
  if (ext === ".svg") return "image/svg+xml";
  if (ext === ".json") return "application/json";
  return "application/octet-stream";
}

function tryServeStatic(
  pathname: string,
  res: http.ServerResponse,
): boolean {
  if (!fs.existsSync(webDist)) return false;
  const safe =
    pathname === "/" || pathname === ""
      ? "index.html"
      : pathname.replace(/^\/+/, "");
  const resolved = path.resolve(webDist, safe);
  if (!resolved.startsWith(path.resolve(webDist))) return false;
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) return false;
  res.writeHead(200, { "Content-Type": guessMime(resolved) });
  res.end(fs.readFileSync(resolved));
  return true;
}

export async function handlePreviewRequest(
  req: http.IncomingMessage,
  res: http.ServerResponse,
): Promise<void> {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");

  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders());
    res.end();
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json", ...corsHeaders() });
    res.end(
      JSON.stringify({
        ok: true,
        service: "dreamer-preview",
        version: packageVersion,
      }),
    );
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/capability") {
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(),
    });
    res.end(
      JSON.stringify({
        tier: session.capability.tier,
        themeId: session.themeId,
        locale: process.env.DREAMER_LOCALE ?? "en",
        allowCapabilityMutation,
        modelProviderId: session.modelProvider.id,
      }),
    );
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/capability") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw) as {
        tier?: string | null;
        themeId?: string;
      };
      if (
        typeof body.tier === "string" &&
        !allowCapabilityMutation
      ) {
        res.writeHead(403, { "Content-Type": "application/json", ...corsHeaders() });
        res.end(
          JSON.stringify({
            error:
              "tier override disabled — set DREAMER_ALLOW_TIER_OVERRIDE=1 on the API process",
          }),
        );
        return;
      }
      if (body.tier === null) {
        session.setTierOverride(null);
      } else if (typeof body.tier === "string") {
        if (!isCapabilityTier(body.tier)) {
          res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
          res.end(JSON.stringify({ error: "invalid tier" }));
          return;
        }
        session.setTierOverride(body.tier);
      }
      if (typeof body.themeId === "string" && body.themeId.trim()) {
        session.themeId = body.themeId.trim().slice(0, 64);
      }
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        ...corsHeaders(),
      });
      res.end(
        JSON.stringify({
          ok: true,
          tier: session.capability.tier,
          themeId: session.themeId,
        }),
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
      res.end(JSON.stringify({ error: msg }));
    }
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/export") {
    const bundle = buildDemoExportBundle(session.store, {
      seedLabel: session.ctx.seedStr.slice(0, 12),
      dreamJournal: [...session.getDreamJournal()],
    });
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="dreamer-export.json"',
      "Cache-Control": "no-store",
      ...corsHeaders(),
    });
    res.end(JSON.stringify(bundle, null, 2));
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/tape") {
    const n = Math.min(48, Math.max(1, Number.parseInt(url.searchParams.get("n") ?? "12", 10) || 12));
    const events = session.sessionTape.tail(n).map((e) => ({
      at: e.at,
      kind: e.kind,
      detail: e.detail,
    }));
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders(),
    });
    res.end(JSON.stringify({ events }));
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/frame") {
    try {
      if (!session.animationFrozen) session.advanceTick();
      const data = framePayload();
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        ...corsHeaders(),
      });
      res.end(JSON.stringify(data));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      res.writeHead(500, { "Content-Type": "application/json", ...corsHeaders() });
      res.end(JSON.stringify({ error: msg }));
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/reset") {
    session.resetSession();
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(),
    });
    res.end(JSON.stringify({ ok: true, mode: session.mode }));
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/submit") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw) as { line?: string };
      const line = typeof body.line === "string" ? body.line : "";
      session.submitLine(line);
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        ...corsHeaders(),
      });
      res.end(
        JSON.stringify({
          ok: true,
          reply: session.lastReply,
          mode: session.mode,
        }),
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
      res.end(JSON.stringify({ error: msg }));
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/ask") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw) as { prompt?: string };
      let p = typeof body.prompt === "string" ? body.prompt.trim() : "";
      p = p.replace(/\s+/g, " ");
      if (!p) {
        res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
        res.end(JSON.stringify({ error: "expected { prompt: string }" }));
        return;
      }
      session.submitLine(`/ask ${p}`);
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        ...corsHeaders(),
      });
      res.end(
        JSON.stringify({
          ok: true,
          reply: session.lastReply,
          mode: session.mode,
        }),
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
      res.end(JSON.stringify({ error: msg }));
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/action") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw) as { type?: string };
      if (body.type === "tab") session.cycleModeTab();
      else if (body.type === "dream") session.toggleDream();
      else {
        res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
        res.end(JSON.stringify({ error: "expected { type: \"tab\" | \"dream\" }" }));
        return;
      }
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        ...corsHeaders(),
      });
      res.end(JSON.stringify({ ok: true, mode: session.mode }));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
      res.end(JSON.stringify({ error: msg }));
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/pause") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw) as { frozen?: boolean };
      if (typeof body.frozen !== "boolean") {
        res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
        res.end(JSON.stringify({ error: "expected { frozen: boolean }" }));
        return;
      }
      session.animationFrozen = body.frozen;
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        ...corsHeaders(),
      });
      res.end(JSON.stringify({ ok: true, frozen: session.animationFrozen }));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
      res.end(JSON.stringify({ error: msg }));
    }
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/mode") {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw) as { mode?: string };
      if (typeof body.mode !== "string" || !body.mode.trim()) {
        res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
        res.end(JSON.stringify({ error: "expected { mode: string }" }));
        return;
      }
      session.mode = body.mode as CompanionMode;
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        ...corsHeaders(),
      });
      res.end(JSON.stringify({ ok: true, mode: session.mode }));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      res.writeHead(400, { "Content-Type": "application/json", ...corsHeaders() });
      res.end(JSON.stringify({ error: msg }));
    }
    return;
  }

  if (url.pathname.startsWith("/api")) {
    res.writeHead(404, { "Content-Type": "application/json", ...corsHeaders() });
    res.end(JSON.stringify({ error: "not found" }));
    return;
  }

  if (req.method === "GET") {
    if (tryServeStatic(url.pathname, res)) return;
    if (fs.existsSync(webDist) && tryServeStatic("/index.html", res)) return;
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end(
      "No static build. Run `npm run preview:vite` for dev, or `npm run preview:build` then `npm run preview:api`.\n",
    );
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json", ...corsHeaders() });
  res.end(JSON.stringify({ error: "not found" }));
}
