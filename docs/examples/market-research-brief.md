<script setup>
import plan from "../../examples/market-research-brief.vpf.json";
</script>

# Market research brief

An agent researches a market on the web and writes a brief with a source for every fact.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/market-research-brief.vpf.json [market-research-brief.vpf.json]

## Why it is written this way

Only this agent gets `internet` to research, and the agent that checks it gets `read` and `internet` to open each source. The headings need proves the brief's shape, and that agent checks each fact against what its source says.
The work is asked to quote the sentence each fact comes from, on a page anyone can open, so the check can find it.
