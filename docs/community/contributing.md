# Contributing

VPF is developed in the open, in the [verifiableplanformat](https://github.com/verifiableplanformat) organization on
GitHub. Questions, problems and ideas are welcome.

## Where things live

| Repository                                                                  | What it holds                                                   |
| --------------------------------------------------------------------------- | --------------------------------------------------------------- |
| [vpf](https://github.com/verifiableplanformat/vpf)                          | The specification, JSON Schema, examples, conformance cases and this site. |
| [rust-sdk](https://github.com/verifiableplanformat/rust-sdk)                | The Rust SDK.                                                   |
| [typescript-sdk](https://github.com/verifiableplanformat/typescript-sdk)    | The TypeScript SDK.                                             |
| [python-sdk](https://github.com/verifiableplanformat/python-sdk)            | The Python SDK.                                                 |
| [runner](https://github.com/verifiableplanformat/runner)                    | The reference runner.                                           |

## How to help

- **Ask or report.** Open an issue in the repository it is about.
- **Fix the site or an example.** Open a pull request. A typo needs no issue first.
- **Change the format.** Open an issue first; see [how the format changes](/community/changes).
- **Add an implementation.** Show that it passes the conformance cases, and add it to [SDKs and runners](/docs/sdk).

## Pull requests

- Commits follow [Conventional Commits](https://www.conventionalcommits.org), such as `docs(spec): say when a run stops`.
- Each commit is signed off under the [Developer Certificate of Origin](https://developercertificate.org), with
  `git commit -s`.
- Run the checks before you push:

```sh
python3 -m pip install -r tools/requirements.txt
npm ci
npm test
```

`npm test` checks that the examples and cases match the schema, that the site's checker passes every case, that the
specification, the cases and the site name the same problems, and that the site builds with no broken link.

## Run the site

```sh
npm ci
npm run docs:dev
```
