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

