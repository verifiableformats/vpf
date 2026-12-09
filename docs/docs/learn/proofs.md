# Proofs

A proof says how the work of a step is known to be done. It is written before the work, and there are three kinds. Any
step may carry proofs, and an agent's step must.

| `by`        | Fields                    | It passes when                                                         |
| ----------- | ------------------------- | ---------------------------------------------------------------------- |
| `algorithm` | `run`                     | The command ends with 0. What it wrote is the points against the work. |
| `algorithm` | `needs`                   | Everything named is in the folder. No model is asked.                   |
| `agent`     | `check`, `agent`, `model` | Another agent finds what `check` says true of the work. It only reads.  |
| `person`    | `ask`, `person`           | The person, or whom `person` names, approves: any one of a list.       |

A step can have one proof or a list of up to eight. They are asked in order, and all must pass.

A proof by an algorithm has `run` or `needs`, not both. When a step needs files and a command that passes, write two
proofs, the files first:

```json
"proof": [
  { "by": "algorithm", "needs": [{ "need": "files", "path": "hardware/board.kicad_sch" }] },
  { "by": "algorithm", "run": "kicad-cli sch erc --exit-code-violations hardware/board.kicad_sch" }
]
```

A person answers for their word, and a proof can still check what that word says. When a person signs a build,
prove the signature with the command that checks it, not only that a file is there:

```json
{ "id": "sign", "do": "Sign the build and write release/build.tar.gz.sig.", "by": "person", "person": "release-lead",
  "proof": [
    { "by": "algorithm", "needs": [{ "need": "files", "path": "release/build.tar.gz.sig" }] },
    { "by": "algorithm", "run": "gpg --verify release/build.tar.gz.sig release/build.tar.gz" }
  ] }
```

## Cheapest first

Put the cheapest proof first: an algorithm, then an agent, then a person. A person is then asked only about work that
already stands.

```json
"proof": [
  { "by": "algorithm", "needs": [{ "need": "files", "path": "report/report.md" }] },
  { "by": "agent", "check": "Every number in the report is the same as in report/sales.csv." },
  { "by": "person", "ask": "Is this report ready to send?" }
]
```

## Needs

A proof by an algorithm can name what the work must leave in the folder, with no command to write.

| `need`       | Fields             | It is met when                                                               |
| ------------ | ------------------ | ---------------------------------------------------------------------------- |
| `files`      | `path`, `at_least` | At least `at_least` files (1 when absent) match `path`.                      |
| `folder`     | `path`             | The folder exists and has something in it.                                   |
| `names`      | `path`, `files`    | The file `path` names each file that matches `files`: a caption per picture.  |
| `headings`   | `path`, `headings` | The page has each heading, each with words under it.                         |
| `repository` | `path`, `branch`   | `path` is a version-control repository, on `branch` when given.              |

Every path stays inside the folder, and `*` stands for any text within a name.

## Sending work back

Refused work goes back to who did the step. When the step joins the work of earlier steps, such as an editor reading a
report three people wrote, `back_to` names the earlier steps the refusal may send it to instead. Whoever refuses picks
among them; the chosen steps are done again, then what waits on them, and the proof is asked again.

```json
"proof": { "by": "person", "person": "editor", "ask": "Is report.md right?", "back_to": ["intro", "numbers", "ending"] }
```

## Who judges

The agent that proves a step is never the agent that did it, and it only reads: it can look at the work, not change
it. It reads the folder, and also the web when its proof says `"tools": ["read", "internet"]`, so that it can open
the sources a piece of research cites. That is the second rule: who makes a piece of work may check it, and never sets its measure.

See the [specification of proofs](../../specification/v1/proofs) for every rule.
