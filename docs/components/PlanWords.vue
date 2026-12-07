<script setup lang="ts">
import { computed } from "vue";
import { words } from "./words.js";

const props = defineProps<{ plan: { wish?: string; steps?: unknown[] } }>();
const steps = computed(() => words(props.plan));
</script>

<template>
  <div class="vpf-words">
    <p class="vpf-wish vpf-v"><small>The wish</small>{{ plan.wish }}</p>
    <div v-for="step in steps" :key="step.n" class="vpf-step">
      <h4>Step {{ step.n }} · {{ step.id }}</h4>
      <div class="vpf-row vpf-v">
        <small>What to do</small>
        <span>
          {{ step.what }}
          <template v-if="step.choices"> Answers one of: <template v-for="(choice, i) in step.choices" :key="choice"><template v-if="i">, </template><code>{{ choice }}</code></template></template>
        </span>
      </div>
      <div v-if="step.when.length" class="vpf-row vpf-v">
        <small>When</small>
        <span>{{ step.when.join(" ") }}</span>
      </div>
      <div class="vpf-row vpf-e">
        <small>Who does it</small>
        <span>
          {{ step.who }}<template v-if="step.run"> runs <code>{{ step.run }}</code></template
          ><template v-if="step.plan">: the plan <code>{{ step.plan }}</code></template
          ><template v-if="step.asked">, asked “{{ step.asked }}”</template>
        </span>
      </div>
      <div class="vpf-row vpf-p">
        <small>What proves it</small>
        <span v-if="step.none">{{ step.none }}</span>
        <ul v-else>
          <li v-for="(proof, i) in step.proofs" :key="i">
            {{ proof.says }}
            <code v-if="proof.code">{{ proof.code }}</code>
            <template v-if="proof.quote">“{{ proof.quote }}”</template>
            <span v-if="proof.when" class="vpf-back">{{ proof.when }}</span>
            <span v-if="proof.back" class="vpf-back">{{ proof.back }}</span>
          </li>
        </ul>
        <span v-if="step.behind" class="vpf-behind">{{ step.behind }}</span>
      </div>
    </div>
  </div>
</template>
