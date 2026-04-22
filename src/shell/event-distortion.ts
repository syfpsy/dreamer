/**
 * Typed transmission distortions on ritual moments (Slice-2 stub).
 * Industrial Ghost — short meta pulses, not ambient noise.
 */
export const EVENT_DISTORTION = {
  pinRelicBound: "phase slip · relic bound to shell",
  dreamEnter: "ghost envelope · dream channel",
  resetWipe: "industrial wipe · session zeroed",
} as const;

export type DistortionEventKey = keyof typeof EVENT_DISTORTION;
