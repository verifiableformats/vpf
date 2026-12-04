<script setup lang="ts">
// The plan editor: a person writes a plan as a form, checked as they type. Under each choice it shows the piece of
// the file the choice writes, so the person learns the format as they go. Nothing leaves the browser.
import { computed, onMounted, reactive, ref, watch } from "vue";
import { check, REASONS } from "./check.js";
import { codeOf, isJsonValue, LIMITS, newPlan, newProof, newStep, toForm, toPlan } from "./editor.js";
import PlanWords from "./PlanWords.vue";
import TimePicker from "./TimePicker.vue";

const examples = Object.entries(
  import.meta.glob("../../../examples/*.vpf.json", { eager: true, import: "default" }) as Record<string, object>,
)
  .map(([path, plan]) => ({ name: path.split("/").pop()!.replace(".vpf.json", ""), plan }))
  .sort((a, b) => a.name.localeCompare(b.name));

const DRAFT = "vpf-editor-draft";
const form = reactive(toForm(examples.find((example) => example.name === "monthly-sales-report")?.plan ?? toPlan(newPlan())));
const tab = ref("words");
const opened = ref("");
const limitsOpen = ref(false);

const WHO = [
  ["agent", "Agent"],
  ["person", "Person"],
  ["algorithm", "Command"],
  ["plan", "Another plan"],
];
const PROVERS = [
  ["algorithm", "Command"],
  ["files", "Files"],
  ["agent", "Another agent"],
  ["person", "A person"],
];
const NEEDS: Record<string, [string, string]> = {
  files: ["Files exist", "At least how many"],
  folder: ["A folder exists", ""],
  names: ["File names", "Names, such as *.md"],
  headings: ["Headings", "Headings, such as Total, Sources"],
  repository: ["A repository", "Branch"],
};
const TOOLS = ["read", "write", "commands", "internet", "screen"];
const STARTS = [
  ["asked", "When asked", "Someone starts each run, or another plan calls it."],
  ["schedule", "On a schedule", "Pick days of the week or days of the month, and a time."],
  ["every", "Every few minutes", "A new run starts every so many minutes."],
  ["files", "When files arrive", "A run starts when a file arrives in one of these folders."],
  ["request", "On a web request", "A run starts when another program asks the runner for one."],
];
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const START_DATES: Record<string, [string, string]> = {
  from: ["Starts runs only from a date", "No run starts before this date and time."],
  until: ["Stops starting runs after a date", "No run starts after this date and time. A run already going goes on to its end."],
};
const OPTIONS: Record<string, [string, string, string]> = {
  after: ["Waits for other steps", "numbers, report", "The steps it waits for, by id. Leave it empty to start with the run."],
  not_before: ["Does not start before", "", "A wait counted from when the steps it waits for are done, or a date and time."],
  deadline: ["Has a deadline", "", "Counted from when the step starts, or a date and time."],
  choices: ["Ends in a choice", "yes, no", "The answers this step may give. Later steps can run on one of them."],
  when: ["Runs only on one path", "review: yes", "The step that chose, and the answer that makes this step run."],
  for_each: ["Runs once per item", "applications", "The step whose answer lists the items, one per line. Write {{item}} in what to do."],
  one_by_one: ["Does the items one after the other", "", "With Runs once per item: each item starts when the one before it has passed, as when they share a repository."],
  irreversible: ["Cannot be undone", "", "A push, a payment, a message sent: who asked for the run approves before it starts, and no refusal sends work back to it."],
};
const LIMIT_WORDS: Record<string, [string, string, string]> = {
  repeats: ["Tries before a person decides", "3", "From 1 to 100. After that many refusals, who asked for the run decides."],
  deadline: ["A deadline for the whole run", "", "Counted from when the run starts, or a date and time."],
  cost: ["The most a run may cost (US$)", "2", "The run stops when its agents have cost this much."],
  month: ["The most all runs may cost in a month (US$)", "20", "No run starts once the month has cost this much."],
};

