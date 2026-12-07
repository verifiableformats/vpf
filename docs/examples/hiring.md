<script setup>
import plan from "../../examples/hiring.vpf.json";
</script>

# Hiring

A role is written, posted and filled: every application is read, the best are interviewed, and the contract, the
accounts and the desk are ready for the new colleague.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/hiring.vpf.json [hiring.vpf.json]

## Why it is written this way

Several people do the steps, each named by an id: the hiring manager, the team lead, finance, legal and the office.
Applications are collected for two weeks, and each one is read on its own with `for_each`, so a reading that is
refused goes back alone. Finance answers one of two choices, and only the contract for that answer is written. Once it
is signed, the accounts and the desk are made ready at the same time.

An agent writes the posts and the hiring manager publishes them, since an agent has no account on the job boards.
Each reading is checked for the facts about the applicant, which must be in the application; the fit itself compares
them with the role. The onboarding plan is asked the new colleague's name alone, with `"asked": "{{interviews}}"`.
