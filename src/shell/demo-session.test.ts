import assert from "node:assert/strict";
import { test } from "node:test";
import { DemoSession } from "./demo-session.js";

test("DemoSession stores free text as active memory", () => {
  const s = DemoSession.create(import.meta.url, { persistEnabled: false });
  s.submitLine("hello world");
  const r = s.store.listRecent(1)[0];
  assert.ok(r);
  assert.equal(r.category, "active");
  assert.ok(r.content.includes("hello"));
});

test("DemoSession /help returns ritual reply", () => {
  const s = DemoSession.create(import.meta.url, { persistEnabled: false });
  s.submitLine("/help");
  assert.ok(s.lastReply.includes("commands") || s.lastReply.includes("/help"));
});

test("DemoSession tab and dream mutate mode", () => {
  const s = DemoSession.create(import.meta.url, { persistEnabled: false });
  s.mode = "standby";
  s.cycleModeTab();
  assert.equal(s.mode, "listening");
  s.toggleDream();
  assert.equal(s.mode, "dreaming");
});

test("DemoSession resetSession clears store and tape", () => {
  const s = DemoSession.create(import.meta.url, { persistEnabled: false });
  s.submitLine("hello");
  s.sessionTape.push("text", "x");
  s.resetSession();
  assert.equal(s.store.listRecent(5).length, 0);
  assert.equal(s.sessionTape.length, 1);
  assert.ok(s.sessionTape.tail(1)[0].detail.includes("reset"));
  assert.equal(s.mode, "standby");
  assert.equal(s.tick, 0);
  assert.equal(s.lastReply, "");
  assert.equal(s.getDreamJournal().length, 0);
});

test("DemoSession dream mode appends journal and /journal reads it", () => {
  const s = DemoSession.create(import.meta.url, { persistEnabled: false });
  s.mode = "dreaming";
  s.submitLine("liminal fragment");
  assert.equal(s.getDreamJournal().length, 1);
  assert.ok(s.getDreamJournal()[0].includes("liminal"));
  s.submitLine("/journal 5");
  assert.ok(s.lastReply.includes("[1]"));
  assert.ok(s.lastReply.includes("liminal"));
});

test("DemoSession /reset command clears session", () => {
  const s = DemoSession.create(import.meta.url, { persistEnabled: false });
  s.submitLine("stored line");
  assert.ok(s.store.listRecent(1).length > 0);
  s.submitLine("/reset");
  assert.equal(s.store.listRecent(5).length, 0);
  assert.equal(s.mode, "standby");
  assert.ok(s.lastReply.includes("cleared"));
});
