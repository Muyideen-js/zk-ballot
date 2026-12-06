import { test } from "node:test";
import assert from "node:assert/strict";
import { PARAMS, permute, R, commitment, nullifier, node } from "../scripts/lib/poseidon.mjs";
import { DEPTH, ZEROS, rootOf, pathOf } from "../scripts/lib/merkle.mjs";

test("Poseidon matches the hadeshash BLS12-381 known-answer vector", () => {
  const out = permute(PARAMS.knownAnswer.input.map(BigInt));
  assert.deepEqual(out.map(String), PARAMS.knownAnswer.output);
});

test("permute rejects values outside the field", () => {
  assert.throws(() => permute([R, 0n, 0n]), /not a field element/);
});

test("domain tags separate commitment and nullifier", () => {
  assert.notEqual(commitment(7n), nullifier(7n, 0n));
  assert.notEqual(nullifier(7n, 1n), nullifier(7n, 2n));
});

