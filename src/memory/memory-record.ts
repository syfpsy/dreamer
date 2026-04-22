/** Aligns with contracts/schemas/memory-record.schema.json (subset for runtime). */
export type MemoryCategory =
  | "active"
  | "long_term_personal"
  | "project_task"
  | "relationship_narrative"
  | "world_system"
  | "cosmetic_state";

export interface MemoryRecord {
  id: string;
  category: MemoryCategory;
  content: string;
  created_at: string;
  pinned?: boolean;
  confidence?: number;
  tags?: string[];
}
