# Problems

::: warning Draft
This version may still change before it is published.
:::

A checker tells each problem with a reason that does not change, the step it is about when it is about one, and a
sentence. A reason is an id, so that any program can say it in the reader's language.

A file that is not JSON, has no `$schema` or another one, has a field this specification does not define, or has a field
of the wrong type, is not a plan. A checker MUST refuse it as a whole and SHOULD say why, with the reason
`file.invalid`.

A checker MUST find each of these problems:

| Reason                 | The problem                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `file.invalid`         | The file is not a plan: not JSON, another `$schema`, a field not defined, or a wrong type. |
| `plan.wish`            | The plan does not say what the person wishes.                                              |
| `plan.steps`           | The plan has no step, or more than 200.                                                    |
| `start.days`           | A schedule names no day of the week and no day of the month.                               |
| `start.dates`          | A day of the month is not 1 to 31, or is named twice.                                       |
| `start.time`           | A schedule's time is not `HH:MM` from `00:00` to `23:59`.                                  |
| `start.minutes`        | A run every so many minutes is set to 0.                                                   |
| `start.paths`          | A start on files names no path.                                                            |
| `start.from`           | When runs may start from is not a date and time with its offset.                           |
| `start.until`          | When runs may start until is not a date and time with its offset, or is not after from.    |
| `limits.repeats`       | `limits.repeats` is not 1 to 100.                                                          |
| `limits.deadline`      | `limits.deadline` is neither a date and time with its offset nor a duration above zero.    |
| `limits.cost`          | `limits.cost` is not more than 0.                                                          |
| `limits.month`         | `limits.month` is not more than 0.                                                         |
| `step.id`              | An id is not 1 to 24 of `a` to `z`, `0` to `9` and `-`, or it is `asked` or `item`.        |
| `step.duplicate`       | Two steps have the same id.                                                                |
| `step.do`              | A step does not say what to do.                                                            |
| `step.run`             | An algorithm has no command, or a step done by someone else has one.                       |
| `step.plan`            | A step done by a plan names none, or a step done by someone else names one or says what it asks one; or what a plan's step asks is blank, an object with no field, or has a field with a blank name. |
| `step.agent`           | A step no agent does chooses an agent, a model or tools.                                   |
| `step.on_fail`         | A step that is not done by an algorithm has someone behind it.                             |
| `step.person`          | A step that is not a person's names a person, or names a blank id, no id or an id twice.   |
| `step.after`           | A step waits for a step that is not written before it, or names one twice.                 |
| `step.deadline`        | A deadline is neither a date and time with its offset nor a duration above zero.           |
| `step.not_before`      | `not_before` is neither a date and time with its offset nor a duration above zero, or is a date not before its deadline date. |
| `step.choices`         | A step has fewer than 2 choices, a blank one, or one twice.                                |
| `step.when`            | A step is not for one answer of a step it waits for and that has that choice.              |
| `step.for_each`        | A step is done for each item of a step it does not wait for.                               |
| `step.one_by_one`      | A step does its items one by one but is not done for each item.                            |
| `proof.missing`        | A step an agent does has no proof, or only proofs with `when`.                             |
| `proof.count`          | A step has more than 8 proofs.                                                             |
| `proof.algorithm`      | A proof by an algorithm has neither a command nor needs, or has both.                      |
| `proof.agent`          | A proof by an agent does not say what to look for.                                         |
| `proof.same_agent`     | The agent that does a step is the one that judges it.                                      |
| `proof.fields`         | A proof has a field of another kind of proof.                                              |
| `proof.tools`          | The agent that proves is given a kind of tool other than `read` and `internet`.            |
| `proof.person`         | A proof by a person names a blank id, no id or an id twice.                                |
| `proof.back_to`        | `back_to` names no step, a step twice, a step its step does not wait for or one that cannot be undone, or is in a step done for each item. |
| `proof.when`           | A proof's `when` names no step or more than one, a step that is neither its own nor one it waits for, or one with no such choice. |
| `need.path`            | A need has no path, or its path is outside the folder.                                     |
| `need.at_least`        | A need of files asks for at least 0.                                                       |
| `need.files`           | A need of names does not say which files.                                                  |
| `need.headings`        | A need of headings names no heading.                                                       |
| `reference.unknown`    | A text names something that is neither `asked` nor a step.                                 |
| `reference.not_before` | A text names its own step or a later one where it may not.                                 |
| `reference.not_waited` | A text names an earlier step that its step does not wait for.                              |
| `reference.item`       | A text names `item` in a step that is not done for each item.                              |

A checker MAY also tell problems only a runner can know, such as a named agent, model, plan or person it does not have, or a deadline that has passed, with
reasons of its own outside these families. A checker MAY tell the problems of references only once a plan has no other
problem.
