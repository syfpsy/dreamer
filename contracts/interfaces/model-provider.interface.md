# Interface: ModelProvider

**Layer:** Mind  
**Purpose:** Swappable LLM / multi-modal core; **no** Shell imports.

## Methods

- `complete(req: CompletionRequest): Promise<CompletionResponse>`
- `stream?(req: CompletionRequest): AsyncIterable<TokenChunk>`

## Invariants

- Credentials and endpoints live in implementation config, not in packs.
- Errors surface as structured `ModelError` for recovering mode.
