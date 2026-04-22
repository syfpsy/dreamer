import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Walk up from `import.meta.url` until `config/companion.defaults.yaml` exists. */
export function findRepoRoot(fromFileUrl: string): string {
  if (process.env.VERCEL === "1") {
    const cw = process.cwd();
    if (fs.existsSync(path.join(cw, "config", "companion.defaults.yaml"))) {
      return cw;
    }
  }
  let dir = path.dirname(fileURLToPath(fromFileUrl));
  for (;;) {
    const candidate = path.join(dir, "config", "companion.defaults.yaml");
    if (fs.existsSync(candidate)) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error(
        "Dreamer repo root not found (expected config/companion.defaults.yaml). Run from the cloned repo.",
      );
    }
    dir = parent;
  }
}
