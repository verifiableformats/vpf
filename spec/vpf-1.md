# Verifiable Plan Format, version 1

Status: draft. This version may still change before it is published.

The key words "MUST", "MUST NOT", "SHOULD", "SHOULD NOT" and "MAY" are to be read as described in
[RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) and [RFC 8174](https://www.rfc-editor.org/rfc/rfc8174) when, and
only when, they appear in capitals.

## 1. Introduction

The Verifiable Plan Format (VPF) is a file format for plans. A person or a machine writes a plan, and a program reads
it, checks it and runs it, step by step. Every step says what is wanted, who does it and what proves it is done, and
the proof is written before the work begins.

### 1.1 The principle

Every plan, written down or not, is made of three things. Together they are called VEP:

| In VEP    | What it is                    | Where it is written in VPF                          |
| --------- | ----------------------------- | --------------------------------------------------- |
| Vision    | What is wanted.               | `wish` for the whole plan, `do` for each step.      |
| Execution | Who makes it, and the making. | `by`, and the fields that belong to who does it.    |
| Proof     | What shows it was made.       | `proof`.                                            |

VEP is what a plan is. VPF is the file that writes it down, so that any program can run it.

### 1.2 The four rules

A program that runs a plan MUST keep these rules. The rest of this document says how.

1. Nothing is done without its proof.
2. The proof comes from what stood before the work: what is true of the world, what the plan said would prove it, and
   whoever gave the vision. Who makes a piece of work may check it, and never sets its measure.
3. Work that is refused goes back to who made it, with the reason.
4. Whoever gave the vision has the last word, and what they approve is the ground of their next wish.

### 1.3 Terms

- **Plan**: a file in this format.
- **Runner**: a program that runs plans.
- **Checker**: a program that tells whether a file is a plan that may run, and if not, why. A runner MUST check a plan
  before it runs it.
- **Person**: whoever asked for the run and answers for it.
- **Agent**: a program that does work from instructions in words, such as one driven by a language model.
- **Algorithm**: a command, run with no model.
- **Folder**: the directory a run works in. Every path in a plan is inside it.
- **Run**: one time a plan is done, from its first step to its end.
- **Answer**: what a step gave back: a text, and for an agent also the files it changed.
- **Points**: the reasons a proof gives when it refuses work.

## 2. The file

A plan is one JSON text ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)), encoded in UTF-8. Its name SHOULD end in
`.vpf.json`. Its JSON Schema is [`schema/vpf-1.schema.json`](../schema/vpf-1.schema.json).

The file is one object:

| Field     | Required | Meaning                                                                                   |
| --------- | -------- | ----------------------------------------------------------------------------------------- |
| `$schema` | yes      | Always the string `vpf/1`.                                                                |
| `wish`    | yes      | What the person wants, in their words. Whoever does a step is told it.                    |
| `start`   | no       | When a run starts (section 2.1). `{ "on": "asked" }` when absent.                         |
| `limits`  | no       | How far one run may go (section 2.2).                                                     |
| `steps`   | yes      | 1 to 200 steps (section 3), done in the order written.                                    |

Every object in a plan accepts only the fields this document defines. A checker MUST refuse a field it does not
define, so that a mistyped name is told and not passed over. A file whose `$schema` is not `vpf/1` is not a plan of
this version, and a checker MUST NOT read it as one.

### 2.1 Start

`start` says when a run starts. It is one object whose `on` field names the kind:

| `on`       | Other fields                    | A run starts                                                        |
| ---------- | ------------------------------- | ------------------------------------------------------------------- |
| `asked`    |                                 | When the person asks for it.                                        |
| `schedule` | `days`, `time`                  | On these days at this time of day, where the runner runs.           |
| `every`    | `minutes`                       | Every so many minutes.                                              |
| `files`    | `paths`                         | When a file of the folder that matches one of the paths changes.    |
| `request`  |                                 | When another program asks the runner, in a way the runner defines.  |

- `days` is a list of one or more of `mon`, `tue`, `wed`, `thu`, `fri`, `sat`, `sun`.
- `time` is the time of day as `HH:MM`, from `00:00` to `23:59`.
- `minutes` is a whole number of at least 1.
- `paths` is a list of paths or patterns inside the folder, where `*` stands for any text within a name. At least one
  MUST not be blank.

A runner that cannot start a run in some way MUST say so when it is given the plan, and MUST NOT run it in another way.

### 2.2 Limits

`limits` is an object with these fields, all optional:

| Field     | Default | Meaning                                                                                                  |
| --------- | ------- | -------------------------------------------------------------------------------------------------------- |
| `repeats` | 3       | How many times refused work may be done again before the person is asked whether to go on. 1 to 100.     |
| `minutes` | 60      | The longest a run may take, in minutes. 1 to 10080 (a week).                                             |
| `cost`    |         | The most one run may cost, in the currency the runner reports costs in. More than 0.                     |
| `month`   |         | The most all runs of the plan may cost together in a calendar month, in the same currency. More than 0.  |

## 3. Steps

A step is one object:

