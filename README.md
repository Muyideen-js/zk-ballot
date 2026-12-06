<div align="center">

<a href="media/zk-ballot-demo.mp4"><img src="media/cover.png" alt="zk-ballot demo film: a ballot whose voter name is redacted while the vote is stamped Counted" width="860"></a>

# zk-ballot

### Prove you can vote. Keep who you are to yourself.

Anonymous, eligibility-proven voting on **Stellar Soroban**.<br>
A Circom **Groth16** proof on **BLS12-381** shows the voter is on the list, hasn't voted yet, and chose option *k*, without revealing which voter they are.<br>
Built, deployed and verified on-chain with **[Caatinga](https://github.com/Dione-b/caatinga)**.

[![Stellar Soroban](https://img.shields.io/badge/Stellar-Soroban-1B1F3B?style=for-the-badge&logo=stellar&logoColor=white)](https://stellar.org/soroban)
[![Groth16 BLS12-381](https://img.shields.io/badge/Groth16-BLS12--381-F6C445?style=for-the-badge)](circuits/main.circom)
[![Caatinga 3.14.1](https://img.shields.io/badge/built%20with-Caatinga%203.14.1-3FA37A?style=for-the-badge)](https://github.com/Dione-b/caatinga)
[![tests](https://img.shields.io/badge/tests-36%20passing-3FA37A?style=for-the-badge)](#-tests)
[![testnet](https://img.shields.io/badge/testnet-live-8C93D9?style=for-the-badge)](https://stellar.expert/explorer/testnet/contract/CBJ7BFGQOZVIYSZSFWDAEG6QPXR2SYJUXUUTR3D7WRVFRTOQUNTF5Q3M)

**[📦 GitHub repository](https://github.com/Muyideen-js/zk-ballot)** &nbsp;|&nbsp;
**[▶ Watch the demo film (2:58)](media/zk-ballot-demo.mp4)** &nbsp;|&nbsp;
**[Live verifier](https://stellar.expert/explorer/testnet/contract/CBJ7BFGQOZVIYSZSFWDAEG6QPXR2SYJUXUUTR3D7WRVFRTOQUNTF5Q3M)** &nbsp;|&nbsp;
**[Invalid proof failing on-ledger](https://stellar.expert/explorer/testnet/tx/0ed0bd599e98c6097d86a98fe03239cb2660491a6a0ee0e2364b764a3a9b575f)** &nbsp;|&nbsp;
**[Threat model](docs/THREAT_MODEL.md)** &nbsp;|&nbsp;
**[Caatinga friction log](docs/FRICTION_LOG.md)**

<img src="media/preview.gif" alt="Animated preview: invalid ballots get stamped Rejected" width="760">

</div>

---

## The 20-second version

| You are… | You get |
|---|---|
| **A voter** | Generate a secret on your own machine, get your commitment registered, then cast a ballot with a proof. Nobody, including the contract and the admin, can tell which registered voter you are. |
| **An admin** | Register commitments, open polls, read tallies. You decide who's eligible, but you can't see who voted for what. |
| **A cheater** | Change the vote after proving, corrupt the proof, vote without being listed, vote twice, sneak in `nullifier + r`: **each of these is rejected on-chain**, by tests and by a live testnet run. |

```text
  ✔ alice's proof with choice changed 1 → 2: rejected on-chain with InvalidProof
  ✔ tampered proof (points swapped): rejected on-chain with InvalidProof
  ✔ unregistered voter (fake Merkle root): rejected on-chain with InvalidProof
  ✔ same tampered ballot forced onto the ledger: FAILED in ledger 6114321 (invokeHostFunctionTrapped)
  ✔ cast_vote(alice, choice 1) via relayer
  ✔ alice votes again (same nullifier): rejected on-chain with NullifierAlreadyUsed
  ✔ alice's nullifier + r (same field element): rejected on-chain with NotAFieldElement
  ✔ tally is [0, 2, 1]: 3 accepted ballots, every invalid one rejected
All on-chain expectations met.
```
<sub>Real output of <code>npm run demo</code> against the deployed testnet verifier (<a href="media/demo-run.log">full log</a>).</sub>

---

## Contents

- [Why this exists](#-why-this-exists)
- [How a vote travels](#-how-a-vote-travels)
- [The circuit](#-the-circuit)
- [One Poseidon, three places](#-one-poseidon-three-places)
- [The contract](#-the-contract)
- [Under the hood](#-under-the-hood)
- [Security properties](#-security-properties)
- [Design decisions](#-design-decisions)
- [Attack matrix](#-attack-matrix)
- [Live testnet evidence](#-live-testnet-evidence)
- [Anatomy of a forced on-ledger failure](#-anatomy-of-a-forced-on-ledger-failure)
- [Quickstart](#-quickstart)
- [Tests](#-tests)
- [The demo film](#-the-demo-film)
- [Repository map](#-repository-map)
- [The Caatinga workflow](#-the-caatinga-workflow)
- [Limitations](#-limitations)
- [Roadmap](#-roadmap)
- [FAQ](#-faq)
- [Glossary](#-glossary)

---

## 🗳 Why this exists

On-chain voting is transparent by default: every ballot is tied to an account, so every vote is public. Off-chain voting is private but asks you to trust whoever counts. zk-ballot gives you both properties:

- **Eligibility is enforced on-chain**: only voters in the registered set can vote.
- **Double voting is impossible**: one nullifier per voter per poll.
- **Ballot secrecy holds**: the chain learns *that* a valid voter voted and *what* they chose, never *who*.
- **Anyone can relay a ballot**: `cast_vote` needs no signature. The proof is the credential, so your wallet never touches your vote.

Typical uses: DAO and community polls, student or union elections, grant-committee votes, anonymous feedback restricted to members.

