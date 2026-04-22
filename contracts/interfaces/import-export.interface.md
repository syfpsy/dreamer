# Interface: ImportExport

**Layer:** Memory  
**Purpose:** Portable bundles for backup, migration, user data portability.

## Methods

- `exportBundle(opts: ExportOptions): ExportBundle`
- `importBundle(bundle: ExportBundle, mode: ImportMode): ImportResult`

## Invariants

- Bundle includes `contracts_version` and content hashes.
- Import never silently drops conflicts without report.
