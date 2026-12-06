# Threat model

zk-ballot lets a registered voter cast one vote per poll while hiding which registered voter they are. This document states what the proof and the contract guarantee, what they assume, and what they do not protect against.

## Actors and assets

| Actor | Can | Trusted for |
|---|---|---|
| **Voter** | Holds a random secret `s`; registers `commitment = H₁(s, 0)`; proves and submits ballots | Keeping `s` secret |
| **Admin** (deployer) | Registers commitments, opens/closes polls, upgrades the contract | Eligibility (one commitment per real person), not upgrading maliciously |
| **Relayer** / any account | Submits `cast_vote` transactions and pays fees | Nothing: cannot alter or forge ballots; may censor |
| **Setup operator** | Ran `ctg zk build` (Groth16 trusted setup) | Destroying the toxic waste (see below) |
| **Observer** | Reads the whole ledger and RPC traffic it can see | — |

Assets: ballot secrecy (which voter cast which vote), tally integrity (only eligible voters, at most once each, with the choice they proved), and liveness.

## What a valid proof guarantees

With Groth16 soundness, and Poseidon assumed collision-resistant and behaving like a random function, an accepted `cast_vote(poll_id, nullifier, choice, π)` implies:

1. **Membership.** The prover knows `s` such that `H₁(s, 0)` is a leaf of the Merkle tree whose root the contract stored when it created `poll_id`. The root is read from contract storage, never from the caller, so a proof against a self-built tree (the "Mallory" case in the demo) is rejected.
2. **One vote per voter per poll.** `nullifier = H₃(s, poll_id)` is fixed by `s` and the poll. The contract stores every accepted nullifier and refuses it again (`NullifierAlreadyUsed`). Groth16 proofs are malleable (a valid proof can be re-randomized into another valid proof), but the public inputs cannot change, so a re-randomized proof still carries the spent nullifier.
3. **Vote integrity.** `choice` is a constrained public input (2-bit range check in the circuit, `< num_options` in the contract). Changing it, the poll id, the nullifier or any proof point fails the pairing check (`InvalidProof`). A relayer or front-runner can only submit the ballot exactly as the voter made it.
4. **Zero knowledge.** The proof reveals nothing about `s` or the Merkle path beyond the public signals. The contract never learns the leaf index.
5. **Unlinkability.** The nullifier cannot be linked to the commitment, or to the same voter's nullifiers in other polls, without knowing `s` (domain-separated Poseidon outputs, tags 1/2/3 in the capacity lane).

### Public-input aliasing

Soroban's `Bls12381Fr::from(U256)` silently reduces values modulo `r`. Without a check, `nullifier + r` would verify as the same field element but be stored under a different key: a free double vote. `cast_vote` therefore requires `nullifier < r` (`NotAFieldElement`); `add_member` and `hash2` apply the same rule. Root, poll id and choice come from storage or `u32`s and are always canonical. Test: `rejects_nullifier_aliased_by_field_modulus`; demo step 7.

### Hash consistency

The same Poseidon instance runs in three places: the circuit, the JS client, and the contract (Soroban `poseidon_permutation` host function). A mismatch would let the on-chain tree and the proven tree diverge. All three are generated from one parameter file and checked against the reference known-answer vector (`[0,1,2]` → `0x28ce…a78a, 0x51f3…ddc4, 0x3b2b…f79a`). The contract test `on_chain_tree_root_matches_circuit_and_js` and the demo's root comparison check that they agree end to end.

