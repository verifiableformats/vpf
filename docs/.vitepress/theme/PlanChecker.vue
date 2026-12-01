<script setup lang="ts">
import { computed, ref } from "vue";
import { check, REASONS } from "./check.js";
import PlanWords from "./PlanWords.vue";
import good from "../../../examples/monthly-sales-report.vpf.json";
import broken from "../../../conformance/plans/several-problems.vpf.json";

const text = ref(JSON.stringify(good, null, 2));
const result = ref(check(text.value));

const verdict = computed(() => {
  const count = result.value.problems.length;
  if (count === 0) return "No problems. This plan may run.";
  return count === 1 ? "1 problem. This plan may not run yet." : `${count} problems. This plan may not run yet.`;
});

function run() {
  result.value = check(text.value);
}

function load(plan: unknown) {
  text.value = JSON.stringify(plan, null, 2);
  run();
}
</script>

<template>
  <div class="vpf-checker">
    <div class="vpf-pane">
      <header><label for="vpf-plan-text">Your plan</label></header>
      <textarea id="vpf-plan-text" v-model="text" spellcheck="false" autocomplete="off"></textarea>
      <div class="vpf-tools">
        <button type="button" class="vpf-act vpf-main" @click="run">Check</button>
        <button type="button" class="vpf-act" @click="load(good)">Load the example</button>
        <button type="button" class="vpf-act" @click="load(broken)">Load one with problems</button>
      </div>
    </div>
    <div class="vpf-found" aria-live="polite">
      <p class="vpf-verdict" :class="{ bad: result.problems.length }">{{ verdict }}</p>
      <ul v-if="result.problems.length" class="vpf-problems">
        <li v-for="(problem, i) in result.problems" :key="i">
          <code>{{ problem.reason }}</code>
          <span>
            <b>{{ problem.step === null ? "the whole plan" : problem.step }}:</b>
            {{ REASONS[problem.reason] }}<template v-if="problem.detail"> ({{ problem.detail }})</template>
          </span>
        </li>
      </ul>
      <div v-else-if="result.plan" class="vpf-pane"><PlanWords :plan="result.plan" /></div>
    </div>
  </div>
</template>
