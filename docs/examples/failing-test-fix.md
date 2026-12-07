<script setup>
import plan from "../../examples/failing-test-fix.vpf.json";
</script>

# Failing test fix

When another program asks, the build is run, and an agent fixes it until it passes.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/failing-test-fix.vpf.json [failing-test-fix.vpf.json]

## Why it is written this way

One step does it all: the command fails, an agent fixes the code, and the command runs again as the proof, followed by an agent that makes sure no test was skipped.
