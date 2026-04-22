export type GlyphFamily =
  | "structural"
  | "soft_signal"
  | "dense_pressure"
  | "decay"
  | "symbolic"
  | "text_ui"
  | "neutral";

export type CapabilityTier = "T0_pure_text" | "T1_rich_unicode" | "T2_hybrid_graphics";

export type CompanionMode = "standby" | "listening" | string;

export interface SceneCell {
  ch: string;
  family: GlyphFamily;
  weight?: number;
}
