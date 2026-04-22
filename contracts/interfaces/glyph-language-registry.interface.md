# Interface: GlyphLanguageRegistry

**Layer:** Shell (data-driven core)  
**Purpose:** Map **semantic families** to allowed codepoints / fallbacks per **CapabilityProfile** tier so substitution and animation stay **within family**.

## Methods

- `resolve(family: GlyphFamily, tier: Tier, ch: string): ResolvedGlyph`
- `alternates(family: GlyphFamily, tier: Tier): string[]`
- `animateWithinFamily(family: GlyphFamily, step: AnimationStep): string` — pick next glyph for micro-motion tables

## Families

`structural` | `soft_signal` | `dense_pressure` | `decay` | `symbolic` | `text_ui` | `neutral`

## Invariants

- Never substitute across families for “variety.”
- T0 may collapse to ASCII-only with **authored** fallbacks, not random punctuation.
- Default data: [`packs/core/glyph-registry/bundle.yaml`](../../packs/core/glyph-registry/bundle.yaml) (validate with `glyph-registry-bundle.schema.json`); packs may overlay per theme.
