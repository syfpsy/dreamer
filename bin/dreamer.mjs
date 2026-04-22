#!/usr/bin/env node
/**
 * CLI entry: `dreamer` → interactive shell demo (same as `npm run demo`).
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const tsxCli = path.join(root, "node_modules", "tsx", "dist", "cli.mjs");
const runDemo = path.join(root, "src", "shell", "run-demo.ts");

const child = spawn(process.execPath, [tsxCli, runDemo], {
  cwd: root,
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
