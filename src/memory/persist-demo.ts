import fs from "node:fs";
import path from "node:path";
import type { CuratedStoreSnapshot } from "./curated-store.js";
import type { SessionTapeEvent } from "./session-tape.js";

export const DEMO_PERSIST_VERSION = "0.1.0" as const;

export interface DemoPersistPayload {
  version: typeof DEMO_PERSIST_VERSION;
  saved_at: string;
  identity_seed_label: string;
  last_mode: string;
  dream_on: boolean;
  store: CuratedStoreSnapshot;
  tape: SessionTapeEvent[];
  /** Dream-mode journal lines (optional for older saves). */
  dream_journal?: string[];
}

export function defaultDemoPersistPath(repoRoot: string): string {
  return path.join(repoRoot, "data", "dreamer-demo.json");
}

export function loadDemoPersist(filePath: string): DemoPersistPayload | null {
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as DemoPersistPayload;
    if (parsed.version !== DEMO_PERSIST_VERSION) return null;
    if (!parsed.store?.records || !parsed.store.artifactCounts) return null;
    if (!Array.isArray(parsed.tape)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDemoPersist(filePath: string, payload: DemoPersistPayload): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), "utf8");
}
