# SDKs and runners

Programs that read, check and run plans in VPF.

## SDKs

Each SDK reads a plan, checks it with the problems of the [specification](/specification/v1/problems) and shows it in
words. Each one passes every [conformance case](/specification/v1/conformance), and each comes with the same `vpf`
command: `vpf check` tells every problem of a plan, and `vpf show` says the plan in words.

| Language   | Repository and package                                                                             |
| ---------- | -------------------------------------------------------------------------------------------------- |
| Rust       | [rust-sdk](https://github.com/verifiableplanformat/rust-sdk), crate `vpf`                          |
| TypeScript | [typescript-sdk](https://github.com/verifiableplanformat/typescript-sdk), `@verifiableplanformat/vpf` |
| Python     | [python-sdk](https://github.com/verifiableplanformat/python-sdk), `verifiableplanformat`           |

Install the one for your language. Each gives the same `vpf` command:

```sh
# Rust
cargo install vpf-cli
# TypeScript, or run it once with npx -y @verifiableplanformat/vpf
npm install -g @verifiableplanformat/vpf
# Python
pip install verifiableplanformat
```

```sh
# Every problem; ends with 1 when the plan may not run
vpf check plan.vpf.json
# The plan in words: what to do, who does it and what proves it
vpf show plan.vpf.json
```

## Runners

| Runner                                                   | What it is                                                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [runner](https://github.com/verifiableplanformat/runner) | The reference runner, `vpf-run`: runs a plan in a folder as the specification says, and keeps a record of each run. |
| [Plenior](https://plenior.dev)                           | A workspace for agents that reads, checks and runs VPF plans.                                  |

The reference runner reaches agents through one command line: it gives the command the prompt and reads its answer,
so any agent can do a step or prove one. Install it from its repository, with Rust:

```sh
cargo install --git https://github.com/verifiableplanformat/runner
vpf-run plan.vpf.json --agent "your-agent-command" --asked "March"
```

## Add yours

A program that reads or runs VPF plans can be listed here. Show that it passes the conformance cases and open a pull
request; see [Contributing](/community/contributing).
