// Voter identities and circuit inputs for the ballot circuit.
import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { R, commitment, nullifier } from "./poseidon.mjs";
import { pathOf, rootOf } from "./merkle.mjs";

export const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
/** Local, gitignored state: voter secrets never leave this folder. */
export const STATE_DIR = path.join(ROOT_DIR, ".ballot");
export const CIRCUIT_INPUT = path.join(ROOT_DIR, "circuits", "input.json");
export const ZK_DIR = path.join(ROOT_DIR, ".artifacts", "zk", "main");

/** Uniform field element: 64 random bytes reduced mod r (bias < 2^-250). */
export function randomSecret() {
  return BigInt("0x" + randomBytes(64).toString("hex")) % R;
}

