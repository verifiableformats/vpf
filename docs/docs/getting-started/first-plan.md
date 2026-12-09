<script setup>
import own from "../../../examples/moving-house.vpf.json";
import plan from "../../../examples/monthly-sales-report.vpf.json";
</script>

# A first plan

Two plans: one person's own list, and a team's report that a program runs. Read each in words and then as the file.

## A plan of your own

Someone is moving house. The plan says what to do, in order, and who does it: them. It runs nowhere, and no step
needs a proof, since no one else depends on it.

<PlanWords :plan="own" />

<<< ../../../examples/moving-house.vpf.json [moving-house.vpf.json]

That is a whole plan. Write the steps known now, and add the rest as they come.

## A plan that runs

A team wants its monthly sales report. Here agents and commands do the work and the team depends on it, so each step
carries what proves it.

<p class="vpf-legend"><span class="vpf-v">Vision</span><span class="vpf-e">Execution</span><span class="vpf-p">Proof</span></p>

<PlanWords :plan="plan" />

<<< ../../../examples/monthly-sales-report.vpf.json [monthly-sales-report.vpf.json]

## What happens when it runs

1. A command exports last month's sales. If it fails, an agent fixes what stands in its way, and the command runs
   again as the proof.
2. An agent writes the report. Three proofs stand between its work and the next step: the file must be there, another
   agent must find every number the same as in the sales and in last month's report, and a person must say it is
   ready.
3. A command sends the report to the team.
4. A command keeps the report, so next month's report can say what changed.

If a proof refuses the report, it goes back to the agent with the reasons, and every proof is asked again. After two
refused attempts, set by `limits.repeats`, the person is asked whether to go on.

## Next

- Learn the [principle](../learn/principle) behind every plan.
- [Write a plan](../develop/write-a-plan) of your own.
- See more [examples](../../examples/) of everyday work.
