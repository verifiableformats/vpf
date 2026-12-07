<script setup>
import plan from "../../examples/software-release.vpf.json";
</script>

# Software release

Tests, release notes and a tag, for the version named when the run starts.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/software-release.vpf.json [software-release.vpf.json]

## Why it is written this way

The tests have an agent behind them, and its fix must be committed (`git diff --quiet HEAD`), so the release is tagged with the fix in it.
A command lists the commits in a file, so the agent that checks the notes can read them without running anything.