| Field     | For                | Meaning                                                                                          |
| --------- | ------------------ | ------------------------------------------------------------------------------------------------ |
| `id`      | every step         | What the other steps call it: 1 to 24 of `a` to `z`, `0` to `9` and `-`, unique in the plan, and not `asked`. |
| `do`      | every step         | What to do, in words. Not blank.                                                                  |
| `by`      | every step         | Who does it: `agent`, `algorithm`, `person` or `plan`.                                             |
| `proof`   | see section 4      | What proves the work: one proof, or a list of 1 to 8 asked in order. All MUST pass.               |
| `run`     | `algorithm` only   | The command line. Required for an algorithm.                                                      |
| `on_fail` | `algorithm` only   | `agent`: an agent is put behind the command (section 5.3).                                        |
| `agent`   | `agent` only       | A named agent, from those the runner knows. Any agent the runner chooses when absent.             |
| `model`   | `agent` only       | The model the agent uses, by a name the runner knows. The runner's default when absent.            |
| `tools`   | `agent` only       | The only kinds of tools the agent may use (section 3.2). Every kind when absent.                  |
| `plan`    | `plan` only        | The name of another plan, which runs as this step. Required for a plan.                           |

### 3.1 Who does a step

- `agent`: an agent is asked to do what `do` says. Its step MUST carry a proof, since an agent does not set the
  measure of its own work.
- `algorithm`: the command in `run` is the work. It did its work when it ended with the exit code 0. Its step MAY
  carry proofs; the command ending with 0 is always the first.
- `person`: the person is asked what `do` says and answers with a text. A person's step MUST NOT carry a proof: their
  word stands.
- `plan`: another plan runs as this step. Its own steps carry its proofs, so this step MUST NOT carry one. How a
  runner finds a plan by its name is the runner's own; a runner that reads plans from a folder SHOULD find the plan
  `name` in the file `name.vpf.json`.

### 3.2 Kinds of tools

| Kind       | The agent may                                      |
| ---------- | -------------------------------------------------- |
| `read`     | Read the folder's files and look at them.          |
| `write`    | Write, change and remove the folder's files.       |
| `commands` | Run commands.                                      |
| `internet` | Reach the web.                                     |
| `screen`   | See and use the computer's screen, mouse and keys. |

A runner MUST NOT give an agent a tool of a kind its step does not list, when the step lists kinds.

### 3.3 References

A text of a step may name what came before it:

- `{{id}}` is the answer of the earlier step `id`.
- `{{asked}}` is what the run was started with: the person's words when asked, or what the starting event carried.

Spaces inside the braces are ignored. The texts that may hold references are a step's `do` and `run`, and the `run`,
`check` and `ask` of its proofs and the paths of their needs. A reference in `do` or `run` MUST name `asked` or a step
written before the one it is in. A proof is asked after the work it proves, so a reference in a proof MAY also name
its own step. A runner fills each reference with the text it names before the text is used.

## 4. Proofs

A proof is one object, whose `by` says who proves:

| `by`        | Fields                    | It passes when                                                                                      |
| ----------- | ------------------------- | --------------------------------------------------------------------------------------------------- |
| `algorithm` | `run`                     | The command ends with 0. What it wrote is the points against the work.                               |
| `algorithm` | `needs`                   | Everything the needs name is in the folder (section 4.1). No model is asked.                         |
| `agent`     | `check`, `agent`, `model` | Another agent finds what `check` says true of the work.                                              |
| `person`    | `ask`                     | The person approves. They are asked what `ask` says, or what the step does when `ask` is absent.     |

- A proof by an algorithm has exactly one of `run` and `needs`.
- A proof by an agent MUST have a `check` that is not blank. Its `agent`, when given, MUST NOT be the `agent` of its
  step. The agent that proves sees the step, its answer and the folder, and only reads: a runner MUST NOT let it
  change the folder.
- A proof by a person may have an `ask`.
- A proof MUST NOT carry a field of another kind of proof.

A step SHOULD list its cheapest proof first: an algorithm, then an agent, then a person, so that a person is asked
only about work that already stands.

### 4.1 Needs

