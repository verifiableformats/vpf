# Steps

A plan is a list of steps. Each step says what to do and who does it, and what proves it where that matters. Unless it
says otherwise, a step waits for the one written before it.

```json
{ "id": "report", "do": "Write report/report.md from report/sales.csv.", "by": "agent", "proof": { "by": "agent", "check": "Every number matches report/sales.csv." } }
```

- `id` is how other steps name it: small letters, digits and `-`, at most 24.
- `do` says what to do, in words. Whoever does the step is also told the plan's `wish`.
- `by` says who does it.

## Who does a step

| `by`        | The work                                                   | Its proof                                         |
| ----------- | ---------------------------------------------------------- | ------------------------------------------------- |
| `agent`     | An agent does what `do` says.                              | Required. An agent does not set its own measure.  |
| `algorithm` | The command in `run`. It did its work when it ended with 0. | The command itself, and any proofs you add.        |
| `person`    | A person is asked what `do` says and answers.              | Optional. A person answers for their word.        |
| `plan`      | Another plan, named in `plan`, runs as this step.          | Optional. Its own steps carry its proofs.         |

A person's step goes to whoever asked for the run, unless `person` gives it to someone else: an id such as
`"dra-lucia"`, or a list of ids, such as `["carlos", "marta"]`, who deliver one answer together. The id can come from
before: `"person": "{{item}}"` in a step with `for_each` gives each item to the person it names, so every guest confirms
for themselves. A plan's step gives the other plan its `asked` as `{{asked}}`, or its `do` when there is no `asked`, and gets back
the answer of that plan's last step, as a function does. `"asked": "{{pick}}"` gives the onboarding plan the new
colleague's name, where `do` would give it the whole sentence.

A plan run as a step sees only the folder and what it is asked: it does not see what a plan beside it decided. When
the announcement must follow a fix the site plan made, the launch plan passes that answer down in `asked`, and the
announcement's checks can name it:

```json
{ "id": "announce", "do": "Announce the beta.", "by": "plan", "plan": "announcement", "after": ["site"],
  "asked": { "notes": "release/notes.md", "page": "{{site}}" } }
```

An agent's step may name the agent (`agent`), the model (`model`) and the only kinds of tools it may use (`tools`:
`read`, `write`, `commands`, `internet`, `screen`). Give an agent only the tools the step needs.

## An agent behind a command

A command that fails can get help. With `"on_fail": "agent"`, an agent is given what the command wrote, fixes what
stands in its way, and then the same command runs again as the proof of the agent's work.

```json
{ "id": "tests", "do": "Run the whole test suite.", "by": "algorithm", "run": "make test", "on_fail": "agent" }
```

## At the same time

`after` lists the steps a step waits for. Steps that do not wait for each other run at the same time, and a step that
waits for several starts the moment the last of them is done.

```json
{ "id": "site",   "do": "Build the pages.", "by": "person", "person": "web-team", "after": ["brief"] },
{ "id": "api",    "do": "Build the API.",   "by": "person", "person": "api-team", "after": ["brief"] },
{ "id": "terms",  "do": "Write the terms.", "by": "person", "person": "legal",    "after": ["brief"] },
{ "id": "launch", "do": "Launch the site.", "by": "person", "after": ["site", "api"] }
```

Here the site launches as soon as the pages and the API are ready, whether or not the terms are.

## Deadlines

`deadline` says when a step must be done: a date with its offset, such as `"2027-01-15T18:00-03:00"`, or a duration
from when the step starts, such as `"P7D"` or `"PT48H"`. When it passes, the person who asked for the run decides
whether to wait more, go on without the step, or stop. A step with no deadline takes as long as it takes.

- Write a date with the offset of the people it is for: `-03:00` in São Paulo. `Z` means UTC, three hours later there.
- A duration counts weeks, days, hours, minutes and seconds (`P2W`, `P30D`, `PT2H`), never years or months, since their
  length varies.

## Not before

`not_before` holds a step back, written as a deadline is. A date is the soonest it may start, for what is booked: the
mason comes on the 10th. A duration is a wait after the steps it waits for: concrete cures for a week before the walls
go up.

```json
{ "id": "slab",  "do": "Pour the slab.", "by": "person", "person": "mason" },
{ "id": "walls", "do": "Raise the walls of the second floor.", "by": "person", "person": "mason",
  "not_before": "P7D", "deadline": "P15D" }
```

