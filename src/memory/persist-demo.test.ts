import assert from "node:assert";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { CuratedStore } from "./curated-store.js";
import {
  DEMO_PERSIST_VERSION,
  loadDemoPersist,
  saveDemoPersist,
  type DemoPersistPayload,
} from "./persist-demo.js";
import { SessionTape } from "./session-tape.js";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dreamer-persist-"));
const file = path.join(tmp, "demo.json");

const store = new CuratedStore();
store.add({ category: "active", content: "hello", confidence: 0.5 });
store.addArtifact("relic.first_pin");

const tape = new SessionTape();
tape.push("text", "hello");

const payload: DemoPersistPayload = {
  version: DEMO_PERSIST_VERSION,
  saved_at: new Date().toISOString(),
  identity_seed_label: "test-seed",
  last_mode: "listening",
  dream_on: false,
  store: store.snapshot(),
  tape: tape.snapshot(),
};

saveDemoPersist(file, payload);
const loaded = loadDemoPersist(file);
assert(loaded);
assert.strictEqual(loaded.last_mode, "listening");
assert.strictEqual(loaded.store.records.length, 1);
assert.strictEqual(loaded.store.artifactCounts["relic.first_pin"], 1);
assert.strictEqual(loaded.tape.length, 1);

const store2 = new CuratedStore();
store2.hydrate(loaded.store);
assert.strictEqual(store2.listRecent(5).length, 1);
assert.strictEqual(store2.artifactCount("relic.first_pin"), 1);

console.log("persist-demo.test.ts ok");
