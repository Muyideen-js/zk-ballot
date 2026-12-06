// Thin wrappers around the Caatinga CLI (`ctg invoke` / `ctg read`) plus one
// stellar-sdk path used to land a deliberately failing transaction on-ledger.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as sdk from "@stellar/stellar-sdk";
import { ROOT_DIR } from "./ballot.mjs";

// The package's main entry is the CLI itself (dist/index.js).
const CTG = fileURLToPath(import.meta.resolve("@caatinga/cli"));
export const NETWORK = process.env.CAATINGA_NETWORK ?? "testnet";

export const ERRORS = {
  0: "MalformedVerifyingKey",
  1: "AdminNotSet",
  2: "TreeFull",
  3: "NotAFieldElement",
  4: "PollExists",
  5: "PollNotFound",
  6: "PollClosed",
  7: "InvalidOptionCount",
  8: "InvalidChoice",
  9: "NullifierAlreadyUsed",
  10: "InvalidProof",
  11: "EmptyTree",
};

