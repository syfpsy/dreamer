# Randomness rules (artistic + deterministic)

Randomness is **always constrained**. No decorative gibberish.

## RNG composition

Effective seed:

```
H( identity_seed || session_salt || region_id || mood_key || time_bucket )
```

- **identity_seed** — stable companion fingerprint; keeps ambient field recognizable.
- **session_salt** — rotates per session to prevent stale repetition without chaos.
- **region_id** — shell region (`ambient`, `portrait_halo`, `log_margin`, …) caps density independently.
- **mood_key** — derived from mode + emotional tone policy (not free-form LLM mood).
- **time_bucket** — coarse clock bucket (e.g. 5-minute) for slow drift, not per-frame noise.

## Layers of randomness

These four categories match **`PROCEDURAL_ANIMATION.md` §5** (authoring discipline):

| Layer | What varies | What stays fixed |
|-------|-------------|------------------|
| **Seeded identity** | Field fingerprint, orbit paths, glyph alternation tables, blink personality | Silhouette readability |
| **State-based** | Breath phase, micro-motion triggers, mode density & softness | Slot layout, icon |
| **Region-based** | Density, allowed glyph families per shell region | Global budgets |
| **Time-based** | Rare event eligibility, slow non-uniform phase | Hourly/day caps |

## Outputs must pass checks

1. **Readability** — structural glyphs never fully overwritten.
2. **Density** — under mode + region caps.
3. **Purpose** — each token maps to breath | load | decay | ritual (tagged).
4. **Audit** — rare events log `cause` for debug (see transmission distortion).

Dream mode adds **extra** filters: dream lines require `dream` RNG channel separate from ambient.
