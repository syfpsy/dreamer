import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { tryLoadDotenv } from "./load-dotenv.js";

test("tryLoadDotenv merges .env when DREAMER_LOAD_DOTENV=1", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dreamer-env-"));
  fs.writeFileSync(
    path.join(dir, ".env"),
    "DREAMER_TEST_DOTENV_VAL=fromfile\n",
  );
  const prevFlag = process.env.DREAMER_LOAD_DOTENV;
  const prevVal = process.env.DREAMER_TEST_DOTENV_VAL;
  delete process.env.DREAMER_TEST_DOTENV_VAL;
  process.env.DREAMER_LOAD_DOTENV = "1";
  try {
    tryLoadDotenv(dir);
    assert.equal(process.env.DREAMER_TEST_DOTENV_VAL, "fromfile");
  } finally {
    process.env.DREAMER_LOAD_DOTENV = prevFlag;
    if (prevVal !== undefined) process.env.DREAMER_TEST_DOTENV_VAL = prevVal;
    else delete process.env.DREAMER_TEST_DOTENV_VAL;
    fs.rmSync(dir, { recursive: true });
  }
});

test("tryLoadDotenv does not override existing env", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dreamer-env-"));
  fs.writeFileSync(
    path.join(dir, ".env"),
    "DREAMER_TEST_DOTENV_KEEP=fromfile\n",
  );
  const prevFlag = process.env.DREAMER_LOAD_DOTENV;
  const prevVal = process.env.DREAMER_TEST_DOTENV_KEEP;
  process.env.DREAMER_TEST_DOTENV_KEEP = "preset";
  process.env.DREAMER_LOAD_DOTENV = "1";
  try {
    tryLoadDotenv(dir);
    assert.equal(process.env.DREAMER_TEST_DOTENV_KEEP, "preset");
  } finally {
    process.env.DREAMER_LOAD_DOTENV = prevFlag;
    if (prevVal !== undefined) process.env.DREAMER_TEST_DOTENV_KEEP = prevVal;
    else delete process.env.DREAMER_TEST_DOTENV_KEEP;
    fs.rmSync(dir, { recursive: true });
  }
});

test("tryLoadDotenv no-op when flag unset", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dreamer-env-"));
  fs.writeFileSync(path.join(dir, ".env"), "DREAMER_TEST_DOTENV_SKIP=x\n");
  const prevFlag = process.env.DREAMER_LOAD_DOTENV;
  const prevVal = process.env.DREAMER_TEST_DOTENV_SKIP;
  delete process.env.DREAMER_TEST_DOTENV_SKIP;
  delete process.env.DREAMER_LOAD_DOTENV;
  try {
    tryLoadDotenv(dir);
    assert.equal(process.env.DREAMER_TEST_DOTENV_SKIP, undefined);
  } finally {
    if (prevFlag !== undefined) process.env.DREAMER_LOAD_DOTENV = prevFlag;
    if (prevVal !== undefined) process.env.DREAMER_TEST_DOTENV_SKIP = prevVal;
    fs.rmSync(dir, { recursive: true });
  }
});
