#!/usr/bin/env node
// Extracts the Poseidon x^5 / t=3 parameters for the BLS12-381 scalar field from
// the soroban-env-host test suite (the "hadeshash" reference instance, generated
// with the Grain LFSR from the original Poseidon paper) into params/*.json.
//
// The JSON is committed, so you only need this script to audit where the
// constants came from:
//   node scripts/extract-poseidon-params.mjs <path to soroban-env-host-<ver>/src>
//
// It looks for test/poseidon/poseidon_instance_hadeshash_bls12.rs below that path.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const hostSrc = process.argv[2];
if (!hostSrc) {
  console.error("usage: node scripts/extract-poseidon-params.mjs <soroban-env-host/src>");
  process.exit(1);
}
const file = path.join(hostSrc, "test", "poseidon", "poseidon_instance_hadeshash_bls12.rs");
const src = readFileSync(file, "utf8");

