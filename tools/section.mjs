// Checks that docs/ keeps the section contract of the family site, verifiableformats.org.
//
// - docs/section.mts names the section, its repository and its schemas, and every schema's $id ends with the
//   address the site serves it at, /schema/<file name>.
// - Every link of its tabs and sidebars is relative to the section and leads to a page in docs/.
// - Its sidebars are in reading order: the first page's comes first.
// - docs/components/index.ts registers the components that the pages use, besides VitePress's own.
//
// Run with `node tools/section.mjs`.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docs = join(root, "docs");
const failures = [];

const { default: section } = await import(join(docs, "section.mts"));

for (const field of ["name", "title", "short", "description", "repository"]) {
  if (typeof section[field] !== "string" || section[field] === "") failures.push(`section.mts has no ${field}`);
}
if (section.name !== "vpf") failures.push(`section.mts names the section ${section.name}, not vpf`);
if (section.repository !== "verifiableformats/vpf") failures.push(`section.mts names the repository ${section.repository}`);

for (const path of section.schemas ?? []) {
  if (!existsSync(join(root, path))) {
    failures.push(`section.mts serves ${path}, which does not exist`);
    continue;
  }
  const id = JSON.parse(readFileSync(join(root, path), "utf8")).$id ?? "";
  if (!id.endsWith(`/schema/${basename(path)}`)) failures.push(`${path} has the $id ${id}, not one under /schema/`);
}
if (!section.schemas?.length) failures.push("section.mts serves no schema");

/** The Markdown page a link of the section leads to: "" is the first page, "x/" the index of x. */
function page(link) {
  const path = link.split("#")[0];
  if (path === "") return "index.md";
  return path.endsWith("/") ? `${path}index.md` : `${path}.md`;
}

function checkLink(where, link) {
  if (typeof link !== "string") return failures.push(`${where} has no link`);
  if (link.startsWith("/") || /^[a-z]+:/.test(link)) return failures.push(`${where} links to ${link}, not a page of the section`);
  if (!existsSync(join(docs, page(link)))) failures.push(`${where} links to ${link}, and docs/${page(link)} does not exist`);
}

function checkItems(where, items) {
  for (const item of items ?? []) {
    if ("link" in item) checkLink(`${where} "${item.text}"`, item.link);
    checkItems(`${where} "${item.text}"`, item.items);
  }
}

checkItems("the tab", section.nav);
const bars = Object.keys(section.sidebar ?? {});
if (bars[0] !== "") failures.push(`the first sidebar is ${JSON.stringify(bars[0])}, not the first page's ("")`);
for (const bar of bars) {
  if (bar.startsWith("/")) failures.push(`the sidebar ${bar} is not relative to the section`);
  checkItems(`the sidebar ${JSON.stringify(bar)}`, section.sidebar[bar]);
}

const components = join(docs, "components", "index.ts");
const registered = existsSync(components)
  ? [...readFileSync(components, "utf8").matchAll(/app\.component\("([A-Za-z]+)"/g)].map((match) => match[1])
  : [];
if (!existsSync(components)) failures.push("docs/components/index.ts is missing");
else if (!/export default function register\(app/.test(readFileSync(components, "utf8"))) {
  failures.push("docs/components/index.ts does not export a default register(app)");
}

// Components that VitePress itself registers.
const builtIn = ["Badge", "ClientOnly", "Content"];

function markdown(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".")) return [];
    const path = join(folder, entry.name);
    return entry.isDirectory() ? markdown(path) : entry.name.endsWith(".md") ? [path] : [];
  });
}
for (const path of markdown(docs)) {
  for (const [, name] of readFileSync(path, "utf8").matchAll(/<([A-Z][A-Za-z]+)[\s/>]/g)) {
    if (!registered.includes(name) && !builtIn.includes(name)) failures.push(`${path.slice(docs.length + 1)} uses <${name}>, which is not registered`);
  }
}

for (const failure of failures) console.error(failure);
if (failures.length) {
  console.error(`${failures.length} problems in the section`);
  process.exit(1);
}
console.log(`ok: the section ${section.name} keeps the contract, ${registered.length} components`);
