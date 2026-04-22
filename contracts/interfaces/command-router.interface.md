# Interface: CommandRouter

**Layer:** Shell → Mind boundary  
**Purpose:** Parse input, enforce **mode + permissions**, dispatch to Mind handlers or local Shell rituals.

## Methods

- `route(rawInput: string, ctx: RouteContext): RouteResult`

`RouteResult`: `command` | `freeText` | `error` with structured codes.

## Invariants

- Command registry is merged from core + module packs; conflicts fail validation at load.
- Hidden commands are not advertised in `/help` for current mode.
