# Proofs

::: warning Draft
This version may still change before it is published.
:::

A proof is one object, whose `by` says who proves:

| `by`        | Fields                    | It passes when                                                                                      |
| ----------- | ------------------------- | --------------------------------------------------------------------------------------------------- |
| `algorithm` | `run`                     | The command ends with 0. What it wrote is the points against the work.                               |
| `algorithm` | `needs`                   | Everything the needs name is in the folder ([Needs](./proofs#needs)). No model is asked.                         |
| `agent`     | `check`, `agent`, `model`, `tools` | Another agent finds what `check` says true of the work.                                     |
| `person`    | `ask`, `person`           | A person approves: the one `person` names, or the person when absent. They are asked what `ask` says, or what the step does when `ask` is absent. |

- A proof by an algorithm has exactly one of `run` and `needs`.
- A proof by an agent MUST have a `check` that is not blank. Its `agent`, when given, MUST NOT be the `agent` of its
  step. The agent that proves sees the step, its answer and the folder, and only reads: a runner MUST NOT let it
  change the folder. Its `tools` are the only kinds it may use, of `read` and `internet` ([Kinds of
  tools](./steps#kinds-of-tools)), so that it can open the sources the work cites; `read` alone when absent.
  A runner SHOULD also tell it the proofs that passed before it and the files the work changed.
- A proof by a person may have an `ask` and a `person`, written as a step's `person` is ([People](./steps#people)).
  A list of ids is approved when any of them approves.
- A proof MUST NOT carry a field of another kind of proof.
- Any proof may have `back_to`: the earlier steps its refusal may send the work back to ([Sending work back](./proofs#sending-work-back)).
- Any proof may have `when`: the one answer of an earlier step it is asked for ([A proof for one path](./proofs#a-proof-for-one-path)).

A step SHOULD list its cheapest proof first: an algorithm, then an agent, then a person, so that a person is asked
only about work that already stands.

## Sending work back

Work that a proof refuses goes back to who did its step. When one check covers the work of several earlier steps, such
as an editor who reads a report three people wrote, `back_to` lets the refusal send the work back to the one step it
is about instead:

```json
{ "id": "report", "do": "Join the parts in report.md.", "by": "algorithm",
  "run": "cat intro.md numbers.md ending.md > report.md", "after": ["intro", "numbers", "ending"],
  "proof": { "by": "person", "person": "editor", "ask": "Is report.md right?",
             "back_to": ["intro", "numbers", "ending"] } }
```

`back_to` is a list of one or more ids of steps its step waits for ([Order](./steps#order)), none twice and none that
cannot be undone ([Work that cannot be undone](./steps#work-that-cannot-be-undone)). A step done for each item
([Each item](./steps#each-item)) has no `back_to`. What happens when such a proof refuses is in
[Sending work back](./running#sending-work-back).

## A proof for one path

Some checks matter only on one path of a choice, such as a test on the Mac for work that runs there. A proof with
`when` is asked only when that answer was given:

```json
{ "id": "design", "do": "Write design.md, then answer mac or cloud.", "by": "agent", "choices": ["mac", "cloud"],
  "proof": { "by": "algorithm", "needs": [{ "need": "files", "path": "design.md" }] } },
{ "id": "build", "do": "Build it from design.md.", "by": "agent",
  "proof": [
    { "by": "algorithm", "run": "make test" },
    { "by": "person", "ask": "Does it work on the Mac?", "when": { "design": "mac" } }
  ] }
```

`when` is written as a step's `when` is ([Choices](./steps#choices)): it names one step, which MUST be the proof's own
step or a step it waits for and MUST have `choices`, and one answer, which MUST be one of them. On another path, the
proof is skipped: it is not asked, the work is not refused for it, and the record says it was skipped. A step an agent does MUST have at least one proof without `when`, so that its work
is proven on every path.

## Needs

`needs` is a list of one or more needs. Each is an object whose `need` field names the kind. Every `path` is inside
the folder: it MUST NOT be blank, start with `/` or `\`, hold a drive such as `C:`, or have a `..` part.

| `need`       | Other fields               | It is met when                                                                       |
| ------------ | -------------------------- | ------------------------------------------------------------------------------------ |
| `files`      | `path`, `at_least`         | At least `at_least` files (1 when absent, never 0) match `path`, where `*` stands for any text within a name. |
| `folder`     | `path`                     | The folder `path` exists and has something in it.                                    |
| `names`      | `path`, `files`            | The file `path` names, by its name, each file that matches the pattern `files`.      |
| `headings`   | `path`, `headings`         | The page `path` has each of `headings` (at least one, not blank), each with words under it. |
| `repository` | `path`, `branch`           | `path` is a version-control repository, on `branch` when it is given.                |
