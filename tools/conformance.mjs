// Runs the site's checker over every conformance case and every example.
//
// A valid plan must have no problem. An invalid plan must have at least the reasons its case
// lists. Every example must have no problem. Run with `node tools/conformance.mjs`.

import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { check } = await import(join(root, "docs", ".vitepress", "theme", "check.js"));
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

for (const failure of failures) console.error(failure);
if (failures.length) {
  console.error(`${failures.length} of ${cases.length} cases failed`);
  process.exit(1);
}
console.log(`ok: ${cases.length} conformance cases, ${examples.length} examples`);
