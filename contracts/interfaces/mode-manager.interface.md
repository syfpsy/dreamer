# Interface: ModeManager

**Layer:** Mind + Shell  
**Purpose:** Current mode, **valid transitions**, overlays, command visibility metadata.

## Methods

- `transition(to: ModeId, reason: string): TransitionResult`
- `current(): ModeDefinition`
- `canTransition(to: ModeId): boolean`

## Invariants

- Mode definitions loaded from data (YAML/JSON) validated by schema.
- Transition emits session event and portrait/mind hooks.
