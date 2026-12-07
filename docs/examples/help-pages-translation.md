<script setup>
import plan from "../../examples/help-pages-translation.vpf.json";
</script>

# Help pages translation

An agent translates the help pages, and a command checks that every page, heading and link is kept.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/help-pages-translation.vpf.json [help-pages-translation.vpf.json]

## Why it is written this way

The step names a model good at the language. Another agent compares the meaning, and a person reads the result.
