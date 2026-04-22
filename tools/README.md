# Tools

Reserved for validation and codegen helpers (language-agnostic).

Suggested tasks:

- Validate YAML/JSON packs against `contracts/schemas/` using any JSON Schema validator (e.g. `ajv`, `python-jsonschema`, `check-jsonschema`).
- Golden tests comparing `examples/*.json` to schemas (`scene-snapshot.sample.json`, `sample-session-export.json`, `transmission-distortion.sample.json`).
- Optionally validate `packs/core/glyph-registry/bundle.yaml` against `glyph-registry-bundle.schema.json` and ambient YAML against `ambient-field-module.schema.json`.

No mandatory toolchain is prescribed at skeleton time.

**In-repo:** `npm run validate:examples` (AJV) checks `examples/golden-scene-standby.json` and `examples/sample-session-export.json` against `contracts/schemas/`.
