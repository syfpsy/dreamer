# Mind (implementation placeholder)

**Owns:** conversation loop, routing, tools, mode orchestration, memory extraction **proposals**, module handlers.

**Runtime stubs (TS):** `command-route.ts` (`routeInput`), `demo-commands.ts` (handlers for `/help`, `/memory recent`, `/soul status`, `/pin`, `/artifacts`), `session-stub.ts` (`createSessionId`). Used by `src/shell/run-demo.ts`.

**Must not:** own ASCII layout details; emits structured events and portrait/mode intents only.

Wire against `contracts/interfaces/command-router.interface.md` (handling side), `model-provider.interface.md`, `tool-action.interface.md`, `session-manager.interface.md`, `mode-manager.interface.md`.
