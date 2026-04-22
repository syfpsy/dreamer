/**
 * Validate selected examples against contracts/schemas (AJV 2020-12).
 * Usage: node tools/validate-examples.mjs
 */
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

const pairs = [
  ["examples/golden-scene-standby.json", "contracts/schemas/scene-snapshot.schema.json"],
  ["examples/sample-session-export.json", "contracts/schemas/demo-export-bundle.schema.json"],
];

let failed = false;

for (const [relData, relSchema] of pairs) {
  const dataPath = path.join(root, relData);
  const schemaPath = path.join(root, relSchema);
  if (!fs.existsSync(dataPath)) {
    console.warn(`skip (missing): ${relData}`);
    continue;
  }
  const rawSchema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
  const validate = ajv.compile(rawSchema);
  const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  if (!validate(data)) {
    console.error(`${relData} failed:`, validate.errors);
    failed = true;
  } else {
    console.log(`ok ${relData}`);
  }
}

if (failed) process.exit(1);
console.log("examples validation ok");
