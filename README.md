# Verifiable Plan Format

VPF is an open file format for plans. A person or a program writes a plan, and any program can read it, check it and
run it, step by step. Every step says what is wanted, who does it and what proves it is done, and the proof is written
before the work begins.

**Status:** version 1.1 is a draft. It may still change before it is published.

## The principle: VEP

Every plan, written down or not, is made of three things:

| In VEP    | What it is                    | Where it is written in VPF                          |
| --------- | ----------------------------- | --------------------------------------------------- |
| Vision    | What is wanted.               | `wish` for the whole plan, `do` for each step.      |
| Execution | Who makes it, and the making. | `by`, and the fields that belong to who does it.    |
| Proof     | What shows it was made.       | `proof`.                                            |

A program that runs a plan keeps four rules:

1. Nothing is done without its proof.
2. The proof comes from what stood before the work. Who makes a piece of work may check it, and never sets its
   measure.
3. Work that is refused goes back to who made it, with the reason.
4. Whoever gave the vision has the last word.

## A plan

```json
{
  "$schema": "vpf/1.1",
  "wish": "The monthly sales report, sent to the team",
  "steps": [
    {
      "id": "numbers",
      "do": "Export last month's sales to report/sales.csv.",
      "by": "algorithm",
      "run": "export-sales --month last --out report/sales.csv"
    },
    {
      "id": "report",
      "do": "Write report/report.md from report/sales.csv.",
      "by": "agent",
      "proof": [
        { "by": "algorithm", "needs": [{ "need": "files", "path": "report/report.md" }] },
        { "by": "agent", "check": "Every number in the report is the same as in report/sales.csv." },
        { "by": "person", "ask": "Is this report ready to send?" }
      ]
    },
    {
      "id": "send",
      "do": "Send report/report.md to the team.",
      "by": "algorithm",
      "run": "send-mail --to team --file report/report.md"
    }
  ]
}
```

A command exports the numbers. An agent writes the report, and three proofs stand between its work and the next step:
the file must be there, another agent must find every number right, and a person must approve it.

## What is in this repository

| Path                                                       | What it is                                                                   |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [`docs/specification/v1/`](docs/specification/v1)          | The specification of version 1.1, one page per part.                         |
| [`schema/vpf-1.1.schema.json`](schema/vpf-1.1.schema.json) | The JSON Schema of a plan's shape.                                           |
| [`examples/`](examples)                                    | Plans for everyday work: reports, invoices, releases, onboarding and more.   |
| [`conformance/`](conformance)                              | Plans with the problems a checker must find, one case each.                  |
| [`docs/`](docs)                                            | The site: guides, the specification, examples and a checker.                 |
| [`docs/section.mts`](docs/section.mts)                     | How the pages appear as the VPF section of the family site.                  |
| [`docs/components/`](docs/components)                      | The checker, the editor and the other pieces the pages use.                  |
| [`skills/vpf-plans/`](skills/vpf-plans)                    | An [Agent Skill](https://agentskills.io) that teaches agents to write plans. |
| [`tools/`](tools)                                          | The tests that keep all of the above in agreement.                           |

The JSON Schema tells whether a file has the shape of a plan. Some problems only a checker finds, such as a step that
names a later one; [the problems page](docs/specification/v1/problems.md) lists them all, and every one has a conformance case.

## Checking the repository

The tests need Python 3 with `jsonschema` and Node.js 22.18 or later:

```sh
python3 -m pip install -r tools/requirements.txt
npm ci
npm test
```

They check that every example and valid case matches the schema, that the site's checker passes every conformance
case, that the specification, the cases, the site and the skill name the same problems, that every plan the skill
shows has no problem, that the pages keep the section contract of the family site, and that the pages build with no
broken link.

## The site

The pages in `docs/` are the VPF section of the family site, which shows them under `/vpf/`. They keep its section
contract: links and code snippets are relative to the page, `docs/section.mts` gives the section's tabs, sidebars
and schemas, and `docs/components/index.ts` registers the components the pages use.

The [family site](https://verifiableformats.org) builds this section, together with the other formats' sections, from a
commit of this repository that its own repository, [verifiableformats/site](https://github.com/verifiableformats/site),
pins and publishes. The old address, [verifiableplanformat.org](https://verifiableplanformat.org), keeps serving the
JSON Schema at `/schema/vpf-1.1.schema.json`, the index for language models at `/llms.txt` and the [VPF MCP
server](https://github.com/verifiableformats/mcp-server) at `/mcp`, and sends every other address to the same page under
`verifiableformats.org/vpf/`.

To preview the pages on their own, this repository also builds them with [VitePress](https://vitepress.dev) and the
configuration in `docs/.vitepress/`, which reads `docs/section.mts`. Run it locally with `npm run docs:dev`, and build
it with `npm run docs:build` into `docs/.vitepress/dist`. Dependabot proposes updates to its tools once a month.

## Implementations

- [Plenior](https://plenior.dev) reads, checks and runs VPF plans.

- [vpf-rust](https://github.com/verifiableformats/vpf-rust), [vpf-typescript](https://github.com/verifiableformats/vpf-typescript)
  and [vpf-python](https://github.com/verifiableformats/vpf-python) read, check and show plans, and pass every
  conformance case.
- [vpf-runner](https://github.com/verifiableformats/vpf-runner) is the reference runner, `vpf-run`.

## Contributing

Open an issue to discuss a change to the format before a pull request. Commits follow
[Conventional Commits](https://www.conventionalcommits.org), and each is signed off under the
[Developer Certificate of Origin](https://developercertificate.org) (`git commit -s`). Run `npm test` before you push.

## Licence

The specification, JSON Schema, examples, conformance cases, site code and tools are licensed under the
[Apache License 2.0](LICENSE). The guide text of the site may also be used under
[CC BY 4.0](LICENSE-DOCS).
