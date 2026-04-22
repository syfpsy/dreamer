import assert from "node:assert/strict";
import { test } from "node:test";
import { advanceScheduler } from "./animation-scheduler.js";

test("advanceScheduler breath alternates and mode scales ambient", () => {
  const p = { breath_rate_hz: 0.12 };
  const a = advanceScheduler(0, "standby", p);
  const b = advanceScheduler(
    Math.floor(a.breathCycleTicks / 2) + 1,
    "standby",
    p,
  );
  assert.notEqual(a.breathShimmer, b.breathShimmer);
  const think = advanceScheduler(0, "thinking", p);
  const stand = advanceScheduler(0, "standby", p);
  assert.ok(think.ambientScale > stand.ambientScale);
});

test("advanceScheduler glitchPulse in dreaming on period boundary", () => {
  const p = { breath_rate_hz: 0.12, glitch_budget_per_hour: 2 };
  const period = Math.max(28, Math.floor(96 / Math.max(0.25, 2)));
  const no = advanceScheduler(period - 1, "dreaming", p);
  assert.equal(no.glitchPulse, false);
  const yes = advanceScheduler(period, "dreaming", p);
  assert.equal(yes.glitchPulse, true);
  assert.ok(yes.motionMeta.includes("glitch"));
  const standby = advanceScheduler(period, "standby", p);
  assert.equal(standby.glitchPulse, false);
});
