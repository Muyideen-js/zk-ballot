// Constraint-level tests for circuits/main.circom, run against the witness
// calculator that `ctg zk build main` compiled into .artifacts/zk/main/main_js/.
// A witness that violates any constraint cannot be computed, so no proof exists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { ZK_DIR, buildBallotInput } from "../scripts/lib/ballot.mjs";
import { commitment, nullifier, R } from "../scripts/lib/poseidon.mjs";

const require = createRequire(import.meta.url);
const jsDir = path.join(ZK_DIR, "main_js");
const built = existsSync(path.join(jsDir, "main.wasm"));
const skip = built ? false : "run `npm run zk:build` first";

// circom emits witness_calculator.js as CommonJS, but this package is
// "type": "module", so evaluate it explicitly as a CommonJS module.
function loadWitnessBuilder() {
  const module = { exports: {} };
  new Function("module", "exports", "require", readFileSync(path.join(jsDir, "witness_calculator.js"), "utf8"))(
    module,
    module.exports,
    require,
  );
  return module.exports;
}

