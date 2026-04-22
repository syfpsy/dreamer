# Memory (implementation placeholder)

**Owns:** raw session tape, curated stores, artifacts, import/export, persistence adapters.

**Runtime stubs (TS):** `curated-store.ts` (in-memory rows), `promotion.ts` (load YAML + `evaluateAfterMemoryWrite` for pin→relic demo rule). Aligns with `contracts/schemas/memory-record.schema.json`.

**Must not:** render UI or call models directly.

Wire against `contracts/interfaces/memory-manager.interface.md`, `artifact-manager.interface.md`, `persistence.interface.md`, `import-export.interface.md`, `memory-to-symbol-mapper.interface.md`.
