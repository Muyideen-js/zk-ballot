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

