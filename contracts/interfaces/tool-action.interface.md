# Interface: ToolAction

**Layer:** Mind  
**Purpose:** Executable capabilities with consent, audit, and policy checks.

## Methods

- `invoke(call: ToolCall, ctx: ToolContext): Promise<ToolResult>`
- `describe(): ToolDescriptor[]`

## Invariants

- Every invocation logged to session tape with redaction rules.
- Denied tools never partially execute.
