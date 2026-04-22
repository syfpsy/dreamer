import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { findRepoRoot } from "../shell/repo-root.js";
import { CuratedStore } from "../memory/curated-store.js";
import {
  evaluateAfterMemoryWrite,
  loadPromotionPolicy,
} from "../memory/promotion.js";

test("pin_to_relic emits once then stops", () => {
  const repo = findRepoRoot(import.meta.url);
  const policy = loadPromotionPolicy(
    path.join(repo, "config", "promotion-policy.example.yaml"),
  );
  const store = new CuratedStore();
  const first = store.add({
    category: "long_term_personal",
    content: "remember this",
    pinned: true,
    confidence: 0.9,
  });
  const a1 = evaluateAfterMemoryWrite(policy, store, first);
  assert.equal(a1, "relic.first_pin");
  assert.equal(store.artifactCount("relic.first_pin"), 1);
  const second = store.add({
    category: "long_term_personal",
    content: "another",
    pinned: true,
    confidence: 0.9,
  });
  const a2 = evaluateAfterMemoryWrite(policy, store, second);
  assert.equal(a2, null);
});

test("milestone_to_scar emits scar artifact", () => {
  const repo = findRepoRoot(import.meta.url);
  const policy = loadPromotionPolicy(
    path.join(repo, "config", "promotion-policy.example.yaml"),
  );
  const store = new CuratedStore();
  const rec = store.add({
    category: "relationship_narrative",
    content: "a strain worth marking",
    confidence: 0.85,
    tags: ["milestone"],
  });
  const a = evaluateAfterMemoryWrite(policy, store, rec);
  assert.equal(a, "scar.soft_strain");
  assert.equal(store.artifactCount("scar.soft_strain"), 1);
});
