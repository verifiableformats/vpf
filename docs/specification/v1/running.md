# Running a plan

::: warning Draft
This version may still change before it is published.
:::

## A run

A runner MUST check a plan before it runs it, and MUST NOT run a plan with problems ([Problems](./problems)).

A step starts when every step it waits for is done ([Order](./steps#order)). A step is done when it has passed or was
skipped. A step has passed when its work is done and every one of its proofs has passed. When every step is done, the
run is done.

Whoever does a step MUST be told the plan's `wish`. An agent MUST also be told, before it works, what will prove its
work, in the order the proofs will be asked. A step given to named people MUST be told to each of them.

## Proofs and refused work

The proofs of a step are asked in the order written, and the first that refuses stops the others. Work that a proof
refuses goes back to who made it, with the points against it; when it is done again, every proof is asked again from
the first. While it goes back, the steps that do not wait for it go on.

After `limits.repeats` more attempts are refused, the runner MUST ask the person whether to go on. If they say yes, the
step may be tried `limits.repeats` more times; if they say no, the run stops.

Whenever this specification says the runner asks the person, it asks whoever asked for the run, even when the step is
given to someone else: who gave the vision has the last word.

## Who, from a reference

When an `agent` or an id of `person` holds a [reference](./steps#references), the runner fills it before the step or
the proof is given to anyone. If the text it gives is empty, or names an agent or a person the runner does not know,
the runner MUST ask the person whom to give it to, or whether to stop. If the agent that judges a step is filled to the
agent that did it, the runner MUST NOT let it judge, and asks the person the same way.

## Sending work back

When a proof with `back_to` refuses, whoever refused may choose, among its `back_to`, the steps the work goes back to:
a person chooses when they refuse, an agent names them in its points, and a command names them, one id per line, at
the start of what it wrote. A step that was skipped cannot be chosen. With no step chosen, the work goes back to who
did the step, as with any proof.

The runner then does the chosen steps again, each given the points against the work, and after them every step that
waits for one of them and that the refused step waits for, in the order of the plan. Then it does the refused step
again, and asks its proofs again from the first. The steps that the refused step does not wait for keep their answers.
Each refusal counts as one attempt of the refused step toward `limits.repeats`.

## Choices

The answer of a step with `choices` MUST be one of them, once spaces at its ends are left out. A runner SHOULD offer a
person the choices to pick from, and MUST tell an agent or a command's author what they are. An answer that is not one
of them is refused, with the choices as the points.

## Skipped steps

A step with `when` is skipped when the step it names gave another answer, or was itself skipped. A skipped step is
done, with an empty answer, and is not proven. The steps that wait for it go on.

## Each item

The items of a step with `for_each` come from the answer of the step it names: the items of a JSON array, when the
answer is one, or else each line that is not blank, with the spaces at its ends left out. An item that is not a text is
written as JSON when it fills a reference.

Each item is done as the step says, with `{{item}}` filled, and the items are done at the same time. Each one is
proven, refused and done again on its own. The step has passed when every item has passed, and its answer is a JSON
array of the answers of the items, in the order of the items. With no item, the step has passed with the answer `[]`.
Before a step is done for more than 200 items, the runner MUST ask the person whether to go on.

## Deadlines

The deadline of a step counts from when it starts. When it is reached before the step has passed, the runner MUST
ask the person whether to wait until a later deadline, to go on without the step, which is then skipped, or to stop
the run.

When a run reaches `limits.deadline` or `limits.cost`, the runner MUST stop it and tell the person why. When the runs
of a plan in a calendar month reach `limits.month`, the runner MUST NOT start another that month, and SHOULD tell the
person when four fifths of it are spent.

## An algorithm's step

The command in `run` is run in the folder. When it ends with a code other than 0, the work is refused, and what it
wrote is the points. When it ends with 0, what it wrote is its answer.

With `on_fail: "agent"`, a refused command goes to an agent with its points. The agent fixes what stands in the
command's way, and then the same command runs again, this time as the first proof of the agent's work, followed by
the step's own proofs. Without `on_fail`, a refused command is run again as it is.

## A plan's step

The plan a step names is run in the same folder, so the files each makes are the other's. In it, `{{asked}}` is the
step's `do`, with its references filled, as an argument is given to a function. Its answer, as a function returns, is
the answer of its last step. The limits of the plan that called it hold over it too.

## Waiting

A step may take a moment or months. A runner SHOULD NOT hold a process, memory or a model while a step waits for a
person, a deadline or another step: it keeps the state of the run, and goes on when what it waits for comes, at once
for every step that waited for it. A runner SHOULD go on with a run from its kept state after it is started again.

## What a runner keeps

A runner SHOULD keep, for each run, what each step answered, each proof asked with its result and points, which steps
were skipped, and who decided when the person was asked. This record is what lets anyone see that each step was
proven, and where a run stands.
