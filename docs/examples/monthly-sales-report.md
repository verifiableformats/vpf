<script setup>
import plan from "../../examples/monthly-sales-report.vpf.json";
</script>

# Monthly sales report

A command exports the month's sales, an agent writes the report, and a command sends it to the team.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/monthly-sales-report.vpf.json [monthly-sales-report.vpf.json]

## Why it is written this way

Three proofs stand before the report is sent: the file is there, another agent finds every number right, and a person says it is ready. The export has an agent behind it, so a failing command gets fixed and run again.
The last step keeps the report, so next month's report can say what changed from a file the check can read.