const plan = computed(() => toPlan(form));
const text = computed(() => JSON.stringify(plan.value, null, 2));
const result = computed(() => check(text.value));
const verdict = computed(() => {
  const count = result.value.problems.length;
  if (count === 0) return "No problems. This plan may run.";
  return count === 1 ? "1 problem. This plan may not run yet." : `${count} problems. This plan may not run yet.`;
});
const stepCode = (step: any) => {
  const written = plan.value.steps[form.steps.indexOf(step)] ?? {};
  const keys = ["by", "run", "on_fail", "person", "agent", "model", "tools", "plan", "asked"].filter((key) => key in written);
  return keys.map((key) => codeOf(key, written[key])).join(", ");
};
const proofCode = (step: any, proof: any) => {
  const written = plan.value.steps[form.steps.indexOf(step)]?.proof?.[step.proofs.indexOf(proof)];
  return written ? JSON.stringify(written).replace(/":/g, '": ').replace(/,"/g, ', "') : "";
};
const optionCode = (step: any, key: string) => {
  const written = plan.value.steps[form.steps.indexOf(step)] ?? {};
  return key in written ? codeOf(key, written[key]) : `"${key}": (fill in above)`;
};
const startCode = computed(() => (plan.value.start ? codeOf("start", plan.value.start) : 'No "start": a run starts when asked.'));
const limitCode = (key: string) => (plan.value.limits && key in plan.value.limits ? codeOf(key, plan.value.limits[key]) : `"${key}": (fill in above)`);
const onCount = (options: Record<string, { on: boolean }>) =>
  Object.entries(options)
    .filter(([, option]) => option.on)
    .map(([key]) => (OPTIONS[key] ?? LIMIT_WORDS[key])[0].toLowerCase());

function flip(list: string[] | null, item: string, all: string[]) {
  const from = list ?? [...all];
  return from.includes(item) ? from.filter((one) => one !== item) : [...from, item];
}
function toolsOf(step: any) {
  return step.tools ?? TOOLS;
}
function move(from: number, to: number) {
  if (to < 0 || to >= form.steps.length) return;
  const [step] = form.steps.splice(from, 1);
  form.steps.splice(to, 0, step);
}
const dragging = ref(-1);
function drop(to: number) {
  if (dragging.value >= 0 && dragging.value !== to) move(dragging.value, to);
  dragging.value = -1;
}
function addStep() {
  form.steps.push(newStep(form.steps));
}
function addProof(step: any) {
  const proof = newProof(step.by === "agent" ? "agent" : "person");
  proof.open = false;
  step.proofs.push(proof);
}
function backOptions(index: number) {
  return form.steps.slice(0, index).filter((step) => !step.options.irreversible.on).map((step) => step.id);
}
function setBack(proof: any, value: string) {
  proof.backTo = value ? [value] : null;
}

function load(next: object) {
  Object.assign(form, toForm(next));
}
function openExample(name: string) {
  const example = examples.find((one) => one.name === name);
  if (example) load(example.plan);
}
function fresh() {
  load(toPlan(newPlan()));
}
function openFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  file.text().then((content) => {
    try {
      load(JSON.parse(content));
      opened.value = "";
    } catch {
      opened.value = `${file.name} is not a plan this editor can read: it is not JSON.`;
    }
  });
}
function download() {
  const name = (form.wish || "plan")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([`${text.value}\n`], { type: "application/json" }));
  link.download = `${name || "plan"}.vpf.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

onMounted(() => {
  try {
    const draft = localStorage.getItem(DRAFT);
    if (draft) load(JSON.parse(draft));
  } catch {
    // A browser that keeps nothing starts from the example.
  }
});
watch(text, (value) => {
  try {
    localStorage.setItem(DRAFT, value);
  } catch {
    // Nothing is kept; the plan stays on the page.
  }
});
</script>

<template>
  <div class="vpf-editor">
    <div class="vpf-head">
      <div>
        <h1>Write a plan</h1>
        <p>
          Say what you wish, then each step: what to do, who does it and what proves it. Under each choice you see what
          it writes in the file, so you can also write plans without the editor. Nothing leaves your browser.
        </p>
      </div>
      <div class="vpf-actions">
        <label class="vpf-button">Open a file<input type="file" accept=".json,application/json" @change="openFile" /></label>
        <select class="vpf-button" aria-label="Start from an example" @change="openExample(($event.target as HTMLSelectElement).value); ($event.target as HTMLSelectElement).value = ''">
          <option value="">Start from an example</option>
          <option v-for="example in examples" :key="example.name" :value="example.name">{{ example.name }}</option>
        </select>
        <button type="button" class="vpf-button" @click="fresh">New plan</button>
        <button type="button" class="vpf-button vpf-main" @click="download">Download the plan</button>
      </div>
    </div>
    <p v-if="opened" class="vpf-opened" role="alert">{{ opened }}</p>

    <div class="vpf-columns">
      <section class="vpf-form" aria-label="The plan">
        <div class="vpf-card">
          <label for="vpf-wish" class="vpf-label vpf-v">What you wish</label>
          <input id="vpf-wish" v-model="form.wish" class="vpf-field vpf-wish-field" placeholder="The monthly sales report, sent to the team" />
          <span class="vpf-hint">One line: the result, as you would say it when it is done.</span>
          <code class="vpf-code">{{ codeOf("wish", form.wish) }}</code>
        </div>

        <div class="vpf-card">
          <span class="vpf-label">How a run starts</span>
          <div class="vpf-segs" role="group" aria-label="How a run starts">
            <button v-for="[key, name] in STARTS" :key="key" type="button" :aria-pressed="form.start.on === key" @click="form.start.on = key">{{ name }}</button>
          </div>
          <span class="vpf-hint">{{ STARTS.find(([key]) => key === form.start.on)?.[2] }}</span>
          <template v-if="form.start.on === 'schedule'">
            <div class="vpf-chips" role="group" aria-label="Days of the week">
              <button v-for="day in DAYS" :key="day" type="button" :aria-pressed="form.start.days.includes(day)" @click="form.start.days = flip(form.start.days, day, [])">{{ day }}</button>
            </div>
            <div class="vpf-line">
              <label class="vpf-small">Or days of the month<input v-model="form.start.dates" class="vpf-field" placeholder="1, 15" /></label>
              <label class="vpf-small">At<input v-model="form.start.time" type="time" class="vpf-field vpf-clock" /></label>
            </div>
          </template>
          <label v-if="form.start.on === 'every'" class="vpf-line">Every <input v-model="form.start.minutes" type="number" min="1" class="vpf-field vpf-short" /> minutes</label>
          <input v-if="form.start.on === 'files'" v-model="form.start.paths" class="vpf-field vpf-mono" aria-label="Where files arrive" placeholder="invoices/inbox" />
          <div v-for="(words, key) in START_DATES" :key="key" class="vpf-option">
            <button type="button" role="switch" class="vpf-switch" :aria-checked="form.start[key].on" @click="form.start[key].on = !form.start[key].on">
              <span aria-hidden="true"></span>{{ words[0] }}
            </button>
            <div v-if="form.start[key].on" class="vpf-option-body">
              <TimePicker :time="form.start[key]" :field="key" :label="words[0]" date-only />
              <span class="vpf-hint">{{ words[1] }}</span>
            </div>
          </div>
          <code class="vpf-code">{{ startCode }}</code>
        </div>

        <div class="vpf-card vpf-fold-card">
          <button type="button" class="vpf-fold" :aria-expanded="limitsOpen" @click="limitsOpen = !limitsOpen">
            <span class="vpf-chevron" :class="{ open: limitsOpen }" aria-hidden="true"></span>
            <span class="vpf-label">Limits of a run</span>
            <span class="vpf-hint">{{ onCount(form.limits).join(", ") || "none on" }}</span>
          </button>
          <div v-if="limitsOpen" class="vpf-options">
            <span class="vpf-hint">Without limits a run may try each proof 3 times, has no deadline and no cost limit.</span>
            <div v-for="key in LIMITS" :key="key" class="vpf-option">
              <button type="button" role="switch" class="vpf-switch" :aria-checked="form.limits[key].on" @click="form.limits[key].on = !form.limits[key].on">
                <span aria-hidden="true"></span>{{ LIMIT_WORDS[key][0] }}
              </button>
              <div v-if="form.limits[key].on" class="vpf-option-body">
                <TimePicker v-if="key === 'deadline'" :time="form.limits[key]" field="deadline" :label="LIMIT_WORDS[key][0]" />
                <template v-else>
                  <input v-model="form.limits[key].value" type="number" min="0" step="any" class="vpf-field vpf-short" :aria-label="LIMIT_WORDS[key][0]" :placeholder="LIMIT_WORDS[key][1]" />
                  <code class="vpf-code">{{ limitCode(key) }}</code>
                </template>
                <span class="vpf-hint">{{ LIMIT_WORDS[key][2] }}</span>
              </div>
            </div>
          </div>
        </div>

        <article
          v-for="(step, index) in form.steps"
          :key="index"
          class="vpf-card vpf-step-card"
          :class="{ dragging: dragging === index }"
          @dragover.prevent
          @drop="drop(index)"
        >
          <div class="vpf-step-head">
            <span class="vpf-grip" draggable="true" title="Drag to move" aria-hidden="true" @dragstart="dragging = index" @dragend="dragging = -1"></span>
            <h2>Step {{ index + 1 }}</h2>
            <input v-model="step.id" class="vpf-field vpf-mono vpf-id" :aria-label="`Id of step ${index + 1}`" />
            <span class="vpf-grow"></span>
            <button type="button" class="vpf-icon" :disabled="index === 0" :aria-label="`Move step ${index + 1} up`" @click="move(index, index - 1)">↑</button>
            <button type="button" class="vpf-icon" :disabled="index === form.steps.length - 1" :aria-label="`Move step ${index + 1} down`" @click="move(index, index + 1)">↓</button>
            <button type="button" class="vpf-icon" :aria-label="`Remove step ${index + 1}`" @click="form.steps.splice(index, 1)">✕</button>
          </div>

          <label class="vpf-label vpf-v" :for="`vpf-do-${index}`">What to do</label>
          <textarea :id="`vpf-do-${index}`" v-model="step.do" rows="2" class="vpf-field" placeholder="Say the result, and where it goes."></textarea>

          <span class="vpf-label vpf-e">Who does it</span>
          <div class="vpf-segs" role="group" :aria-label="`Who does step ${index + 1}`">
            <button v-for="[key, name] in WHO" :key="key" type="button" :aria-pressed="step.by === key" @click="step.by = key">{{ name }}</button>
          </div>
          <template v-if="step.by === 'algorithm'">
            <input v-model="step.run" class="vpf-field vpf-mono" aria-label="The command" placeholder="the command, as you would type it" />
            <button type="button" role="switch" class="vpf-switch" :aria-checked="step.onFail" @click="step.onFail = !step.onFail">
              <span aria-hidden="true"></span>If the command fails, an agent fixes the cause
            </button>
          </template>
          <input v-if="step.by === 'person'" v-model="step.person" class="vpf-field" aria-label="Who answers" placeholder="who answers, such as sales-lead (several answer together: sales-lead, cfo)" />
          <template v-if="step.by === 'agent'">
            <span class="vpf-hint">What the agent may do:</span>
            <div class="vpf-chips" role="group" aria-label="Tools of the agent">
              <button v-for="tool in TOOLS" :key="tool" type="button" :aria-pressed="toolsOf(step).includes(tool)" @click="step.tools = flip(step.tools, tool, TOOLS)">{{ tool }}</button>
            </div>
            <div class="vpf-line">
              <label class="vpf-small">Which agent (optional)<input v-model="step.agent" class="vpf-field" placeholder="any agent the runner has" /></label>
              <label class="vpf-small">Which model (optional)<input v-model="step.model" class="vpf-field" placeholder="the runner's default" /></label>
            </div>
          </template>
          <template v-if="step.by === 'plan'">
            <input v-model="step.plan" class="vpf-field vpf-mono" aria-label="The plan it calls" placeholder="the other plan's name, such as onboarding" />
            <div class="vpf-segs" role="group" aria-label="What it asks that plan">
              <button type="button" :aria-pressed="!step.askedFields" @click="step.askedFields = null">One text</button>
              <button type="button" :aria-pressed="!!step.askedFields" @click="step.askedFields = step.askedFields ?? [{ name: '', value: step.asked ?? '', json: false }]">Named values</button>
            </div>
            <input v-if="!step.askedFields" :value="step.asked ?? ''" class="vpf-field" aria-label="What it asks that plan" placeholder="what it asks that plan (by default, what to do above)" @input="step.asked = ($event.target as HTMLInputElement).value || null" />
            <template v-else>
              <div v-for="(field, at) in step.askedFields" :key="at" class="vpf-line">
                <input v-model="field.name" class="vpf-field vpf-mono vpf-short-name" aria-label="Name of the value" placeholder="name, such as piece" />
                <input v-model="field.value" class="vpf-field" aria-label="The named value" placeholder="its value, such as {{item}} or 3" @input="field.json = isJsonValue(field.value)" />
                <button v-if="step.askedFields.length > 1" type="button" class="vpf-icon" aria-label="Remove this value" @click="step.askedFields.splice(at, 1)">✕</button>
              </div>
              <button type="button" class="vpf-link" @click="step.askedFields.push({ name: '', value: '', json: false })">+ Another named value</button>
              <span v-pre class="vpf-hint">The other plan reads each one as {{asked.name}}. A number, true, false, a list [ ] or an object { } is kept as JSON; anything else is a text.</span>
            </template>
          </template>
          <code class="vpf-code">{{ stepCode(step) }}</code>

          <span class="vpf-label vpf-p">What proves it</span>
          <span v-if="!step.proofs.length" class="vpf-hint">
            {{ step.by === "algorithm" ? "The command proves it: it ends with no error." : step.by === "person" ? "The person answers for it." : step.by === "plan" ? "The other plan's proofs prove it." : "No proof yet. An agent's step needs one." }}
          </span>
          <div v-for="(proof, number) in step.proofs" :key="number" class="vpf-proof">
            <div class="vpf-line">
              <div class="vpf-segs" role="group" aria-label="Who proves it">
                <button v-for="[key, name] in PROVERS" :key="key" type="button" :aria-pressed="proof.kind === key" @click="Object.assign(proof, { ...newProof(key), open: proof.open })">{{ name }}</button>
              </div>
              <span class="vpf-grow"></span>
              <button type="button" class="vpf-icon" aria-label="Remove this proof" @click="step.proofs.splice(number, 1)">✕</button>
            </div>
            <input v-if="proof.kind === 'algorithm'" v-model="proof.run" class="vpf-field vpf-mono" aria-label="The command that proves it" placeholder="a command that ends with no error, such as make test" />
            <template v-if="proof.kind === 'files'">
              <div v-for="(need, at) in proof.needs" :key="at" class="vpf-need">
                <div class="vpf-segs" role="group" aria-label="What must be there">
                  <button v-for="(words, key) in NEEDS" :key="key" type="button" :aria-pressed="need.need === key" @click="need.need = key">{{ words[0] }}</button>
                </div>
                <div class="vpf-line">
                  <input v-model="need.path" class="vpf-field vpf-mono" aria-label="Path" placeholder="report/report.md" />
                  <input v-if="NEEDS[need.need][1]" v-model="need.extra" class="vpf-field" :aria-label="NEEDS[need.need][1]" :placeholder="NEEDS[need.need][1]" />
                  <button v-if="proof.needs.length > 1" type="button" class="vpf-icon" aria-label="Remove this check" @click="proof.needs.splice(at, 1)">✕</button>
                </div>
              </div>
              <button type="button" class="vpf-link" @click="proof.needs.push({ need: 'files', path: '', extra: '' })">+ Another file check</button>
            </template>
            <textarea v-if="proof.kind === 'agent'" v-model="proof.check" rows="2" class="vpf-field" aria-label="What another agent must find true" placeholder="What another agent must find true, such as: every number is the same as in report/sales.csv."></textarea>
            <input v-if="proof.kind === 'person'" :value="proof.ask ?? ''" class="vpf-field" aria-label="What the person is asked" placeholder="a yes or no question, such as: Is this report ready to send?" @input="proof.ask = ($event.target as HTMLInputElement).value" />
            <button type="button" class="vpf-fold vpf-fold-small" :aria-expanded="proof.open" @click="proof.open = !proof.open">
              <span class="vpf-chevron" :class="{ open: proof.open }" aria-hidden="true"></span>
              <span class="vpf-hint">More about this proof</span>
            </button>
            <div v-if="proof.open" class="vpf-options">
              <template v-if="proof.kind === 'agent'">
                <span class="vpf-hint">The agent that checks may only:</span>
                <div class="vpf-chips" role="group" aria-label="Tools of the agent that checks">
                  <button v-for="tool in ['read', 'internet']" :key="tool" type="button" :aria-pressed="(proof.tools ?? ['read']).includes(tool)" @click="proof.tools = flip(proof.tools, tool, ['read'])">{{ tool }}</button>
                </div>
                <div class="vpf-line">
                  <input v-model="proof.agent" class="vpf-field" aria-label="Which agent checks" placeholder="which agent checks (another one by default)" />
                  <input v-model="proof.model" class="vpf-field" aria-label="Which model checks" placeholder="which model checks" />
                </div>
              </template>
              <input v-if="proof.kind === 'person'" v-model="proof.person" class="vpf-field" aria-label="Who answers" placeholder="who answers (by default, who asked for the run)" />
              <label class="vpf-small">If it is refused, the work goes back to
                <select class="vpf-field" :value="proof.backTo?.[0] ?? ''" @change="setBack(proof, ($event.target as HTMLSelectElement).value)">
                  <option value="">who did this step</option>
                  <option v-for="id in backOptions(index)" :key="id" :value="id">the step {{ id }}</option>
                </select>
              </label>
              <button type="button" role="switch" class="vpf-switch" :aria-checked="proof.when !== null" @click="proof.when = proof.when === null ? '' : null">
                <span aria-hidden="true"></span>Asked only on one path
              </button>
              <input v-if="proof.when !== null" v-model="proof.when" class="vpf-field" aria-label="The path this proof is asked on" placeholder="design: mac" />
            </div>
            <code class="vpf-code">{{ proofCode(step, proof) }}</code>
          </div>
          <button type="button" class="vpf-button vpf-add-proof" @click="addProof(step)">+ Add a proof</button>

          <div class="vpf-step-options">
            <button type="button" class="vpf-fold" :aria-expanded="step.open" @click="step.open = !step.open">
              <span class="vpf-chevron" :class="{ open: step.open }" aria-hidden="true"></span>
              <span class="vpf-label">Options</span>
              <span class="vpf-hint">{{ onCount(step.options).join(", ") || "none on" }}</span>
            </button>
            <div v-if="step.open" class="vpf-options">
              <span class="vpf-hint">
                Without options it waits for {{ index === 0 ? "nothing (it starts the plan)" : `the step before it (${form.steps[index - 1].id})` }}, starts at once, has no deadline and runs once.
              </span>
              <div v-for="(words, key) in OPTIONS" :key="key" class="vpf-option">
                <button type="button" role="switch" class="vpf-switch" :aria-checked="step.options[key].on" @click="step.options[key].on = !step.options[key].on">
                  <span aria-hidden="true"></span>{{ words[0] }}
                </button>
                <div v-if="step.options[key].on" class="vpf-option-body">
                  <TimePicker v-if="key === 'not_before' || key === 'deadline'" :time="step.options[key]" :field="key" :label="words[0]" />
                  <code v-else-if="key === 'one_by_one' || key === 'irreversible'" class="vpf-code">{{ optionCode(step, key) }}</code>
                  <template v-else>
                    <input v-model="step.options[key].value" class="vpf-field" :aria-label="words[0]" :placeholder="words[1]" />
                    <code class="vpf-code">{{ optionCode(step, key) }}</code>
                  </template>
                  <span class="vpf-hint">{{ words[2] }}</span>
                </div>
              </div>
            </div>
          </div>
        </article>

        <button type="button" class="vpf-button vpf-add-step" @click="addStep">+ Add a step</button>
      </section>

      <aside class="vpf-side" aria-label="The plan as it will run">
        <div class="vpf-verdict-box" :class="{ bad: result.problems.length }" aria-live="polite">
          <p>{{ verdict }}</p>
          <ul v-if="result.problems.length">
            <li v-for="(problem, i) in result.problems" :key="i">
              <code>{{ problem.reason }}</code>
              <b>{{ problem.step === null ? "the whole plan" : problem.step }}:</b>
              {{ REASONS[problem.reason] }}<template v-if="problem.detail"> ({{ problem.detail }})</template>
            </li>
          </ul>
        </div>
        <div class="vpf-tabs" role="tablist" aria-label="View">
          <button type="button" role="tab" :aria-selected="tab === 'words'" @click="tab = 'words'">In words</button>
          <button type="button" role="tab" :aria-selected="tab === 'file'" @click="tab = 'file'">The file</button>
        </div>
        <div v-if="tab === 'words'" class="vp-doc"><PlanWords :plan="plan" /></div>
        <pre v-else class="vpf-file">{{ text }}</pre>
      </aside>
    </div>
  </div>
</template>
