# How a plan runs

A program that runs plans is called a runner. Every runner does the same things, in the same order.

1. **It checks the plan.** A plan with a [problem](../../specification/v1/problems) does not run.
2. **It does the steps in order.** A step starts when the steps it waits for are done: the one before it, or those
   its `after` names. Steps that do not wait for each other run at the same time.
3. **It tells each worker the wish.** An agent is also told, before it works, what will prove its work.
4. **It asks the proofs in order.** The first that refuses stops the others.
5. **Refused work goes back.** It returns to who made it, with the points against it, and every proof is asked again.
6. **The person decides when it repeats.** After `limits.repeats` refused attempts (3 when absent), the person who
   asked for the run is asked whether to go on, even when someone else does the step. The same when a deadline passes.
7. **It waits without holding anything.** A step may take months. The runner keeps the state of the run and goes on
   the moment what it waits for comes.

## Starting a run

A run starts when someone asks for it, unless `start` says otherwise:

| `on`       | A run starts                                                   |
| ---------- | -------------------------------------------------------------- |
| `asked`    | When someone asks for it.                                      |
| `schedule` | On some days at a time: every Monday at 07:00, or on the 1st.   |
| `every`    | Every so many minutes.                                         |
| `files`    | When a file that matches one of the paths changes.             |
| `request`  | When another program asks the runner.                          |

## Limits

`limits` says how far one run may go: how many repeats (`repeats`), when it must be done (`deadline`, none when absent),
how much one run may cost (`cost`) and how much all runs may cost in a month (`month`). A runner stops a run that
reaches a limit and says why. A run with no deadline takes as long as its steps take; what stops an agent that goes
round in circles is `repeats` and `cost`.

## What a runner keeps

A runner keeps, for each run, what each step answered and each proof asked, with its result and points, and who
answered for a person. That record is what lets anyone see that each step was proven, and by whom.

See the [specification of running a plan](../../specification/v1/running) for every rule.
