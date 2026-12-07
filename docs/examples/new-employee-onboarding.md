<script setup>
import plan from "../../examples/new-employee-onboarding.vpf.json";
</script>

# New employee onboarding

Accounts, a welcome page, equipment and a check with the manager, for the person named when the run starts.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/new-employee-onboarding.vpf.json [new-employee-onboarding.vpf.json]

## Why it is written this way

`{{asked}}` carries the new colleague's name into each step. The equipment is another plan, run as one step and asked the name alone with `"asked": "{{asked}}"`, and the welcome page must have its three headings.
