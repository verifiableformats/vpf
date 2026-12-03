import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type DefaultTheme } from "vitepress";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const site = "https://verifiableplanformat.org";
const github = "https://github.com/verifiableplanformat";

// The examples, in the order the site lists them, with the title of each page.
const examples: [string, string][] = [
  ["monthly-sales-report", "Monthly sales report"],
  ["weekly-stock-count", "Weekly stock count"],
  ["supplier-invoices", "Supplier invoices"],
  ["new-employee-onboarding", "New employee onboarding"],
  ["hiring", "Hiring"],
  ["support-inbox-triage", "Support inbox triage"],
  ["blog-post", "Blog post"],
  ["help-pages-translation", "Help pages translation"],
  ["market-research-brief", "Market research brief"],
  ["product-photo-captions", "Product photo captions"],
  ["software-release", "Software release"],
  ["failing-test-fix", "Failing test fix"],
];

const documentation: DefaultTheme.SidebarItem[] = [
  {
    text: "Get started",
    items: [
      { text: "What is VPF?", link: "/" },
      { text: "A first plan", link: "/docs/getting-started/first-plan" },
    ],
  },
  {
    text: "About VPF",
    items: [
      { text: "The principle", link: "/docs/learn/principle" },
      { text: "Steps", link: "/docs/learn/steps" },
      { text: "Proofs", link: "/docs/learn/proofs" },
      { text: "How a plan runs", link: "/docs/learn/running" },
      { text: "Versioning", link: "/docs/learn/versioning" },
    ],
  },
  {
    text: "Write plans",
    items: [
      { text: "Write a plan", link: "/docs/develop/write-a-plan" },
      { text: "Ask an agent for a plan", link: "/docs/develop/ask-an-agent" },
    ],
  },
  {
    text: "Tools",
    items: [
      { text: "Check a plan", link: "/docs/tools/check" },
      { text: "JSON Schema", link: "/docs/tools/schema" },
      { text: "SDKs and runners", link: "/docs/sdk" },
    ],
  },
];

const specification: DefaultTheme.SidebarItem[] = [
  {
    text: "Version 1.1 (draft)",
    items: [
      { text: "Overview", link: "/specification/v1/" },
      { text: "The file", link: "/specification/v1/file" },
      { text: "Steps", link: "/specification/v1/steps" },
      { text: "Proofs", link: "/specification/v1/proofs" },
      { text: "Running a plan", link: "/specification/v1/running" },
      { text: "Problems", link: "/specification/v1/problems" },
      { text: "Versions", link: "/specification/v1/versions" },
      { text: "Conformance", link: "/specification/v1/conformance" },
    ],
  },
];

const examplePages: DefaultTheme.SidebarItem[] = [
  { text: "Examples", items: [{ text: "Overview", link: "/examples/" }] },
  { text: "Plans", items: examples.map(([name, text]) => ({ text, link: `/examples/${name}` })) },
];

const community: DefaultTheme.SidebarItem[] = [
  {
    text: "Community",
    items: [
      { text: "Contributing", link: "/community/contributing" },
      { text: "How the format changes", link: "/community/changes" },
      { text: "License", link: "/community/license" },
    ],
  },
];

/** Writes llms.txt, the index of the site for language models, and llms-full.txt, every page in full. */
function writeLlmsFiles(outDir: string, pages: string[]): void {
  const order = [documentation, specification, examplePages, community].flatMap((bar) =>
    bar.flatMap((group) => (group.items ?? []).map((item) => ({ group: group.text, text: item.text, link: item.link! }))),
  );
  const source = (link: string) => {
    const path = link === "/" ? "index" : link.endsWith("/") ? `${link.slice(1)}index` : link.slice(1);
    return join(root, "docs", `${path}.md`);
  };
  const known = new Set(pages);
  let index = "# Verifiable Plan Format\n\n> VPF is an open file format for plans: every step says what is wanted, who does it and what proves it is done.\n";
  let full = "";
  let group = "";
  for (const page of order) {
    const file = source(page.link);
    const relative = file.slice(join(root, "docs").length + 1);
    if (!known.has(relative)) continue;
    if (page.group !== group) {
      group = page.group ?? "";
      index += `\n## ${group}\n\n`;
    }
    const url = `${site}${page.link === "/" ? "/" : page.link}`;
    index += `- [${page.text}](${url})\n`;
    full += `\n\n<!-- ${url} -->\n\n${readFileSync(file, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "")}`;
  }
  writeFileSync(join(outDir, "llms.txt"), index);
  writeFileSync(join(outDir, "llms-full.txt"), full.trimStart());
}

export default defineConfig({
  lang: "en",
  title: "Verifiable Plan Format",
  titleTemplate: ":title · VPF",
  description: "VPF is an open file format for plans: every step says what is wanted, who does it and what proves it is done.",
  cleanUrls: true,
  appearance: false,
  lastUpdated: false,
  sitemap: { hostname: site },
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    ["link", { rel: "apple-touch-icon", href: "/icons/vpf-icon-180.png" }],
    ["meta", { name: "color-scheme", content: "light" }],
    ["meta", { property: "og:site_name", content: "Verifiable Plan Format" }],
    ["meta", { property: "og:image", content: `${site}/icons/vpf-icon-512.png` }],
    ["link", { rel: "preconnect", href: "https://fonts.googleapis.com" }],
    ["link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" }],
    [
      "link",
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap",
      },
    ],
  ],
  markdown: {
    config(md) {
      // A plan's references are written {{id}}. In inline code they are shown as they are, not read as Vue's.
      const render = md.renderer.rules.code_inline!;
      md.renderer.rules.code_inline = (...args) => render(...args).replace("<code", "<code v-pre");
    },
  },
  vite: {
    server: { fs: { allow: [root] } },
  },
  themeConfig: {
    logo: { src: "/icons/vpf-mark.svg", alt: "" },
    siteTitle: "VPF",
    nav: [
      { text: "Documentation", link: "/", activeMatch: "^/($|docs/)" },
      { text: "Specification", link: "/specification/v1/", activeMatch: "^/specification/" },
      { text: "Examples", link: "/examples/", activeMatch: "^/examples/" },
      { text: "Editor", link: "/editor", activeMatch: "^/editor" },
      { text: "Community", link: "/community/contributing", activeMatch: "^/community/" },
      {
        text: "v1",
        items: [{ text: "Version 1.1 (draft)", link: "/specification/v1/" }],
      },
    ],
    sidebar: {
      "/specification/": specification,
      "/examples/": examplePages,
      "/community/": community,
      "/": documentation,
    },
    socialLinks: [{ icon: "github", link: github, ariaLabel: "VPF on GitHub" }],
    search: {
      provider: "local",
      options: { detailedView: true },
    },
    editLink: {
      pattern: `${github}/vpf/edit/main/docs/:path`,
      text: "Edit this page on GitHub",
    },
    outline: { level: [2, 3], label: "On this page" },
    docFooter: { prev: "Previous", next: "Next" },
    footer: {
      message: "Code, schema and examples under the Apache License 2.0. Guide text also under CC BY 4.0.",
      copyright: "VPF 1.1 is a draft and is not published yet.",
    },
  },
  buildEnd(config) {
    mkdirSync(join(config.outDir, "schema"), { recursive: true });
    copyFileSync(join(root, "schema", "vpf-1.1.schema.json"), join(config.outDir, "schema", "vpf-1.1.schema.json"));
    writeLlmsFiles(config.outDir, config.pages);
  },
});

export { examples };
