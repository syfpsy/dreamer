# Interface: ShellFrameBundle

**Layer:** Shell (facade)  
**Purpose:** Single **immutable** input to `ShellRenderer.renderFrame`—bundles everything needed for one draw after the multi-pass pipeline.

## Shape (conceptual)

| Field | Source | Notes |
|-------|--------|--------|
| `scene` | SceneModel snapshot | Art layers only; see `scene-snapshot.schema.json`. |
| `text_ui` | TextUILayer | Prompt line, log lines, status strip, memory panel text—**legibility-first**. |
| `capability` | CapabilityDetector | Current `CapabilityProfile`. |
| `theme` | ThemeTokens | Palette + motion caps. |
| `diff` | RenderDiffEngine (optional) | Dirty cells/regions; renderer may ignore and full-draw. |
| `distortion_active` | EventDistortionEngine | Metadata for transmission styling—must not obscure input line. |
| `hybrid` | HybridGraphicsAdapter (optional) | T2-only overlay intents. |
| `frame_id` | monotonic | For debugging / dropped-frame logs. |

## Invariants

- **text_ui** is authoritative for user-visible strings; scene does not embed assistant content unless policy explicitly mirrors a line into art (discouraged for MVP).
- Bundle is **serializable** for golden tests (minus live handles)—scene + text_ui + theme + capability + frame_id.
