import assert from "node:assert/strict";
import { test } from "node:test";
import { CuratedStore } from "../memory/curated-store.js";
import { SessionTape } from "../memory/session-tape.js";
import { executeDemoCommand } from "./demo-commands.js";
import { routeInput } from "./command-route.js";

test("executeDemoCommand /reset invokes resetSession and returns standby", () => {
  const store = new CuratedStore();
  const tape = new SessionTape();
  store.add({ category: "active", content: "x", confidence: 0.5 });
  let calls = 0;
  const out = executeDemoCommand(routeInput("/reset"), {
    store,
    promotion: null,
    seedLabel: "seed",
    mode: "dreaming",
    repoRoot: ".",
    persistPath: "data/x.json",
    sessionTape: tape,
    saveState: () => "",
    loadState: () => ({ ok: false, message: "none" }),
    resetSession: () => {
      calls += 1;
      store.clear();
      tape.hydrate([]);
      tape.push("system", "session reset");
    },
  });
  assert.equal(calls, 1);
  assert.equal(out.mode, "standby");
  assert.ok(out.reply.includes("cleared"));
});

test("executeDemoCommand /reset without hook returns message", () => {
  const out = executeDemoCommand(routeInput("/reset"), {
    store: new CuratedStore(),
    promotion: null,
    seedLabel: "s",
    mode: "standby",
    repoRoot: ".",
    persistPath: "p",
    sessionTape: new SessionTape(),
    saveState: () => "",
    loadState: () => ({ ok: false, message: "n" }),
  });
  assert.ok(out.reply.includes("not available"));
});

test("executeDemoCommand /journal shows numbered tail of dream journal", () => {
  const out = executeDemoCommand(routeInput("/journal 2"), {
    store: new CuratedStore(),
    promotion: null,
    seedLabel: "seed",
    mode: "dreaming",
    repoRoot: ".",
    persistPath: "p",
    sessionTape: new SessionTape(),
    saveState: () => "",
    loadState: () => ({ ok: false, message: "n" }),
    getDreamJournal: () => ["alpha", "beta", "gamma"],
  });
  assert.ok(out.reply.includes("[2] beta"));
  assert.ok(out.reply.includes("[3] gamma"));
});

test("executeDemoCommand /ask invokes queueModelAsk", () => {
  let got = "";
  const out = executeDemoCommand(routeInput("/ask hello mind"), {
    store: new CuratedStore(),
    promotion: null,
    seedLabel: "seed",
    mode: "standby",
    repoRoot: ".",
    persistPath: "p",
    sessionTape: new SessionTape(),
    saveState: () => "",
    loadState: () => ({ ok: false, message: "n" }),
    queueModelAsk: (p) => {
      got = p;
    },
  });
  assert.equal(got, "hello mind");
  assert.ok(out.reply.includes("composing"));
});

test("executeDemoCommand /map includes theme when provided", () => {
  const out = executeDemoCommand(routeInput("/map"), {
    store: new CuratedStore(),
    promotion: null,
    seedLabel: "seed",
    mode: "standby",
    repoRoot: ".",
    persistPath: "p",
    sessionTape: new SessionTape(),
    saveState: () => "",
    loadState: () => ({ ok: false, message: "n" }),
    themeId: () => "sacred_machine",
  });
  assert.ok(out.reply.includes("COMMAND_MAP"));
  assert.ok(out.reply.includes("sacred_machine"));
});

test("executeDemoCommand /directives returns copy", () => {
  const out = executeDemoCommand(routeInput("/directives"), {
    store: new CuratedStore(),
    promotion: null,
    seedLabel: "seed",
    mode: "standby",
    repoRoot: ".",
    persistPath: "p",
    sessionTape: new SessionTape(),
    saveState: () => "",
    loadState: () => ({ ok: false, message: "n" }),
  });
  assert.ok(out.reply.includes("local-first"));
});

test("executeDemoCommand /journal empty without hook", () => {
  const out = executeDemoCommand(routeInput("/journal"), {
    store: new CuratedStore(),
    promotion: null,
    seedLabel: "seed",
    mode: "standby",
    repoRoot: ".",
    persistPath: "p",
    sessionTape: new SessionTape(),
    saveState: () => "",
    loadState: () => ({ ok: false, message: "n" }),
  });
  assert.ok(out.reply.includes("empty"));
});

test("executeDemoCommand /export full includes dream_journal when context provides it", () => {
  const out = executeDemoCommand(routeInput("/export full"), {
    store: new CuratedStore(),
    promotion: null,
    seedLabel: "seed",
    mode: "standby",
    repoRoot: ".",
    persistPath: "p",
    sessionTape: new SessionTape(),
    saveState: () => "",
    loadState: () => ({ ok: false, message: "n" }),
    getDreamJournal: () => ["line one", "line two"],
  });
  const bundle = JSON.parse(out.reply) as { dream_journal?: string[] };
  assert.deepEqual(bundle.dream_journal, ["line one", "line two"]);
});
