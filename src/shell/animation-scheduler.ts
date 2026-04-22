/**
 * Motion budgets + hierarchy (Slice-1): ambient scale by mode, breath phase for portrait shimmer.
 * Aligns with contracts/interfaces/animation-scheduler.interface.md (minimal).
 */

export interface PortraitPersonality {
  breath_rate_hz?: number;
  eye_flicker_per_minute_max?: number;
  glitch_budget_per_hour?: number;
}

export interface SchedulerFrame {
  /** Multiply ambient density (motion hierarchy: field > portrait center). */
  ambientScale: number;
  /** Half-period shimmer for core / micro-motion. */
  breathShimmer: boolean;
  /** Ticks per full breath cycle at ~150ms tick rate. */
  breathCycleTicks: number;
  /** Rare Industrial Ghost pulse — corrupt one ambient cell (dreaming + budget). */
  glitchPulse: boolean;
  /** Compact debug / meta strip */
  motionMeta: string;
}

const DEFAULT_BREATH_HZ = 0.12;

const MODE_AMBIENT: Record<string, number> = {
  standby: 0.82,
  listening: 0.95,
  thinking: 1.12,
  dreaming: 1.08,
  recovering: 0.88,
  focused: 1.0,
};

/**
 * @param tick — monotonic frame counter (e.g. interval steps)
 * @param tickSeconds — optional: if tick is not time-based, pass dt accumulation elsewhere; here we assume ~150ms per tick for breath period.
 */
export function advanceScheduler(
  tick: number,
  mode: string,
  personality: PortraitPersonality | undefined,
  /** Seconds per tick (demo default 0.15) */
  tickSeconds = 0.15,
): SchedulerFrame {
  const breathHz = personality?.breath_rate_hz ?? DEFAULT_BREATH_HZ;
  const periodSec = 1 / Math.max(0.02, breathHz);
  const breathCycleTicks = Math.max(16, Math.round(periodSec / tickSeconds));
  const half = Math.max(8, Math.floor(breathCycleTicks / 2));
  const breathShimmer = Math.floor(tick / half) % 2 === 0;
  const ambientScale = MODE_AMBIENT[mode] ?? 1.0;

  const budget = personality?.glitch_budget_per_hour ?? 2;
  const glitchPeriod = Math.max(28, Math.floor(96 / Math.max(0.25, budget)));
  const glitchPulse =
    mode === "dreaming" &&
    tick > 0 &&
    glitchPeriod > 0 &&
    tick % glitchPeriod === 0;

  let motionMeta = `breath ${breathShimmer ? "~" : "·"} ${breathCycleTicks}tk`;
  if (glitchPulse) motionMeta += " · glitch";

  return {
    ambientScale,
    breathShimmer,
    breathCycleTicks,
    glitchPulse,
    motionMeta,
  };
}
