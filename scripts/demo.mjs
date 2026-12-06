#!/usr/bin/env node
// End-to-end testnet demo (and on-chain test): registers voters, opens a poll,
// casts anonymous ballots, and shows that invalid proofs are rejected by the
// deployed verifier. Exits non-zero if any expectation fails.
//
//   npm run demo                 # uses identities zk-ballot-admin / zk-ballot-relayer
//   ADMIN=me RELAYER=other npm run demo
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { R } from "./lib/poseidon.mjs";
import { rootOf } from "./lib/merkle.mjs";
import { buildBallotInput, loadOrCreateVoter, STATE_DIR } from "./lib/ballot.mjs";
import { proofBytes, proveWithCaatinga } from "./lib/proof.mjs";
import {
  contractId,
  ctg,
  invoke,
  lastValue,
  NETWORK,
  read,
  submitFailingVote,
  txHash,
} from "./lib/chain.mjs";

const ADMIN = process.env.ADMIN ?? "zk-ballot-admin";
const RELAYER = process.env.RELAYER ?? "zk-ballot-relayer";
const EXPLORER = `https://stellar.expert/explorer/${NETWORK}`;

const c = { dim: "\x1b[2m", green: "\x1b[32m", red: "\x1b[31m", bold: "\x1b[1m", cyan: "\x1b[36m", off: "\x1b[0m" };
let failures = 0;
const step = (t) => console.log(`\n${c.bold}${c.cyan}▶ ${t}${c.off}`);
const info = (t) => console.log(`  ${c.dim}${t}${c.off}`);
const pass = (t) => console.log(`  ${c.green}✔ ${t}${c.off}`);
const fail = (t) => {
  failures++;
  console.log(`  ${c.red}✖ ${t}${c.off}`);
};
const short = (v) => {
  const s = String(v);
  return s.length > 20 ? `${s.slice(0, 8)}…${s.slice(-8)}` : s;
};

function expectOk(label, res) {
  if (res.ok) {
    const h = txHash(res.output);
    pass(`${label}${h ? `  ${c.dim}${EXPLORER}/tx/${h}${c.off}` : ""}`);
  } else {
    fail(`${label} failed:\n${res.output}`);
  }
  return res;
}

function expectRejected(label, res, expected) {
  if (res.ok) return fail(`${label}: ACCEPTED, expected rejection (${expected})`);
  if (res.contractError === expected) return pass(`${label}: rejected on-chain with ${expected}`);
  fail(`${label}: rejected with ${res.contractError ?? "unknown error"}, expected ${expected}\n${res.output}`);
}

function ballotArgs(pollId, publicSignals, proof, overrides = {}) {
  const p = proofBytes(proof);
  return {
    poll_id: pollId,
    nullifier: publicSignals[0],
    choice: Number(publicSignals[3]),
    proof: { a: p.a.toString("hex"), b: p.b.toString("hex"), c: p.c.toString("hex") },
    ...overrides,
  };
}

