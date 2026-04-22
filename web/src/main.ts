const gridEl = document.querySelector<HTMLPreElement>("#grid")!;
const metaEl = document.querySelector<HTMLPreElement>("#meta")!;
const humanMetaEl = document.querySelector<HTMLDivElement>("#meta-human")!;
const dreamTailEl = document.querySelector<HTMLDivElement>("#dreamTail")!;
const tapeEl = document.querySelector<HTMLDivElement>("#tape");
const modeEl = document.querySelector<HTMLSelectElement>("#mode")!;
const dreamBtn = document.querySelector<HTMLButtonElement>("#dream")!;
const tabBtn = document.querySelector<HTMLButtonElement>("#tab")!;
const pauseBtn = document.querySelector<HTMLButtonElement>("#pause")!;
const resetBtn = document.querySelector<HTMLButtonElement>("#reset")!;
const lineEl = document.querySelector<HTMLInputElement>("#line")!;
const formEl = document.querySelector<HTMLFormElement>("#send")!;
const askBtn = document.querySelector<HTMLButtonElement>("#ask")!;
const exportLink = document.querySelector<HTMLAnchorElement>("#exportLink")!;
const toastEl = document.querySelector<HTMLDivElement>("#toast")!;
const tierWrap = document.querySelector<HTMLLabelElement>("#tierWrap")!;
const tierEl = document.querySelector<HTMLSelectElement>("#tier")!;
const themeEl = document.querySelector<HTMLSelectElement>("#theme")!;

let toastTimer: ReturnType<typeof setTimeout> | undefined;

/** Last mind line from frame — used to wait out async model completion after /api/ask. */
let lastMindReplySnapshot = "";

function showToast(message: string, ms = 3200): void {
  toastEl.textContent = message;
  toastEl.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, ms);
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`${r.status} ${t}`);
  }
  return (await r.json()) as T;
}

function syncModeFromServer(mode: string): void {
  const opt = Array.from(modeEl.options).find((o) => o.value === mode);
  if (opt) modeEl.value = mode;
}

function applyThemeToDom(themeId: string): void {
  document.documentElement.dataset.theme = themeId;
  const opt = Array.from(themeEl.options).find((o) => o.value === themeId);
  if (opt) themeEl.value = themeId;
}

function formatHumanMeta(meta: Record<string, unknown>): string {
  const tick = typeof meta.tick === "number" ? meta.tick : "?";
  const mode = typeof meta.mode === "string" ? meta.mode : "?";
  const tier = typeof meta.tier === "string" ? meta.tier : String(meta.tier ?? "");
  const theme =
    typeof meta.themeId === "string" && meta.themeId ? ` · ${meta.themeId}` : "";
  const eyes =
    typeof meta.eyesVariant === "string" && meta.eyesVariant
      ? ` · eyes ${meta.eyesVariant}`
      : "";
  const motion =
    typeof meta.motionMeta === "string" ? meta.motionMeta.trim() : "";
  const glitch = meta.glitchPulse === true ? "glitch" : "";
  const motionLine = [motion, glitch].filter(Boolean).join(" · ");
  const prov = meta.modelProviderId;
  const provBit =
    typeof prov === "string" && prov ? ` · mind:${prov}` : "";
  const lines = [`tick ${tick} · ${mode} · ${tier}${theme}${provBit}${eyes}`];
  if (motionLine) lines.push(motionLine);
  const dist = meta.distortionLine;
  if (typeof dist === "string" && dist.trim()) {
    lines.push(`◆ ${dist}`);
  }
  const dj = meta.dreamJournalLines;
  if (typeof dj === "number" && dj > 0) {
    lines.push(`dream journal: ${dj} line(s)`);
  }
  const lr = meta.lastReply;
  if (typeof lr === "string" && lr.trim()) {
    const t = lr.length > 160 ? `${lr.slice(0, 160)}…` : lr;
    lines.push(`mind: ${t}`);
  }
  return lines.filter((s) => s.length > 0).join("\n");
}

async function fetchFrame(): Promise<void> {
  const r = await fetch("/api/frame");
  if (!r.ok) {
    gridEl.textContent = `HTTP ${r.status} — is the preview API running? (npm run preview)`;
    humanMetaEl.textContent = "";
    return;
  }
  const data = (await r.json()) as {
    lines: string[];
    meta: {
      tick: number;
      mode: string;
      lastReply?: string;
      memoryRows?: number;
      animationFrozen?: boolean;
      tapeTail?: Array<{ at: string; kind: string; detail: string }>;
      dreamJournalTail?: string[];
      themeId?: string;
      tier?: string;
      [k: string]: unknown;
    };
  };
  gridEl.textContent = data.lines.join("\n");
  humanMetaEl.textContent = formatHumanMeta(data.meta as Record<string, unknown>);
  metaEl.textContent = JSON.stringify(data.meta, null, 2);
  if (typeof data.meta.themeId === "string" && data.meta.themeId) {
    applyThemeToDom(data.meta.themeId);
  }
  if (!tierWrap.hidden && typeof data.meta.tier === "string") {
    const opt = Array.from(tierEl.options).find((o) => o.value === data.meta.tier);
    if (opt) tierEl.value = data.meta.tier;
  }
  const tail = data.meta.dreamJournalTail;
  if (tail && tail.length > 0) {
    dreamTailEl.textContent = tail.join("\n");
    dreamTailEl.hidden = false;
  } else {
    dreamTailEl.textContent = "";
    dreamTailEl.hidden = true;
  }
  if (tapeEl) {
    const t = data.meta.tapeTail;
    tapeEl.textContent =
      t && t.length > 0
        ? t.map((e) => `[${e.kind}] ${e.detail}`).join(" · ")
        : "";
  }
  syncModeFromServer(data.meta.mode);
  if (typeof data.meta.animationFrozen === "boolean") {
    pauseBtn.textContent = data.meta.animationFrozen ? "resume" : "pause";
  }
  lastMindReplySnapshot =
    typeof data.meta.lastReply === "string" ? data.meta.lastReply : "";
}

