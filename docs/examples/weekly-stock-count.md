<script setup>
import plan from "../../examples/weekly-stock-count.vpf.json";
</script>

# Weekly stock count

Every Monday at 07:00, the stock is counted, compared with the minimum of each item, and what is missing is ordered.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/weekly-stock-count.vpf.json [weekly-stock-count.vpf.json]

## Why it is written this way

The plan starts on a schedule. The comparison is proven by a command that recounts it, with no model asked, and a person places the order.
