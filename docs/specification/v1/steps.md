# Steps

::: warning Draft
This version may still change before it is published.
:::

A step is one object:

| Field      | For                | Meaning                                                                                          |
| ---------- | ------------------ | ------------------------------------------------------------------------------------------------ |
| `id`       | every step         | What the other steps call it: 1 to 24 of `a` to `z`, `0` to `9` and `-`, unique in the plan, and neither `asked` nor `item`. |
| `do`       | every step         | What to do, in words. Not blank.                                                                  |
| `by`       | every step         | Who does it: `agent`, `algorithm`, `person` or `plan`.                                             |
| `proof`    | see [Proofs](./proofs) | What proves the work: one proof, or a list of 1 to 8 asked in order. All MUST pass.               |
| `after`    | any step           | The steps it waits for ([Order](./steps#order)). The step written before it when absent.           |
| `deadline` | any step           | When it must be done ([Deadlines](./file#deadlines)), counted from when it starts. None when absent. |
| `not_before` | any step         | The soonest it may start ([Order](./steps#order)): a date, or a wait written as a deadline. None when absent. |
| `choices`  | any step           | The answers it may give: 2 or more texts, none blank and none twice ([Choices](./steps#choices)).  |
| `when`     | any step           | The one answer of an earlier step it is for, as `{ "id": "answer" }` ([Choices](./steps#choices)). |
| `for_each` | any step           | An earlier step whose answer is a list: this step is done once for each item ([Each item](./steps#each-item)). |
| `one_by_one` | a step with `for_each` | `true`: its items are done one after the other, not at the same time ([Each item](./steps#each-item)). |
| `irreversible` | any step         | `true`: its work cannot be undone, so it is approved before it starts ([Work that cannot be undone](./steps#work-that-cannot-be-undone)). |
| `run`      | `algorithm` only   | The command line. Required for an algorithm.                                                      |
| `on_fail`  | `algorithm` only   | `agent`: an agent is put behind the command ([An algorithm's step](./running#an-algorithm-s-step)).                                        |
| `agent`    | `agent` only       | A named agent, from those the runner knows. Any agent the runner chooses when absent.             |
| `model`    | `agent` only       | The model the agent uses, by a name the runner knows. The runner's default when absent.            |
| `tools`    | `agent` only       | The only kinds of tools the agent may use ([Kinds of tools](./steps#kinds-of-tools)). Every kind when absent.                  |
| `person`   | `person` only      | Who does it: the id of a named person, or a list of ids ([People](./steps#people)). The person when absent. |
| `plan`     | `plan` only        | The name of another plan, which runs as this step. Required for a plan.                           |
| `asked`    | `plan` only        | What the step asks the plan it names: its `{{asked}}`. A text that is not blank, or an object of named values ([A plan's step](./running#a-plan-s-step)). The step's `do` when absent. |

## Who does a step

- `agent`: an agent is asked to do what `do` says. Its step MUST carry a proof, since an agent does not set the
  measure of its own work.
- `algorithm`: the command in `run` is the work. It did its work when it ended with the exit code 0. Its step MAY
  carry proofs; the command ending with 0 is always the first.
- `person`: a person is asked what `do` says and answers with a text. Their step MAY carry proofs.
- `plan`: another plan runs as this step ([A plan's step](./running#a-plan-s-step)), asked what `asked` says, or
  what `do` says when it is absent. Its own steps carry its proofs, and this step MAY carry more, asked when that plan
  is done. How a runner finds a plan by its name is the runner's
  own; a runner that reads plans from a folder SHOULD find the plan `name` in the file `name.vpf.json`.

Every step may carry proofs, and only an agent's step must. A person answers for their word and a command's exit code
is a fact, but an agent neither answers for its word nor gives a fact, so its work is always proven.

## People

`person` names who does a person's step, by ids the runner knows: a name, an address or an id of its own. The
specification gives an id no meaning, so that any runner can map it to the people it knows.

- One id, such as `"dra-lucia"`, gives the step to that person.
- A list of ids, such as `["carlos", "marta"]`, gives the step to all of them together. They deliver one answer, and
  the first answer any of them gives is the answer of the step. Work that each of them does apart is written as a step
  for each.
- Without `person`, the step is the person's own: whoever asked for the run.

An id MUST NOT be blank, and a list MUST name at least one id and no id twice.

An id may come from what came before, as a [reference](./steps#references): `"{{item}}"` gives each item of a list
to the person it names, and `"{{signer}}"` gives the step to the person an earlier step named.

```json
{ "id": "team",    "do": "List the people invited, one per line.", "by": "algorithm", "run": "cat team.txt" },
{ "id": "confirm", "do": "Will you come on 2027-03-10?", "by": "person", "person": "{{item}}", "for_each": "team",
  "choices": ["yes", "no"] }
```

## Order

A step starts when every step it waits for is done. Without `after`, a step waits for the step written before it,
and the first step waits for none: a plan with no `after` is done in the order written.

`after` lists the ids of the steps it waits for. Each MUST be a step written before it, named once. `after: []` waits
for none, so the step starts when the run starts. Steps that wait for none of each other run at the same time:

```json
{ "id": "site",   "do": "Build the pages.", "by": "person", "after": ["brief"] },
{ "id": "api",    "do": "Build the API.",   "by": "person", "after": ["brief"] },
{ "id": "launch", "do": "Launch the site.", "by": "person", "after": ["site", "api"] }
```

A step waits for the steps it names, and for every step those wait for, and so on. Since a step names only steps
written before it, no step waits for itself, and the order written is always an order the steps may be done in.

`not_before` holds a step back until a time, written as a deadline is ([Deadlines](./file#deadlines)). A date is the
soonest it may start. A duration is a wait counted from when the steps it waits for are done, or from when the run
starts if it waits for none. The step starts when both have come: the steps it waits for are done, and the time.

```json
{ "id": "slab",  "do": "Pour the slab.", "by": "person", "person": "mason" },
{ "id": "walls", "do": "Raise the walls of the second floor.", "by": "person", "person": "mason",
  "not_before": "P7D", "deadline": "P15D" }
```

The walls start seven days after the slab is done, as concrete needs, and must be done fifteen days after they
start. When `not_before` and `deadline` are both dates, `not_before` MUST come before the deadline.

## Choices

A step with `choices` answers with exactly one of them. A step with `when` is for one answer of an earlier step:

```json
{ "id": "kind",       "do": "Employee or contractor?", "by": "person", "choices": ["employee", "contractor"] },
{ "id": "employee",   "do": "Write the contract.",     "by": "person", "when": { "kind": "employee" } },
{ "id": "contractor", "do": "Fill the agreement.",     "by": "algorithm", "run": "fill-agreement", "when": { "kind": "contractor" } }
```

`when` names one step, which MUST be a step this step waits for and MUST have `choices`, and one answer, which MUST
be one of them. A step is done only when that step gave that answer; otherwise it is skipped
([Skipped steps](./running#skipped-steps)). Every step on a path carries the same `when`. Since a step gives one
answer, only one path is taken; when more than one thing may be true at once, it is a list, and each item is done with
`for_each`.

A proof may carry a `when` too, written the same way, for checks that only one path needs
([Proofs](./proofs#a-proof-for-one-path)).

## Each item

A step with `for_each` is done once for each item of the answer of the step it names, which MUST be a step this step
waits for. In its texts, `{{item}}` is the item it is done for. The items are done at the same time, and each one is
proven, refused and done again on its own ([Each item](./running#each-item)).

With `"one_by_one": true`, each item is done only when the one before it has passed, as when the items share a
repository or a machine that only one may use at a time. `one_by_one` MAY appear only in a step with `for_each`.

```json
{ "id": "rounds", "do": "Build the round {{item}}.", "by": "plan", "plan": "round", "for_each": "pieces",
  "one_by_one": true }
```

```json
{ "id": "pages",     "do": "List the help pages, one per line.", "by": "algorithm", "run": "ls help/en" },
{ "id": "translate", "do": "Translate help/en/{{item}} to help/es/{{item}}.", "by": "agent", "for_each": "pages",
  "proof": { "by": "algorithm", "needs": [{ "need": "files", "path": "help/es/{{item}}" }] } }
```

A list that only a command needs is better a loop in the command: `for_each` is for items that each need someone, a
proof or a place in the record of the run.

## Work that cannot be undone

Some work cannot be taken back once done: a push, a payment, a message sent, a release published. A step with
`"irreversible": true` says so:

```json
{ "id": "push", "do": "Push the tag.", "by": "algorithm", "run": "git push origin v1.0.0", "irreversible": true }
```

Before such a step's work starts, the runner asks whether to go on: the people a person's step names, or the person.
They may send the work back to the steps it waits for instead
([Work that cannot be undone](./running#work-that-cannot-be-undone)). So it needs no approval step of its own before
it. A refusal MUST NOT send work back to it ([Sending work back](./proofs#sending-work-back)), since it cannot be done
again as if it had not been.

## Kinds of tools

| Kind       | The agent may                                      |
| ---------- | -------------------------------------------------- |
| `read`     | Read the folder's files and look at them.          |
| `write`    | Write, change and remove the folder's files.       |
| `commands` | Run commands.                                      |
| `internet` | Reach the web.                                     |
| `screen`   | See and use the computer's screen, mouse and keys. |

A runner MUST NOT give an agent a tool of a kind its step does not list, when the step lists kinds. The agent that
proves a step only reads: it may have `read`, and `internet` when its proof lists it ([Proofs](./proofs)).

## References

A text of a step may name what came before it:

- `{{id}}` is the answer of the earlier step `id`.
- `{{id.field}}` is a field of that answer, when the answer is a JSON object. A field of a field is `{{id.field.field}}`.
- `{{asked}}` is what the run was started with: the person's words when asked, what the starting event carried, or,
  in a plan run as a step, that step's `asked`, or its `do` when absent ([A plan's step](./running#a-plan-s-step)).
- `{{asked.field}}` is a field of it, when it is a JSON object, as a plan's step asks with an object of named values.
- `{{item}}` is the item a step with `for_each` is done for, and `{{item.field}}` a field of it.

Spaces inside the braces are ignored. The texts that may hold references are a step's `do`, `run`, `agent`, `asked` (every text inside it, when it is an object) and
the ids of its `person`, and the `run`, `check`, `ask`, `agent` and the ids of `person` of its proofs and the paths of their
needs. `model` and `tools` never hold references: what a step may use is written in the plan. A reference in the
work of a step MUST name `asked` or a step this step waits for. A proof is asked after the work it proves, so a reference in a proof MAY also name its own step.
`{{item}}` MAY appear only in a step with `for_each`. A runner fills each reference with the text it names before the
text is used; a field that is not there, and a step that was skipped, give an empty text.
