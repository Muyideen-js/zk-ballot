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