`needs` is a list of one or more needs. Each is an object whose `need` field names the kind. Every `path` is inside
the folder: it MUST NOT be blank, start with `/` or `\`, hold a drive such as `C:`, or have a `..` part.

| `need`       | Other fields               | It is met when                                                                       |
| ------------ | -------------------------- | ------------------------------------------------------------------------------------ |
| `files`      | `path`, `at_least`         | At least `at_least` files (1 when absent, never 0) match `path`, where `*` stands for any text within a name. |
| `folder`     | `path`                     | The folder `path` exists and has something in it.                                    |
| `names`      | `path`, `files`            | The file `path` names, by its name, each file that matches the pattern `files`.      |
| `headings`   | `path`, `headings`         | The page `path` has each of `headings` (at least one, not blank), each with words under it. |
| `repository` | `path`, `branch`           | `path` is a version-control repository, on `branch` when it is given.                |

## 5. Running a plan

### 5.1 A run

A runner MUST check a plan before it runs it, and MUST NOT run a plan with problems (section 6).

A run does the steps in the order they are written. A step starts when the step before it has passed. A step has
passed when its work is done and every one of its proofs has passed. When the last step has passed, the run is done.

Whoever does a step MUST be told the plan's `wish`. An agent MUST also be told, before it works, what will prove its
work, in the order the proofs will be asked.

### 5.2 Proofs and refused work

The proofs of a step are asked in the order written, and the first that refuses stops the others. Work that a proof
refuses goes back to who made it, with the points against it; when it is done again, every proof is asked again from
the first.

After `limits.repeats` more attempts are refused, the runner MUST ask the person whether to go on. If they say yes, the
step may be tried `limits.repeats` more times; if they say no, the run stops.

### 5.3 An algorithm's step

The command in `run` is run in the folder. When it ends with a code other than 0, the work is refused, and what it
wrote is the points.

With `on_fail: "agent"`, a refused command goes to an agent with its points. The agent fixes what stands in the
command's way, and then the same command runs again, this time as the first proof of the agent's work, followed by
the step's own proofs. Without `on_fail`, a refused command is run again as it is.

### 5.4 Limits

When a run reaches `limits.minutes` or `limits.cost`, the runner MUST stop it and tell the person why. When the runs of
a plan in a calendar month reach `limits.month`, the runner MUST NOT start another that month, and SHOULD tell the
person when four fifths of it are spent.

### 5.5 What a runner keeps

A runner SHOULD keep, for each run, what each step answered, each proof asked with its result and points, and who
decided when the person was asked. This record is what lets anyone see that each step was proven.

## 6. Problems

A checker tells each problem with a reason that does not change, the step it is about when it is about one, and a
sentence. A reason is an id, so that any program can say it in the reader's language.

A file that is not JSON, has no `$schema` or another one, has a field this document does not define, or has a field
of the wrong type, is not a plan. A checker MUST refuse it as a whole and SHOULD say why, with the reason
`file.invalid`.

A checker MUST find each of these problems:

| Reason                   | The problem                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| `file.invalid`           | The file is not a plan: not JSON, another `$schema`, a field not defined, or a wrong type.   |
| `plan.wish`              | The plan does not say what the person wishes.                                                |
| `plan.steps`             | The plan has no step, or more than 200.                                                      |
| `start.days`             | A schedule has no day.                                                                       |
| `start.time`             | A schedule's time is not `HH:MM` from `00:00` to `23:59`.                                    |
| `start.minutes`          | A run every so many minutes is set to 0.                                                     |
| `start.paths`            | A start on files names no path.                                                              |
| `limits.repeats`         | `limits.repeats` is not 1 to 100.                                                            |
| `limits.minutes`         | `limits.minutes` is not 1 to 10080.                                                          |
| `limits.cost`            | `limits.cost` is not more than 0.                                                            |
| `limits.month`           | `limits.month` is not more than 0.                                                           |
| `step.id`                | An id is not 1 to 24 of `a` to `z`, `0` to `9` and `-`, or it is `asked`.                    |
| `step.duplicate`         | Two steps have the same id.                                                                  |
| `step.do`                | A step does not say what to do.                                                              |
| `step.run`               | An algorithm has no command, or a step done by someone else has one.                         |
| `step.plan`              | A step done by a plan names none, or a step done by someone else names one.                  |
| `step.agent`             | A step no agent does chooses an agent, a model or tools.                                     |
| `step.on_fail`           | A step that is not done by an algorithm has someone behind it.                               |
| `proof.missing`          | A step an agent does has no proof.                                                           |
| `proof.misplaced`        | A step a person or another plan does carries a proof.                                        |
| `proof.count`            | A step has more than 8 proofs.                                                               |
| `proof.algorithm`        | A proof by an algorithm has neither a command nor needs, or has both.                        |
| `proof.agent`            | A proof by an agent does not say what to look for.                                           |
| `proof.same_agent`       | The agent that does a step is the one that judges it.                                        |
| `proof.fields`           | A proof has a field of another kind of proof.                                                |
| `need.path`              | A need has no path, or its path is outside the folder.                                       |
| `need.at_least`          | A need of files asks for at least 0.                                                         |
| `need.files`             | A need of names does not say which files.                                                    |
| `need.headings`          | A need of headings names no heading.                                                         |
| `reference.unknown`      | A text names something that is neither `asked` nor a step.                                   |
| `reference.not_before`   | A text names its own step or a later one where it may not.                                   |

A checker MAY also tell problems only a runner can know, such as a named agent, model or plan it does not have, with
reasons of its own outside these families. A checker MAY tell the problems of references only once a plan has no other
problem.

## 7. Versions

The `$schema` of this version is `vpf/1`. A later version that only adds optional fields or new kinds keeps the major
number and is written `vpf/1.N`; a change that makes a valid plan invalid, or changes what a valid plan means, takes a
new major number. A runner MUST refuse a major version it does not know.

## 8. Conformance

A checker conforms to this version when, for every case in [`conformance/cases.json`](../conformance/cases.json), it
accepts the valid plans and refuses the invalid ones with at least the reasons the case lists. A runner conforms when
its checker conforms and it keeps sections 1.2, 3 to 5.
