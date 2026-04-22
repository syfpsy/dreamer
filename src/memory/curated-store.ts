import type { MemoryCategory, MemoryRecord } from "./memory-record.js";

/** Serializable snapshot for file persistence (contracts-aligned subset). */
export interface CuratedStoreSnapshot {
  records: MemoryRecord[];
  artifactCounts: Record<string, number>;
}

/** In-memory curated store — swap for persistence adapter later. */
export class CuratedStore {
  private records: MemoryRecord[] = [];
  private artifactCounts = new Map<string, number>();

  add(record: Omit<MemoryRecord, "id" | "created_at"> & { id?: string }): MemoryRecord {
    const id = record.id ?? `mem_${Date.now().toString(36)}`;
    const row: MemoryRecord = {
      ...record,
      id,
      created_at: new Date().toISOString(),
    };
    this.records.push(row);
    return row;
  }

  listRecent(n = 5): MemoryRecord[] {
    return this.records.slice(-n).reverse();
  }

  countPinned(category: MemoryCategory): number {
    return this.records.filter((r) => r.category === category && r.pinned).length;
  }

  addArtifact(typeId: string): void {
    this.artifactCounts.set(typeId, (this.artifactCounts.get(typeId) ?? 0) + 1);
  }

  artifactCount(typeId: string): number {
    return this.artifactCounts.get(typeId) ?? 0;
  }

  listArtifacts(): { type: string; count: number }[] {
    return [...this.artifactCounts.entries()].map(([type, count]) => ({ type, count }));
  }

  snapshot(): CuratedStoreSnapshot {
    return {
      records: this.records.map((r) => ({ ...r })),
      artifactCounts: Object.fromEntries(this.artifactCounts),
    };
  }

  /** Replace all content (e.g. after load). */
  hydrate(data: CuratedStoreSnapshot): void {
    this.records = data.records.map((r) => ({ ...r }));
    this.artifactCounts = new Map(Object.entries(data.artifactCounts));
  }

  clear(): void {
    this.records = [];
    this.artifactCounts = new Map();
  }
}
