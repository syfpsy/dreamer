import {
  EchoModelProvider,
  NoopModelProvider,
  OpenAiCompatModelProvider,
  type ModelProvider,
} from "./model-provider.js";

/**
 * `DREAMER_MODEL_PROVIDER=noop|echo|openai_compat` (default noop).
 */
export function createModelProviderFromEnv(): ModelProvider {
  const id = (process.env.DREAMER_MODEL_PROVIDER ?? "noop").toLowerCase();
  if (id === "echo") return new EchoModelProvider();
  if (id === "openai_compat" || id === "openai") return new OpenAiCompatModelProvider();
  return new NoopModelProvider();
}
