<script setup>
import plan from "../../examples/support-inbox-triage.vpf.json";
</script>

# Support inbox triage

Every 30 minutes, new support messages are labelled and an answer is drafted for each, for a person to send.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/support-inbox-triage.vpf.json [support-inbox-triage.vpf.json]

## Why it is written this way

The work names `support/labels.md` and `help/`, the file the `names` need reads and the pages the check compares with.
The `names` need proves that every message got a label. A person sends the answers, so nothing reaches a customer without a yes.
