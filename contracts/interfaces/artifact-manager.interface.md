# Interface: ArtifactManager

**Layer:** Memory → Shell  
**Purpose:** Create and update **symbolic artifacts**; emit portrait binding updates.

## Methods

- `create(spec: ArtifactCreateSpec): Artifact`
- `list(): Artifact[]`
- `bindToPortrait(artifactId: string, binding: VisualBinding): void`

## Invariants

- Artifact types must be registered (module pack or core).
- Visual bindings are validated against portrait pack slot names when strict mode enabled.
