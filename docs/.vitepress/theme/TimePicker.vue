<script setup lang="ts">
// A time a person picks without writing it: in some minutes, hours, days or weeks, or on a date at a time.
// Under it, the text the file holds for it.
import { computed } from "vue";
import { codeOf, fromTime, localOffset } from "./editor.js";

type Time = { mode: string; amount: string; unit: string; date: string; clock: string; offset: string; text: string };
const props = defineProps<{ time: Time; field: string; label: string; dateOnly?: boolean }>();

const modes = [
  ["in", "In some time"],
  ["at", "On a date"],
];
const units = ["minutes", "hours", "days", "weeks"];
const written = computed(() => fromTime(props.time));

function mode(next: string) {
  props.time.mode = next;
  if (next === "at" && !props.time.offset) props.time.offset = localOffset();
}
</script>

<template>
  <div class="vpf-time">
    <div v-if="time.mode !== 'text' && !dateOnly" class="vpf-segs" role="group" :aria-label="`How to say ${label}`">
      <button
        v-for="[key, name] in modes"
        :key="key"
        type="button"
        :aria-pressed="time.mode === key"
        @click="mode(key)"
      >
        {{ name }}
      </button>
    </div>
    <div v-if="time.mode === 'in'" class="vpf-line">
      <input v-model="time.amount" type="number" min="1" inputmode="numeric" class="vpf-field vpf-short" :aria-label="`${label}: how many`" />
      <div class="vpf-segs" role="group" :aria-label="`${label}: unit`">
        <button v-for="unit in units" :key="unit" type="button" :aria-pressed="time.unit === unit" @click="time.unit = unit">
          {{ unit }}
        </button>
      </div>
    </div>
    <div v-else-if="time.mode === 'at'" class="vpf-line">
      <input v-model="time.date" type="date" class="vpf-field vpf-date" :aria-label="`${label}: date`" />
      <input v-model="time.clock" type="time" class="vpf-field vpf-clock" :aria-label="`${label}: time`" />
      <span class="vpf-hint">at {{ time.offset || localOffset() }} from UTC</span>
    </div>
    <div v-else class="vpf-line">
      <input v-model="time.text" class="vpf-field vpf-mono" :aria-label="label" />
      <button type="button" class="vpf-link" @click="mode(dateOnly ? 'at' : 'in')">Pick it instead</button>
    </div>
    <code class="vpf-code">{{ written ? codeOf(field, written) : `"${field}": (fill in above)` }}</code>
  </div>
</template>
