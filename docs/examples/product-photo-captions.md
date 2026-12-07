<script setup>
import plan from "../../examples/product-photo-captions.vpf.json";
</script>

# Product photo captions

An agent writes a caption for every product photo of the new catalogue.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/product-photo-captions.vpf.json [product-photo-captions.vpf.json]

## Why it is written this way

The `names` need proves that every photo has a caption, with no model asked. Another agent checks that each caption says what its photo shows.
