# Interface: SessionManager

**Layer:** Cross-cutting (owned by Mind orchestration)  
**Purpose:** Session lifecycle, **append-only event tape**, correlation IDs.

## Methods

- `startSession(profileId: string): SessionState`
- `appendEvent(event: SessionEvent): void`
- `currentSession(): SessionState`
- `tail(n: number): SessionEvent[]`

## Invariants

- Session events are serializable to export format.
- Mode changes are recorded as events.
