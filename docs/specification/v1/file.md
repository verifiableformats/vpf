# The file

::: warning Draft
This version may still change before it is published.
:::

A plan is one JSON text ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)), encoded in UTF-8. Its name SHOULD end in
`.vpf.json`. Its JSON Schema is [`vpf-1.1.schema.json`](https://verifiableplanformat.org/schema/vpf-1.1.schema.json), kept in the repository at [`schema/vpf-1.1.schema.json`](https://github.com/verifiableplanformat/vpf/blob/main/schema/vpf-1.1.schema.json).

The file is one object:

| Field     | Required | Meaning                                                                                   |
| --------- | -------- | ----------------------------------------------------------------------------------------- |
| `$schema` | yes      | Always the string `vpf/1.1`.                                                               |
| `wish`    | yes      | What the person wants, in their words. Whoever does a step is told it.                    |
| `start`   | no       | When a run starts ([Start](./file#start)). `{ "on": "asked" }` when absent.                         |
| `limits`  | no       | How far one run may go ([Limits](./file#limits)).                                                     |
| `steps`   | yes      | 1 to 200 steps ([Steps](./steps)), done in the order [Running](./running#a-run) gives.             |

Every object in a plan accepts only the fields this specification defines. A checker MUST refuse a field it does not
define, so that a mistyped name is told and not passed over. A file whose `$schema` is not `vpf/1.1` is not a plan of
this version, and a checker MUST NOT read it as one.

## Start

`start` says when a run starts. It is one object whose `on` field names the kind:

| `on`       | Other fields                    | A run starts                                                        |
| ---------- | ------------------------------- | ------------------------------------------------------------------- |
| `asked`    |                                 | When the person asks for it.                                        |
| `schedule` | `days`, `dates`, `time`         | On these days at this time of day, where the runner runs.           |
| `every`    | `minutes`                       | Every so many minutes.                                              |
| `files`    | `paths`                         | When a file of the folder that matches one of the paths changes.    |
| `request`  |                                 | When another program asks the runner, in a way the runner defines.  |

- `days` is a list of days of the week: `mon`, `tue`, `wed`, `thu`, `fri`, `sat`, `sun`.
- `dates` is a list of days of the month, whole numbers from 1 to 31, none twice. In a month that has no such day,
  such as 31 in April, the run starts on the month's last day, and only once.
- A schedule has `days`, `dates` or both, and names at least one day; a run starts on every day either names.
- `time` is the time of day as `HH:MM`, from `00:00` to `23:59`.
- `minutes` is a whole number of at least 1.
- `paths` is a list of paths or patterns inside the folder, where `*` stands for any text within a name. At least one
  MUST not be blank.

Any start may also have `from` and `until`, each a date and time with its offset from UTC, written as a deadline's date
is ([Deadlines](./file#deadlines)). No run starts before `from` or after `until`, however it is started; a run that
started before `until` goes on until it ends. `until` MUST come after `from`. Without them, runs start whenever the
start says.

```json
{ "on": "schedule", "dates": [1], "time": "08:00", "from": "2027-01-15T00:00-03:00", "until": "2027-06-30T23:59-03:00" }
```

A runner that cannot start a run in some way MUST say so when it is given the plan, and MUST NOT run it in another way.

## Limits

`limits` is an object with these fields, all optional:

| Field      | Default | Meaning                                                                                                  |
| ---------- | ------- | -------------------------------------------------------------------------------------------------------- |
| `repeats`  | 3       | How many refused attempts of a step there may be before the person is asked whether to go on. 1 to 100.  |
| `deadline` |         | When a run must be done ([Deadlines](./file#deadlines)), counted from when it starts. A run has no limit of time when absent. |
| `cost`     |         | The most one run may cost, in the currency the runner reports costs in. More than 0.                     |
| `month`    |         | The most all runs of the plan may cost together in a calendar month, in the same currency. More than 0.  |

A run that waits holds nothing: it is kept as a record until its next step can go on ([Waiting](./running#waiting)).
So a run may last as long as its steps take, and a plan limits its time only when it says so. What stops an agent that
goes round in circles is `repeats` and `cost`, not time.

## Deadlines

A deadline is a text in one of two forms of [ISO 8601](https://www.iso.org/iso-8601-date-and-time-format.html):

- **A date and time**, as [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339) writes it, with its offset from UTC:
  `2027-01-15T18:00:00-03:00`, `2027-01-15T18:00-03:00` or `2027-01-15T21:00Z`. The seconds may be left out. The
  date MUST exist.
- **A duration**, counted from when the step or the run starts (for `not_before`, from when the steps it waits for
  are done): `P` followed by weeks (`P2W`), or by days and a time
  (`P7D`, `PT48H`, `P1DT12H`, `PT30M`, `PT45S`). Every number is a whole number, and the duration MUST be more than
  zero. Years and months are not used, since their length varies: write days.

A plan that runs many times SHOULD use durations, since a date passes. A runner SHOULD tell the person, before a run
starts, of a date that has already passed.