If the slab is late, the walls move with it. That is why a plan used again, for the next building, should wait with
durations, and keep dates for what is already booked. Each day, the steps that may start are those whose steps are
done and whose time has come.

## Plans that grow

Much work is found as it goes. Write the steps known now: a plan may change while it runs. The new version must pass
the check, and the person who asked approves it; an agent may propose one, never approve it. Steps already done stay
as they were, and the steps not started may change, be added or be left out. To do better next time, change the
plan's file: each run keeps the version it followed.

## Choices

A step can answer with one of its `choices`, and the steps after it can be for one answer, with `when`. Its one key is
the id of the deciding step, and its value one of that step's choices:

```json
{ "id": "kind",       "do": "Employee or contractor?", "by": "person", "person": "finance", "choices": ["employee", "contractor"] },
{ "id": "employee",   "do": "Write the contract.",     "by": "person", "person": "dra-lucia", "when": { "kind": "employee" } },
{ "id": "contractor", "do": "Fill the agreement.",     "by": "algorithm", "run": "fill-agreement", "when": { "kind": "contractor" } }
```

Only the path of the answer given is done; the steps of the other path are skipped.

## Each item

`for_each` does a step once for each item of an earlier answer, a JSON list or one item per line, all at the same
time, each proven on its own:

```json
{ "id": "pages",     "do": "List the help pages, one per line.", "by": "algorithm", "run": "ls help/en" },
{ "id": "translate", "do": "Translate help/en/{{item}} to help/es/{{item}}.", "by": "agent", "for_each": "pages",
  "proof": { "by": "algorithm", "needs": [{ "need": "files", "path": "help/es/{{item}}" }] } }
```

When each item of the list has several things to say, write the list as JSON objects and name a field with
`{{item.field}}`. Here `languages.json` holds `[{ "lang": "pt", "reviewer": "ana" }, { "lang": "es", "reviewer": "luis" }]`,
and each translation goes to its own reviewer:

```json
{ "id": "languages", "do": "List the languages and their reviewers.", "by": "algorithm", "run": "cat languages.json" },
{ "id": "translate", "do": "Translate manual/en.md to manual/{{item.lang}}.md.", "by": "agent", "for_each": "languages",
  "proof": [{ "by": "algorithm", "needs": [{ "need": "files", "path": "manual/{{item.lang}}.md" }] },
            { "by": "person", "person": "{{item.reviewer}}", "ask": "Is manual/{{item.lang}}.md right?" }] }
```

## Sending work back

Work that a proof refuses goes back to whoever did it, with the reasons, and is proven again. So a test that must send
work back belongs in the proof of that work, not in a step after it: a command in a later step that fails only runs again, and
sends nothing back to who built it.

```json
{ "id": "assembly", "do": "Assemble the machine from the parts set aside.", "by": "person",
  "person": ["frame-team", "electric-team"],
  "proof": [{ "by": "algorithm", "run": "filler-test --cycles 100" },
            { "by": "person", "person": "quality", "ask": "Does the machine pass inspection?" }] }
```

When the work joins what several earlier steps made, `back_to` on the proof lets a refusal name the step to redo. Here
the test prints the station at fault on its first line. That station does its work again, then the assembly is done
again and tested, and the other stations keep theirs:

```json
{ "id": "assembly", "do": "Assemble the machine from the three stations' parts.", "by": "person",
  "person": "assembly-team", "after": ["frame", "electric", "filling"],
  "proof": { "by": "algorithm", "run": "filler-test --cycles 100", "back_to": ["frame", "electric", "filling"] } }
```

## Naming what came before

A text of a step can use the answer of an earlier step, `{{id}}`, a field of an answer in JSON, `{{id.field}}`, what
the run was started with, `{{asked}}`, or in a step with `for_each`, the item, `{{item}}`, or a field of it,
`{{item.field}}`.

```json
{ "id": "welcome", "do": "Write onboarding/welcome.md for {{asked}}.", "by": "agent", "proof": { "by": "person" } }
```

A step's work may only name steps it waits for. Its proofs come after the work, so they may also name the step itself.

See the [specification of steps](../../specification/v1/steps) for every rule.
