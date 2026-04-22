import assert from "node:assert/strict";
import { test } from "node:test";
import { routeInput } from "./command-route.js";

test("routeInput parses commands and free text", () => {
  const r1 = routeInput("/memory recent");
  assert.equal(r1.kind, "command");
  if (r1.kind === "command") {
    assert.equal(r1.domain, "memory");
    assert.deepEqual(r1.args, ["recent"]);
  }
  const r2 = routeInput("hello");
  assert.equal(r2.kind, "text");
  if (r2.kind === "text") assert.equal(r2.body, "hello");
});
