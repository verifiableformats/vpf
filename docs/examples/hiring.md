<script setup>
import plan from "../../examples/hiring.vpf.json";
</script>

# Hiring

A role is written, posted and filled: every application is read, the best are interviewed, and the contract, the
accounts and the desk are ready for the new colleague.

## In words

<PlanWords :plan="plan" />

## The file

<<< @/../examples/hiring.vpf.json [hiring.vpf.json]

## Why it is written this way

Several people do the steps, each named by an id: the hiring manager, the team lead, finance, legal and the office.
Applications are collected for two weeks, and each one is read on its own with `for_each`, so a reading that is
refused goes back alone. Finance answers one of two choices, and only the contract for that answer is written. Once it
is signed, the accounts and the desk are made ready at the same time.
