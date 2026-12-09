# Write a plan

Five steps from a wish to a plan that may run. The first three make a whole plan; a plan for your own use may stop
there.

1. **Say the wish.** One sentence, in your own words. Every step works toward it, and whoever does a step is told it.
2. **List the steps, in order.** Give each a short name and say what to do. A step that is too big is a plan of its
   own, and a step can be another plan.
3. **Say who does each step.** An agent, an algorithm (a command), a person, or another plan.
4. **Add proofs where they matter, before the work.** A step needs one when an agent does the work, when someone else
   depends on the result, or when it cannot be undone. A proof is a command that must pass, something that must be in
   the folder, something another agent must find true, or a question a person answers.
5. **Check it.** Paste it in [Check a plan](../tools/check). A plan with no problems may run.

Or write it in [the editor](../../editor): it checks the plan as you type, and under each choice it shows what the choice
writes in the file.

## A skeleton

```json
{
  "$schema": "vpf/1.1",
  "wish": "What you want, in your words",
  "steps": [
    {
      "id": "first",
      "do": "What to do first.",
      "by": "person"
    },
    {
      "id": "then",
      "do": "What an agent does next.",
      "by": "agent",
      "proof": { "by": "agent", "check": "What must be true of the work." }
    }
  ]
}
```

Save it with a name that ends in `.vpf.json`. Editors that read JSON Schema can check it as you type: point them at
[the schema](../tools/schema).

## Plan in parts

You do not have to plan everything before you start. Write the stretch you can see, and end it with a step that
writes the next one as a plan of its own, then a step that runs it:

```json
{ "id": "plan-next", "do": "Write next-stretch.vpf.json, the steps for what comes next, from what the work found.",
  "by": "agent", "tools": ["read", "write"],
  "proof": { "by": "algorithm", "run": "npx -y @verifiableformats/vpf check next-stretch.vpf.json" } },
{ "id": "next", "do": "Do the next stretch.", "by": "plan", "plan": "next-stretch" }
```

The checker is the proof that the next stretch may run. A person may write it instead, or the plan may take a new
version while it runs ([Plans that grow](../learn/steps#plans-that-grow)).

## When the work is more than a line of steps

| The work                                     | Write                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------ |
| Someone other than you answers a step        | `"person": "ana"`, or `["ana", "luis"]` for people who answer together.  |
| You answer a step together with someone      | An id for you too: `["caio", "ana"]`.                                    |
| Someone checks or approves the work          | A proof on that step, `{ "by": "person", "person": "ana" }`, not a step after it. |
| The check is a step of its own                | Its proof with `"back_to": ["fix"]`, so a "no" goes back to the work.      |
| Steps can happen at the same time            | `after` on each, naming what it waits for.                               |
| A step must be done by a time                | `deadline`: `"2027-01-15T18:00-03:00"`, or `"P7D"` from when it starts.   |
| A step may not start before a day or a wait  | `not_before`: `"2027-03-10T07:00-03:00"`, or `"P7D"` after what it waits for. |
| The later steps are found as the work goes   | Write the steps known now; a new version may add more while it runs.      |
| The path depends on an answer                | `choices` on the deciding step, `"when": { "kind": "employee" }` after it. |
| The same work for each item of a list        | `for_each` with the step that gives the list, and `{{item}}` in the text. |
| Each person of a list answers their own step  | `for_each` with the list of people, and `"person": "{{item}}"`.          |
| You want to know each day what to do          | Nothing more: `after` and `not_before` say when each step may start. Not `start`. |
| The plan runs again every week               | `start`: `{ "on": "schedule", "days": ["mon"], "time": "08:00" }`.       |
| The plan runs again every month              | `start`: `{ "on": "schedule", "dates": [1], "time": "08:00" }`.       |
| The whole run must end by a time             | `limits.deadline`, as a step's deadline.                                 |
| A refused check redoes one earlier step       | `"back_to": ["intro", "numbers"]` on the proof, naming steps it waits for. |
| A step runs another plan with a name or a value | `"by": "plan"`, `"plan": "onboarding"` and `"asked": "{{pick}}"`.        |
| An agent checks sources on the web           | `"tools": ["read", "internet"]` on its proof.                            |

[Steps](../learn/steps) shows each one with an example.

## Good habits

- **Make every proof something that can fail.** “The report is good” cannot fail; “every number matches
  report/sales.csv” can.
- **Make every proof something the work can pass.** Say what is compared with what, and give the work what the check
  asks for: “every fact about the applicant is in the application” can pass, “every reason is in the application”
  cannot, since a fit always compares with the role.
- **Put in a file what a checking agent must compare with.** It only reads, and opens the web when its proof gives it
  `internet`. When the check needs what a command finds out, such as the commits since the last tag, let an algorithm
  step write it to a file first.
- **Prove with what stood before.** A file the work must leave, a command that already exists, a person who asked.
- **Keep a person at the end of what matters.** A step that sends, pays or publishes is better after a person's yes.
- **Give an agent only the tools it needs.** A writer needs `read` and `write`, not `internet`.

::: tip
You do not have to write the file by hand. [Ask an agent for a plan](./ask-an-agent), then read it in
words before it runs.
:::
