<script setup>
import plan from "../../examples/software-release.vpf.json";
</script>

# Software release

Tests, release notes and a tag, for the version named when the run starts.

## In words

<PlanWords :plan="plan" />

## The file

<<< @/../examples/software-release.vpf.json [software-release.vpf.json]

## Why it is written this way

The tests have an agent behind them. The notes are proven by a command and by another agent that compares them with the commits.
