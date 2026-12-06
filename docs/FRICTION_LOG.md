# Caatinga friction log

Building zk-ballot with `@caatinga/cli` 3.14.1 on **Windows 11** (Node 24, Rust 1.96.0, Stellar CLI 30.0.1), testnet at protocol 30. Entries are in the order they happened. Severity: 🔴 blocked progress · 🟠 needed a workaround · 🟡 papercut · 🟢 went well.

## Scaffolding

**1. 🟡 `ctg zk init` cannot initialize the current (empty) folder.**
`ctg zk init --minimal` inside an empty repo fails with `No caatinga.config.ts found in the current directory. Run ctg zk init <projectName>` (and reports `CAATINGA_UNEXPECTED_ERROR` for an expected situation).
*Workaround:* from the parent folder, `ctg zk init <existing-empty-folder-name> --minimal`, which worked.
*Suggestion:* accept `ctg zk init .`, or scaffold into the current folder when it is empty.

**2. 🟡 Generated npm scripts are POSIX-only.**
The minimal template's `"deploy": "ctg deploy verifier --source ${CAATINGA_SOURCE:-alice}"` does not work in `npm run` on Windows (cmd.exe has no `${VAR:-default}`).
*Workaround:* hard-code the identity in `package.json`.
*Suggestion:* let `ctg deploy` read `CAATINGA_SOURCE` itself (as `ctg read` already does) and drop the shell expansion.

