// Checks the built site, after `vitepress build docs`.
//
// - The schema is served where its $id says, and llms.txt and llms-full.txt are there.
// - Every page of the specification and every example has its page, and the plan editor has its own.
// - No page shows an empty code span: a plan's references, such as {{id}}, are shown as written.
// - Every link in llms-full.txt names a whole address.
// - Cloudflare serves the built folder, and the site's own page for an address that does not exist.
//
// Run with `node tools/site.mjs`.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "docs", ".vitepress", "dist");
const failures = [];

const schema = JSON.parse(readFileSync(join(root, "schema", "vpf-1.1.schema.json"), "utf8"));
const served = new URL(schema.$id).pathname;
if (!existsSync(join(dist, served))) failures.push(`the schema is not served at ${served}`);
for (const file of ["llms.txt", "llms-full.txt", "sitemap.xml", "favicon.svg"]) {
  if (!existsSync(join(dist, file))) failures.push(`${file} is missing`);
}

const pages = [
  ...["index", "file", "steps", "proofs", "running", "problems", "versions", "conformance"].map((name) =>
    join("specification", "v1", `${name}.html`),
  ),
  ...readdirSync(join(root, "examples"))
    .filter((name) => name.endsWith(".vpf.json"))
    .map((name) => join("examples", name.replace(".vpf.json", ".html"))),
];
pages.push("editor.html");
for (const page of pages) if (!existsSync(join(dist, page))) failures.push(`${page} is missing`);

const html = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? html(path) : name.endsWith(".html") ? [path] : [];
  });
for (const path of html(dist)) {
  if (readFileSync(path, "utf8").includes("<code></code>")) {
    failures.push(`${path.slice(dist.length + 1)} shows an empty code span`);
  }
}
if (!readFileSync(join(dist, "docs", "learn", "steps.html"), "utf8").includes("<code>{{id}}</code>")) {
  failures.push("docs/learn/steps.html does not show {{id}} as written");
}

// llms-full.txt is one file, so a link in it names the whole address of the page it leads to.
for (const match of readFileSync(join(dist, "llms-full.txt"), "utf8").matchAll(/\]\(([^)\s]+)\)|href="([^"]+)"/g)) {
  const target = match[1] ?? match[2];
  if (!/^(https?:|mailto:|#)/.test(target)) failures.push(`llms-full.txt links to ${target}, not a whole address`);
}

// The first page opens with the prompt for agents, which says where every rule is.
const { AGENT_PROMPT } = await import(join(root, "docs", ".vitepress", "theme", "agent-prompt.js"));
for (const place of [
  "https://verifiableplanformat.org/mcp",
  "https://github.com/verifiableformats/vpf/tree/main/skills/vpf-plans",
  "https://verifiableplanformat.org/llms-full.txt",
  "npx -y @verifiableplanformat/vpf check",
]) {
  if (!AGENT_PROMPT.includes(place)) failures.push(`the prompt for agents does not name ${place}`);
}
const first = readFileSync(join(dist, "index.html"), "utf8");
const firstLine = AGENT_PROMPT.split("\n")[0].replaceAll("(", "").replaceAll(")", "");
const shown = first.replace(/<[^>]+>/g, "").replaceAll("(", "").replaceAll(")", "");
if (!shown.includes(firstLine)) failures.push("index.html does not show the prompt for agents");
if (!first.includes("Copy the prompt")) failures.push("index.html has no button to copy the prompt");
if (first.indexOf("Copy the prompt") > first.indexOf("The three questions")) {
  failures.push("index.html shows the prompt for agents after the three questions");
}

// wrangler.jsonc may hold comments, which JSON does not; they stand on their own lines.
const wrangler = JSON.parse(
  readFileSync(join(root, "wrangler.jsonc"), "utf8")
    .split("\n")
    .filter((line) => !line.trim().startsWith("//"))
    .join("\n"),
);
if (join(root, wrangler.assets?.directory ?? "") !== dist) failures.push("wrangler.jsonc does not serve the built site");
if (wrangler.assets?.not_found_handling !== "404-page") failures.push("wrangler.jsonc does not serve the 404 page");
if (!existsSync(join(dist, "404.html"))) failures.push("404.html is missing");

for (const failure of failures) console.error(failure);
if (failures.length) {
  console.error(`${failures.length} problems in the built site`);
  process.exit(1);
}
console.log(`ok: built site, ${pages.length} pages of the specification and examples`);