/** Poll until `lastReply` no longer shows composing (async model). */
async function fetchFrameUntilMindSettled(): Promise<void> {
  await fetchFrame();
  if (!lastMindReplySnapshot.includes("composing")) return;
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 55));
    await fetchFrame();
    if (!lastMindReplySnapshot.includes("composing")) return;
  }
}

async function bootstrapFromUrlAndApi(): Promise<void> {
  const params = new URLSearchParams(window.location.search);
  const qTheme = params.get("theme");
  const qTier = params.get("tier");

  try {
    const cap = await fetch("/api/capability").then((r) => r.json() as Promise<{
      tier: string;
      themeId: string;
      allowCapabilityMutation: boolean;
    }>);
    if (cap.allowCapabilityMutation) {
      tierWrap.hidden = false;
    }
    applyThemeToDom(qTheme ?? cap.themeId);
    if (qTier && cap.allowCapabilityMutation) {
      tierEl.value = qTier;
      await postJson("/api/capability", { tier: qTier });
    } else if (qTheme) {
      await postJson("/api/capability", { themeId: qTheme });
    }
  } catch {
    if (qTheme) applyThemeToDom(qTheme);
  }
}

function lineNeedsMindSettle(line: string): boolean {
  const t = line.trim();
  return /^\/ask(\s|$)/i.test(t) || /^\/complete(\s|$)/i.test(t);
}

formEl.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const line = lineEl.value;
  lineEl.value = "";
  try {
    await postJson("/api/submit", { line });
    if (lineNeedsMindSettle(line)) await fetchFrameUntilMindSettled();
    else await fetchFrame();
  } catch (e) {
    humanMetaEl.textContent = e instanceof Error ? e.message : String(e);
  }
});

askBtn.addEventListener("click", async () => {
  const prompt = lineEl.value.trim();
  if (!prompt) {
    showToast("Type a prompt in the field first.");
    return;
  }
  try {
    await postJson("/api/ask", { prompt });
    lineEl.value = "";
    await fetchFrameUntilMindSettled();
  } catch (e) {
    humanMetaEl.textContent = e instanceof Error ? e.message : String(e);
  }
});

modeEl.addEventListener("change", async () => {
  try {
    await postJson("/api/mode", { mode: modeEl.value });
    await fetchFrame();
  } catch (e) {
    humanMetaEl.textContent = e instanceof Error ? e.message : String(e);
  }
});

themeEl.addEventListener("change", async () => {
  try {
    await postJson("/api/capability", { themeId: themeEl.value });
    applyThemeToDom(themeEl.value);
    await fetchFrame();
  } catch (e) {
    humanMetaEl.textContent = e instanceof Error ? e.message : String(e);
  }
});

tierEl.addEventListener("change", async () => {
  try {
    await postJson("/api/capability", { tier: tierEl.value });
    showToast(`tier → ${tierEl.value}`);
    await fetchFrame();
  } catch (e) {
    humanMetaEl.textContent = e instanceof Error ? e.message : String(e);
  }
});

dreamBtn.addEventListener("click", async () => {
  try {
    await postJson("/api/action", { type: "dream" });
    await fetchFrame();
  } catch (e) {
    humanMetaEl.textContent = e instanceof Error ? e.message : String(e);
  }
});

tabBtn.addEventListener("click", async () => {
  try {
    await postJson("/api/action", { type: "tab" });
    await fetchFrame();
  } catch (e) {
    humanMetaEl.textContent = e instanceof Error ? e.message : String(e);
  }
});

pauseBtn.addEventListener("click", async () => {
  const frozen = pauseBtn.textContent === "pause";
  try {
    await postJson("/api/pause", { frozen });
    await fetchFrame();
  } catch (e) {
    humanMetaEl.textContent = e instanceof Error ? e.message : String(e);
  }
});

resetBtn.addEventListener("click", async () => {
  if (
    !window.confirm(
      "Reset session? Clears memory, artifacts, tape, dream journal, mode.",
    )
  )
    return;
  try {
    await postJson("/api/reset", {});
    await fetchFrame();
  } catch (e) {
    humanMetaEl.textContent = e instanceof Error ? e.message : String(e);
  }
});

exportLink.addEventListener("click", () => {
  showToast("Downloading export JSON…");
});

function startLoop(): void {
  setInterval(() => {
    void fetchFrame();
  }, 150);
}

lineEl.addEventListener("keydown", (e) => {
  if (lineEl.value !== "") return;
  if (e.key === "Tab") {
    e.preventDefault();
    void (async () => {
      try {
        await postJson("/api/action", { type: "tab" });
        await fetchFrame();
      } catch (err) {
        humanMetaEl.textContent = err instanceof Error ? err.message : String(err);
      }
    })();
  }
  if (e.key === "d" || e.key === "D") {
    e.preventDefault();
    void (async () => {
      try {
        await postJson("/api/action", { type: "dream" });
        await fetchFrame();
      } catch (err) {
        humanMetaEl.textContent = err instanceof Error ? err.message : String(err);
      }
    })();
  }
  if (e.key === "q" || e.key === "Q") {
    e.preventDefault();
    showToast("Preview has no quit — close the tab or stop the dev server.");
  }
});

void bootstrapFromUrlAndApi().finally(() => {
  void fetchFrame();
});
startLoop();
lineEl.focus();
