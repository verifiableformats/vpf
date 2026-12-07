<script setup>
import { ref } from "vue";
import { AGENT_PROMPT } from "./agent-prompt.js";

const copied = ref(false);
let timer;

async function copy() {
  try {
    await navigator.clipboard.writeText(AGENT_PROMPT);
  } catch {
    // Without the clipboard, the text is selected so the person can copy it.
    const range = document.createRange();
    range.selectNodeContents(document.getElementById("vpf-agent-prompt"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    return;
  }
  copied.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => (copied.value = false), 2000);
}
</script>

<template>
  <figure class="vpf-agent-prompt">
    <div class="vpf-agent-prompt-box">
      <pre id="vpf-agent-prompt" tabindex="0">{{ AGENT_PROMPT }}</pre>
      <button
        type="button"
        :class="{ copied }"
        :aria-label="copied ? 'Copied' : 'Copy the prompt'"
        :title="copied ? 'Copied' : 'Copy the prompt'"
        @click="copy"
      >
        <svg v-if="!copied" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V6a2 2 0 0 1 2-2h8" />
        </svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
      </button>
    </div>
    <figcaption>
      Paste this into your agent before you ask it for a plan. It tells the agent where the rules of VPF are, and to
      check every plan before giving it to you.
    </figcaption>
  </figure>
</template>
