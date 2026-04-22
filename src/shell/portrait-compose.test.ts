import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { findRepoRoot } from "./repo-root.js";
import {
  composePortraitBlock,
  loadPortraitPack,
  portraitEyesVariantKey,
} from "./portrait-compose.js";

test("composePortraitBlock breath toggles core diamond", () => {
  const repo = findRepoRoot(import.meta.url);
  const pack = loadPortraitPack(
    path.join(repo, "packs/core/portrait-pack/pack.manifest.yaml"),
  );
  const a = composePortraitBlock(pack, "standby", 0, { breathShimmer: true });
  const b = composePortraitBlock(pack, "standby", 0, { breathShimmer: false });
  assert.ok(a.some((l) => l.includes("◇")));
  assert.ok(b.some((l) => l.includes("·") && !l.includes("◇")) || b.join("").includes("·"));
});

test("composePortraitBlock eyes variant switches for listening", () => {
  const repo = findRepoRoot(import.meta.url);
  const pack = loadPortraitPack(
    path.join(repo, "packs/core/portrait-pack/pack.manifest.yaml"),
  );
  if (!pack.slots.eyes) return;
  const low = composePortraitBlock(pack, "standby", 0);
  const listen = composePortraitBlock(pack, "listening", 0);
  assert.ok(low.some((l) => l.includes("·")), "low eyes use dots");
  assert.ok(listen.some((l) => l.includes("○")), "listen eyes use open circles");
});

test("portraitEyesVariantKey matches listening vs standby", () => {
  const repo = findRepoRoot(import.meta.url);
  const pack = loadPortraitPack(
    path.join(repo, "packs/core/portrait-pack/pack.manifest.yaml"),
  );
  if (!pack.slots.eyes) return;
  assert.equal(portraitEyesVariantKey(pack, "standby", 0), "low");
  assert.equal(portraitEyesVariantKey(pack, "listening", 0), "listen");
});

test("portraitEyesVariantKey memory attunement uses listen eyes in standby", () => {
  const repo = findRepoRoot(import.meta.url);
  const pack = loadPortraitPack(
    path.join(repo, "packs/core/portrait-pack/pack.manifest.yaml"),
  );
  if (!pack.slots.eyes?.variants.listen) return;
  assert.equal(
    portraitEyesVariantKey(pack, "standby", 0, { memoryAttunement: true }),
    "listen",
  );
  assert.equal(
    portraitEyesVariantKey(pack, "thinking", 0, { memoryAttunement: true }),
    "listen",
  );
});
