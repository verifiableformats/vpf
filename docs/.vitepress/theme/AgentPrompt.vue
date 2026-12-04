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
  <section class="vpf-pane vpf-agent-prompt" aria-labelledby="vpf-agent-prompt-title">
    <header>
      <div>
        <b id="vpf-agent-prompt-title">Start with your agent</b>
        <span>Paste this into your agent. It tells the agent where the rules are and to check every plan.</span>
      </div>
      <button type="button" @click="copy" :aria-live="copied ? 'polite' : 'off'">
        {{ copied ? "Copied" : "Copy the prompt" }}
      </button>
    </header>
    <pre id="vpf-agent-prompt" tabindex="0">{{ AGENT_PROMPT }}</pre>
  </section>
</template>
