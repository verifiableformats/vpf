// Checks the model behind the site's plan editor, without a browser.
//
// - Every example and every valid conformance plan becomes the editor's form and back again without a change.
// - A time the person picks ("in 2 days", a date and a time) becomes the text the file holds, and back.
// - The dates from and until which runs start are picked as dates and written in start.
// - Under each choice, the editor shows the piece of the file it writes.
// - A new plan and a new step are what a person starts from, and the checker finds only what is still to fill in.
//
// Run with `node tools/editor.mjs`.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { check } from "../docs/.vitepress/theme/check.js";
import { codeOf, fromTime, isJsonValue, newPlan, newStep, toForm, toPlan, toTime } from "../docs/.vitepress/theme/editor.js";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));

/** A plan as the editor writes it: one proof is a list of one, and one person is an id. */
function normal(plan) {
  const ids = (value) => (Array.isArray(value) && value.length === 1 ? value[0] : value);
  const proof = (item) => ({ ...item, ...(item.person !== undefined && { person: ids(item.person) }) });
  return {
    ...plan,
    steps: plan.steps.map((step) => ({
      ...step,
      ...(step.person !== undefined && { person: ids(step.person) }),
      ...(step.proof !== undefined && { proof: (Array.isArray(step.proof) ? step.proof : [step.proof]).map(proof) }),
    })),
  };
}

const plans = [
  ...readdirSync(join(root, "examples"))
    .filter((name) => name.endsWith(".vpf.json"))
    .map((name) => join("examples", name)),
  ...readdirSync(join(root, "conformance", "plans"))
    .filter((name) => name.startsWith("valid-"))
    .map((name) => join("conformance", "plans", name)),
];
for (const path of plans) {
  const plan = read(path);
  assert.deepEqual(toPlan(toForm(plan)), normal(plan), `${path} changes in the editor`);
}

assert.deepEqual(toTime("P2D"), { mode: "in", amount: "2", unit: "days", date: "", clock: "", offset: "", text: "" });
assert.deepEqual(toTime("PT3H").unit, "hours");
assert.deepEqual(toTime("PT45M").unit, "minutes");
assert.deepEqual(toTime("P1W").unit, "weeks");
assert.deepEqual(toTime("P1DT12H"), { mode: "text", amount: "", unit: "days", date: "", clock: "", offset: "", text: "P1DT12H" });
assert.deepEqual(toTime("2027-01-15T18:00-03:00"), {
  mode: "at", amount: "", unit: "days", date: "2027-01-15", clock: "18:00", offset: "-03:00", text: "",
});
assert.equal(fromTime({ mode: "in", amount: "3", unit: "hours" }), "PT3H");
assert.equal(fromTime({ mode: "in", amount: "2", unit: "days" }), "P2D");
assert.equal(fromTime({ mode: "in", amount: "0", unit: "days" }), "");
assert.equal(fromTime({ mode: "at", date: "2027-01-15", clock: "18:00", offset: "-03:00" }), "2027-01-15T18:00-03:00");
assert.equal(fromTime({ mode: "at", date: "2027-01-15", clock: "" , offset: "-03:00" }), "");
assert.equal(fromTime({ mode: "text", text: " P1DT12H " }), "P1DT12H");

assert.equal(codeOf("deadline", "P2D"), '"deadline": "P2D"');
assert.equal(codeOf("after", ["numbers", "report"]), '"after": ["numbers", "report"]');
assert.equal(codeOf("start", { on: "schedule", dates: [1], time: "08:00" }), '"start": {"on": "schedule", "dates": [1], "time": "08:00"}');

const fresh = toPlan(newPlan());
assert.deepEqual(
  check(JSON.stringify(fresh)).problems.map((problem) => problem.reason),
  ["plan.wish", "step.do", "proof.agent"],
  "a new plan needs only its words",
);
const dated = toForm(fresh);
assert.equal(dated.start.from.on, false, "a new plan has no start date");
assert.equal(dated.start.from.mode, "at", "a start date is picked on a calendar");
Object.assign(dated.start.from, { on: true, date: "2027-01-15", clock: "08:00", offset: "-03:00" });
assert.deepEqual(toPlan(dated).start, { on: "asked", from: "2027-01-15T08:00-03:00" }, "a start date is written in start");

assert.equal(isJsonValue("3"), true, "a number is kept as JSON");
assert.equal(isJsonValue("[1, 2]"), true, "a list is kept as JSON");
assert.equal(isJsonValue("{{item}}"), false, "a reference is a text");
assert.equal(isJsonValue(" "), false, "a blank is a text");

const added = toForm(fresh);
added.steps.push(newStep(added.steps));
assert.equal(toPlan(added).steps[1].id, "step-2", "a new step has an id no other step has");

console.log(`ok: the editor keeps ${plans.length} plans as they are, and writes times and pieces of the file`);
