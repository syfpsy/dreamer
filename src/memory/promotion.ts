import fs from "node:fs";
import YAML from "yaml";
import type { CuratedStore } from "./curated-store.js";
import type { MemoryRecord } from "./memory-record.js";

export interface PromotionRule {
  id: string;
  when: Record<string, unknown>;
  emit_artifact_type?: string;
  max_per_profile?: number;
  portrait_zone?: string;
  cooldown_hours?: number;
  bind_companion_entity?: string;
  optional?: boolean;
}

export interface PromotionPolicyFile {
  dreamer?: { contracts_version: string };
  version?: string;
  rules: PromotionRule[];
}

export function loadPromotionPolicy(path: string): PromotionPolicyFile {
  const raw = fs.readFileSync(path, "utf8");
  return YAML.parse(raw) as PromotionPolicyFile;
}

/**
 * After a memory write, evaluate promotion rules. First matching rule wins.
 * Returns artifact type emitted or null.
 */
export function evaluateAfterMemoryWrite(
  policy: PromotionPolicyFile | null,
  store: CuratedStore,
  last: MemoryRecord,
): string | null {
  if (!policy?.rules?.length) return null;
  for (const rule of policy.rules) {
    if (!rule.emit_artifact_type) continue;

    if (rule.id === "pin_to_relic") {
      const when = rule.when;
      if (when.memory_category !== last.category) continue;
      if (when.pinned === true && !last.pinned) continue;
      if (
        typeof when.min_confidence === "number" &&
        (last.confidence ?? 0) < when.min_confidence
      ) {
        continue;
      }
      const max = rule.max_per_profile ?? 1;
      if (store.artifactCount(rule.emit_artifact_type) >= max) continue;
      if (last.pinned && last.category === when.memory_category) {
        store.addArtifact(rule.emit_artifact_type);
        return rule.emit_artifact_type;
      }
      continue;
    }

    if (rule.id === "milestone_to_scar") {
      const when = rule.when;
      if (
        typeof when.memory_category === "string" &&
        when.memory_category !== last.category
      ) {
        continue;
      }
      const tags = when.tags_contain as string[] | undefined;
      if (tags?.length) {
        const have = last.tags ?? [];
        if (!tags.some((t) => have.includes(t))) continue;
      }
      const max = rule.max_per_profile ?? 1;
      if (store.artifactCount(rule.emit_artifact_type) >= max) continue;
      store.addArtifact(rule.emit_artifact_type);
      return rule.emit_artifact_type;
    }
  }
  return null;
}
