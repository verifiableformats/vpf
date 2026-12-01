# SDKs and runners

Programs that read, check and run plans in VPF.

## SDKs

Each SDK reads a plan, checks it with the problems of the [specification](/specification/v1/problems) and shows it in
words. Each one passes every [conformance case](/specification/v1/conformance).

| Language   | Repository                                                                   | Status       |
| ---------- | ---------------------------------------------------------------------------- | ------------ |
| Rust       | [rust-sdk](https://github.com/verifiableplanformat/rust-sdk)                 | In progress  |
| TypeScript | [typescript-sdk](https://github.com/verifiableplanformat/typescript-sdk)     | Planned      |
| Python     | [python-sdk](https://github.com/verifiableplanformat/python-sdk)             | Planned      |

## Runners

| Runner                                                    | What it is                                                         |
| --------------------------------------------------------- | ------------------------------------------------------------------ |
| [runner](https://github.com/verifiableplanformat/runner)  | The reference runner: a small program that runs plans as the specification says. Planned. |
| [Plenior](https://plenior.dev)                            | A workspace for agents that reads, checks and runs VPF plans.      |

## Add yours

A program that reads or runs VPF plans can be listed here. Show that it passes the conformance cases and open a pull
request; see [Contributing](/community/contributing).
