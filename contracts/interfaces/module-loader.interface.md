# Interface: ModuleLoader

**Layer:** Mind / bootstrap  
**Purpose:** Discover, validate, and register **module packs** and **portrait packs**.

## Methods

- `loadPack(pathOrId: string): LoadedPack`
- `loaded(): PackRegistry`

## Invariants

- Invalid manifests abort registration with diagnostics; never partial-apply.
