import assert from "node:assert/strict";
import { test } from "node:test";
import { CuratedStore } from "../memory/curated-store.js";
import { createModelProviderFromEnv } from "./model-provider-factory.js";
import { EchoModelProvider, OpenAiCompatModelProvider } from "./model-provider.js";

test("EchoModelProvider complete and stream", async () => {
  const p = new EchoModelProvider();
  const out = await p.complete!("hello");
  assert.ok(out.includes("hello"));
  const chunks: string[] = [];
  await p.completeStream!("x", {
    onChunk: (c) => {
      if (c.textDelta) chunks.push(c.textDelta);
    },
  });
  assert.ok(chunks.join("").includes("x"));
});

test("EchoModelProvider invokeTool", async () => {
  const p = new EchoModelProvider();
  const r = await p.invokeTool!("demo.tool", { a: 1 }, {
    sessionId: "s",
    store: new CuratedStore(),
  });
  assert.equal((r as { tool: string }).tool, "demo.tool");
});

test("OpenAiCompatModelProvider without API key returns setup hint", async () => {
  const prev = process.env.DREAMER_OPENAI_API_KEY;
  try {
    delete process.env.DREAMER_OPENAI_API_KEY;
    const p = new OpenAiCompatModelProvider();
    const out = await p.complete!("hello");
    assert.ok(out.includes("DREAMER_OPENAI_API_KEY"));
  } finally {
    if (prev !== undefined) process.env.DREAMER_OPENAI_API_KEY = prev;
    else delete process.env.DREAMER_OPENAI_API_KEY;
  }
});

test("createModelProviderFromEnv noop and echo", () => {
  const prev = process.env.DREAMER_MODEL_PROVIDER;
  try {
    delete process.env.DREAMER_MODEL_PROVIDER;
    assert.equal(createModelProviderFromEnv().id, "noop");
    process.env.DREAMER_MODEL_PROVIDER = "echo";
    assert.equal(createModelProviderFromEnv().id, "echo");
    process.env.DREAMER_MODEL_PROVIDER = "openai";
    assert.equal(createModelProviderFromEnv().id, "openai_compat");
  } finally {
    process.env.DREAMER_MODEL_PROVIDER = prev;
  }
});
