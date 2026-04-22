export type RouteResult =
  | { kind: "command"; domain: string; args: string[]; raw: string }
  | { kind: "text"; body: string };

/** First-pass ritual router — aligns with COMMAND_MAP.md domains. */
export function routeInput(line: string): RouteResult {
  const trimmed = line.trim();
  if (!trimmed.startsWith("/")) {
    return { kind: "text", body: trimmed };
  }
  const parts = trimmed.slice(1).split(/\s+/).filter(Boolean);
  const domain = parts[0] ?? "";
  const args = parts.slice(1);
  return { kind: "command", domain, args, raw: trimmed };
}
