// Runs the site's checker over every conformance case and every example.
//
// A valid plan must have no problem. An invalid plan must have at least the reasons its case
// lists. Every example, and every plan a skill shows, must have no problem. Run with `node tools/conformance.mjs`.

import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { check } = await import(join(root, "docs", "components", "check.js"));
const { cases } = JSON.parse(readFileSync(join(root, "conformance", "cases.json"), "utf8"));

const failures = [];
for (const item of cases) {
  const text = readFileSync(join(root, "conformance", "plans", item.plan), "utf8");
  const found = new Set(check(text).problems.map((problem) => problem.reason));
  if (item.valid && found.size) {
    failures.push(`${item.plan}: valid, and the checker found ${[...found].join(", ")}`);
  }
  if (!item.valid) {
    const missing = item.reasons.filter((reason) => !found.has(reason));
    if (missing.length) {
      failures.push(`${item.plan}: expected ${missing.join(", ")}, found ${[...found].join(", ") || "nothing"}`);
    }
  }
}

const examples = readdirSync(join(root, "examples")).filter((name) => name.endsWith(".vpf.json"));
for (const name of examples) {
  const found = check(readFileSync(join(root, "examples", name), "utf8")).problems;
  for (const problem of found) {
    failures.push(`examples/${name}: ${problem.reason} on ${problem.step ?? "the whole plan"}${problem.detail ? ` (${problem.detail})` : ""}`);
  }
}

// Every plan a skill shows, in a json block, may run.
const skillFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? skillFiles(join(dir, entry.name)) : entry.name.endsWith(".md") ? [join(dir, entry.name)] : [],
  );
let skillPlans = 0;
// A skill shows the smallest plan too, so that agents do not add proofs no one needs.
let smallPlans = 0;
for (const file of skillFiles(join(root, "skills"))) {
  for (const block of readFileSync(file, "utf8").matchAll(/```json\n([\s\S]*?)```/g)) {
    if (!block[1].includes('"$schema"')) continue;
    skillPlans += 1;
    const plan = check(block[1]).plan;
    if (plan && plan.steps.every((step) => step.proof === undefined)) smallPlans += 1;
    for (const problem of check(block[1]).problems) {
      failures.push(`${file.slice(root.length + 1)}: a plan it shows has ${problem.reason} on ${problem.step ?? "the whole plan"}`);
    }
  }
}
if (skillPlans === 0) failures.push("skills: no skill shows a plan");
if (smallPlans === 0) failures.push("skills: no skill shows a plan with no proof");

for (const failure of failures) console.error(failure);
if (failures.length) {
  console.error(`${failures.length} of ${cases.length} cases failed`);
  process.exit(1);
}
console.log(`ok: ${cases.length} conformance cases, ${examples.length} examples, ${skillPlans} plans in skills`);
