import type { CapabilityTier } from "./types.js";

export interface CapabilityProfile {
  tier: CapabilityTier;
  colorDepth: "none" | "ansi_16" | "ansi_256" | "truecolor";
  unicodeLevel: "ascii" | "common_bmp" | "wide";
}

/**
 * Probe environment. Override with `DREAMER_TIER=T0_pure_text|T1_rich_unicode|T2_hybrid_graphics` for dev.
 */
export function detectCapability(): CapabilityProfile {
  const forced = process.env.DREAMER_TIER as CapabilityTier | undefined;
  if (
    forced === "T0_pure_text" ||
    forced === "T1_rich_unicode" ||
    forced === "T2_hybrid_graphics"
  ) {
    return profileForTier(forced);
  }
  // Heuristic: TTY + unicode-capable terminal often reports COLORTERM or 256 colors
  const hasColor =
    process.env.COLORTERM === "truecolor" ||
    process.env.TERM?.includes("256") === true;
  const tier: CapabilityTier =
    process.env.NO_COLOR !== undefined && process.env.NO_COLOR !== ""
      ? "T0_pure_text"
      : hasColor
        ? "T1_rich_unicode"
        : "T0_pure_text";
  return profileForTier(tier);
}

/** Pure tier → profile (for overrides and tests). */
export function capabilityProfileForTier(tier: CapabilityTier): CapabilityProfile {
  return {
    tier,
    colorDepth:
      tier === "T0_pure_text"
        ? "ansi_16"
        : tier === "T1_rich_unicode"
          ? "ansi_256"
          : "truecolor",
    unicodeLevel: tier === "T0_pure_text" ? "ascii" : "common_bmp",
  };
}

function profileForTier(tier: CapabilityTier): CapabilityProfile {
  return capabilityProfileForTier(tier);
}
