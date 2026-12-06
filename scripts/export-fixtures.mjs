#!/usr/bin/env node
// Proves two real ballots with fixed, public test secrets and writes them as
// Rust constants for the contract tests (contracts/verifier/src/test_fixtures.rs).
// Re-run after `npm run zk:build` (new keys => old proofs no longer verify).
import { writeFileSync } from "node:fs";
import path from "node:path";
import { buildBallotInput, commitment, rootOf, ROOT_DIR } from "./lib/ballot.mjs";
import { proofBytes, proveWithCaatinga } from "./lib/proof.mjs";

// Test-only identities. Never register these on a real deployment.
const SECRETS = [101n, 202n, 303n, 404n, 505n];
const MEMBERS = SECRETS.map(commitment);
const ROOT = rootOf(MEMBERS);
const POLL_ID = 7;
const BALLOTS = [
  { name: "ALICE", secret: SECRETS[0], choice: 2 },
  { name: "BOB", secret: SECRETS[3], choice: 0 },
];

