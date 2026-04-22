/** Minimal session envelope until SessionManager is implemented. */
export function createSessionId(): string {
  return `ses_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
