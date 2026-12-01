<script setup>
import plan from "../../examples/supplier-invoices.vpf.json";
</script>

# Supplier invoices

Every invoice that arrives in a folder is read, matched to its order and approved for payment.

## In words

<PlanWords :plan="plan" />

## The file

<<< @/../examples/supplier-invoices.vpf.json [supplier-invoices.vpf.json]

## Why it is written this way

The plan starts when a file arrives. Its limits keep each run under 20 minutes and its cost low, by run and by month. Another agent compares each line with its PDF.
