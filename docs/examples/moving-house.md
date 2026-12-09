<script setup>
import plan from "../../examples/moving-house.vpf.json";
</script>

# Moving house

A plan for one's own use: what to do before moving day, in order. It runs nowhere, and it needs no proof.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/moving-house.vpf.json [moving-house.vpf.json]

## Why it is written this way

Each step says only what to do and who does it: the person who wrote the plan. No one else depends on the result, no
agent does the work and nothing here cannot be undone, so no step needs a proof. This is the smallest plan VPF has,
and it is a whole plan: a checker finds no problem in it.

When the plan grows, the proofs come where they matter. If a removal company did the move, a person would approve
its work; if an agent booked the van, a proof would check the booking.
