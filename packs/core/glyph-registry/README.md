# Core glyph registry

Authoritative **family → tier → glyphs** tables for `GlyphLanguageRegistry`. Implementations load `bundle.yaml` (or split per tier) and apply substitution **within family** only.

- **T0** — ASCII-first; premium through restraint, not decoration.
- **T1** — Box-drawing and selected symbols when Unicode is reliable.

Extend with pack overlays (merge rules TBD in implementation); never randomize outside family.
