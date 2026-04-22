/** Append-only session event log (terminal tape) — bounded for demo. */

export interface SessionTapeEvent {
  at: string;
  kind: "command" | "text" | "system" | "dream";
  detail: string;
}

export class SessionTape {
  private events: SessionTapeEvent[] = [];
  private readonly maxEvents: number;

  constructor(maxEvents = 200) {
    this.maxEvents = maxEvents;
  }

  push(kind: SessionTapeEvent["kind"], detail: string): void {
    this.events.push({
      at: new Date().toISOString(),
      kind,
      detail,
    });
    while (this.events.length > this.maxEvents) this.events.shift();
  }

  tail(n: number): SessionTapeEvent[] {
    return this.events.slice(-Math.max(0, n));
  }

  snapshot(): SessionTapeEvent[] {
    return this.events.map((e) => ({ ...e }));
  }

  hydrate(events: SessionTapeEvent[]): void {
    this.events = events.map((e) => ({ ...e }));
  }

  get length(): number {
    return this.events.length;
  }
}
