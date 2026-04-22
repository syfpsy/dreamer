import type { CuratedStore } from "./curated-store.js";

/** Minimal export bundle aligned with `examples/sample-session-export.json` shape. */
export interface DemoExportBundle {
  bundle_version: "0.1.0";
  dreamer: { contracts_version: "0.1.0" };
  exported_at: string;
  profile: {
    profile_id: string;
    identity: { seed_ref: string; display_name: string };
    evolution: { milestones: string[]; portrait_unlocks: string[] };
  };
  memory: {
    long_term_personal: Array<{
      id: string;
      category: string;
      content: string;
      created_at: string;
      pinned?: boolean;
    }>;
    active: Array<{
      id: string;
      category: string;
      content: string;
      created_at: string;
    }>;
  };
  artifacts: Array<{ type: string; count: number }>;
  dream_journal?: string[];
}

export function buildDemoExportBundle(
  store: CuratedStore,
  opts: { seedLabel: string; profileId?: string; dreamJournal?: string[] },
): DemoExportBundle {
  const snap = store.snapshot();
  const lt = snap.records.filter((r) => r.category === "long_term_personal");
  const active = snap.records.filter((r) => r.category === "active");
  const milestones: string[] = [];
  if (store.artifactCount("relic.first_pin") > 0) milestones.push("first_memory_pin");

  return {
    bundle_version: "0.1.0",
    dreamer: { contracts_version: "0.1.0" },
    exported_at: new Date().toISOString(),
    profile: {
      profile_id: opts.profileId ?? "prof_demo",
      identity: {
        seed_ref: `seed:${opts.seedLabel}`,
        display_name: "Dreamer",
      },
      evolution: {
        milestones,
        portrait_unlocks: milestones.length ? ["eyes.listen"] : [],
      },
    },
    memory: {
      long_term_personal: lt.map((r) => ({
        id: r.id,
        category: r.category,
        content: r.content,
        created_at: r.created_at,
        pinned: r.pinned,
      })),
      active: active.map((r) => ({
        id: r.id,
        category: r.category,
        content: r.content,
        created_at: r.created_at,
      })),
    },
    artifacts: store.listArtifacts(),
    ...(opts.dreamJournal && opts.dreamJournal.length > 0
      ? { dream_journal: opts.dreamJournal }
      : {}),
  };
}
