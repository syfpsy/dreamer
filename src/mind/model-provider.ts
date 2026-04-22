/**
 * Swappable Mind backend — completions, streaming, tool routing (Slice-5+).
 * Wire `createModelProviderFromEnv()` in session/bootstrap; defaults stay local/offline.
 */
import type { CuratedStore } from "../memory/curated-store.js";

/** JSON-Schema-shaped parameters (OpenAI-style tools). */
export interface ToolDefinition {
  name: string;
  description: string;
  parameters?: Record<string, unknown>;
}

export interface StreamChunk {
  textDelta?: string;
  toolCall?: { id: string; name: string; argumentsJson: string };
  finishReason?: "stop" | "tool_calls" | "length";
}

export interface CompleteOptions {
  maxTokens?: number;
  signal?: AbortSignal;
  tools?: ToolDefinition[];
}

export interface ToolInvocationContext {
  /** Stable id for logging — demo uses "demo". */
  sessionId: string;
  store: CuratedStore;
}

export interface ModelProvider {
  readonly id: string;
  readonly capabilities: { streaming: boolean; tools: boolean };

  complete?(prompt: string, opts?: CompleteOptions): Promise<string>;

  completeStream?(
    prompt: string,
    opts: CompleteOptions & {
      onChunk: (chunk: StreamChunk) => void;
    },
  ): Promise<void>;

  /** Tool execution — Mind owns routing; Shell/Memory receive results via callbacks later. */
  invokeTool?(
    name: string,
    args: unknown,
    ctx: ToolInvocationContext,
  ): Promise<unknown>;
}

export class NoopModelProvider implements ModelProvider {
  readonly id = "noop";
  readonly capabilities = { streaming: false, tools: false };

  async complete(): Promise<string> {
    return "";
  }
}

/** Deterministic offline model — echoes and fake stream for UI harness tests. */
export class EchoModelProvider implements ModelProvider {
  readonly id = "echo";
  readonly capabilities = { streaming: true, tools: true };

  async complete(prompt: string): Promise<string> {
    const t = prompt.trim();
    if (!t) return "";
    return `[echo] ${t.slice(0, 2000)}`;
  }

  async completeStream(
    prompt: string,
    opts: CompleteOptions & { onChunk: (chunk: StreamChunk) => void },
  ): Promise<void> {
    const text = await this.complete(prompt);
    const words = text.split(/(\s+)/);
    for (const w of words) {
      if (opts.signal?.aborted) break;
      if (w) opts.onChunk({ textDelta: w });
    }
    opts.onChunk({ finishReason: "stop" });
  }

  async invokeTool(
    name: string,
    args: unknown,
    _ctx: ToolInvocationContext,
  ): Promise<unknown> {
    return { tool: name, args, echoed: true };
  }
}

/**
 * OpenAI-compatible Chat Completions (`/v1/chat/completions`).
 * Set `DREAMER_OPENAI_API_KEY`, `DREAMER_MODEL_PROVIDER=openai_compat`, and optionally
 * `DREAMER_OPENAI_BASE_URL` (e.g. LM Studio `http://127.0.0.1:1234/v1`), `DREAMER_OPENAI_MODEL`.
 */
export class OpenAiCompatModelProvider implements ModelProvider {
  readonly id = "openai_compat";
  readonly capabilities = { streaming: true, tools: false };

  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor() {
    const raw = process.env.DREAMER_OPENAI_BASE_URL ?? "https://api.openai.com/v1";
    this.baseUrl = raw.replace(/\/$/, "");
    this.apiKey = process.env.DREAMER_OPENAI_API_KEY ?? "";
    this.model = process.env.DREAMER_OPENAI_MODEL ?? "gpt-4o-mini";
  }

  async complete(prompt: string, opts?: CompleteOptions): Promise<string> {
    const t = prompt.trim();
    if (!t) return "";
    if (!this.apiKey.trim()) {
      return (
        "[mind] Set DREAMER_OPENAI_API_KEY and DREAMER_MODEL_PROVIDER=openai_compat " +
        "(optional: DREAMER_OPENAI_BASE_URL, DREAMER_OPENAI_MODEL)."
      );
    }
    const url = `${this.baseUrl}/chat/completions`;
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [{ role: "user", content: t }],
        max_tokens: opts?.maxTokens ?? 512,
      }),
      signal: opts?.signal,
    });
    if (!r.ok) {
      const err = await r.text();
      return `[mind] HTTP ${r.status} ${err.slice(0, 400)}`;
    }
    const j = (await r.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const out = j.choices?.[0]?.message?.content;
    return typeof out === "string" ? out.trim() : "";
  }
}
