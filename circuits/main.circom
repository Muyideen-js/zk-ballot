pragma circom 2.1.6;

include "lib/poseidon_bls12381.circom";

// Anonymous ballot.
//
// Proves, without revealing which registered voter is casting the vote:
//   1. the prover knows `secret` whose commitment H_leaf(secret, 0) is a leaf of
//      the eligible-voter Merkle tree with root `root`;
//   2. `nullifier` = H_nullifier(secret, pollId), so the same voter always gets
//      the same nullifier in a poll (double votes are detectable) but nullifiers
//      in different polls cannot be linked to each other or to the commitment;
//   3. `choice` fits in CHOICE_BITS bits, and it is bound to this proof: changing
//      it invalidates the proof.
//
// Public signals, in snarkjs order: [nullifier, root, pollId, choice].
// Private: secret, pathElements[DEPTH], pathIndices[DEPTH].

