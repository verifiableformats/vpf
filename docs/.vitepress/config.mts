import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type DefaultTheme } from "vitepress";
import section from "../section.mts";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const site = "https://verifiableplanformat.org";
const github = `https://github.com/${section.repository}`;

// VPF's pages as a section of the family site; this preview shows them on their own, from the root.
type Item = DefaultTheme.SidebarItem;

/** A link of the section, as this preview serves it: "" is the first page. */
const fromRoot = (link: string) => `/${link}`;

function rooted(items: Item[]): Item[] {
  return items.map((item) => ({
    ...item,
    ...(item.link === undefined ? {} : { link: fromRoot(item.link) }),
    ...(item.items ? { items: rooted(item.items) } : {}),
  }));
}

const sidebars: [string, Item[]][] = Object.entries(section.sidebar).map(([path, bar]) => [fromRoot(path), rooted(bar)]);

/** A page's text with its links made whole addresses, as one file of every page needs them. */
function wholeLinks(text: string, url: string): string {
  const whole = (target: string) => (/^(https?:|mailto:|#)/.test(target) ? target : new URL(target, url).href);
  return text
    .replace(/\]\(([^)\s]+)\)/g, (_, target: string) => `](${whole(target)})`)
    .replace(/href="([^"]+)"/g, (_, target: string) => `href="${whole(target)}"`);
}

/** Writes llms.txt, the index of the site for language models, and llms-full.txt, every page in full. */
function writeLlmsFiles(outDir: string, pages: string[]): void {
  const order = sidebars.map(([, bar]) => bar).flatMap((bar) =>
    bar.flatMap((group) => (group.items ?? []).map((item) => ({ group: group.text, text: item.text, link: item.link! }))),
  );
  const source = (link: string) => {
    const path = link === "/" ? "index" : link.endsWith("/") ? `${link.slice(1)}index` : link.slice(1);
    return join(root, "docs", `${path}.md`);
  };
  const known = new Set(pages);
  let index = `# ${section.title}\n\n> ${section.description}\n`;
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
    const text = readFileSync(file, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
    full += `\n\n<!-- ${url} -->\n\n${wholeLinks(text, url)}`;
  }
  writeFileSync(join(outDir, "llms.txt"), index);
  writeFileSync(join(outDir, "llms-full.txt"), full.trimStart());
}

export default defineConfig({
  lang: "en",
  title: section.title,
  titleTemplate: `:title · ${section.short}`,
  description: section.description,
  cleanUrls: true,
  appearance: false,
  lastUpdated: false,
  sitemap: { hostname: site },
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    ["link", { rel: "apple-touch-icon", href: "/icons/vpf-icon-180.png" }],
    ["meta", { name: "color-scheme", content: "light" }],
    ["meta", { property: "og:site_name", content: section.title }],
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
    siteTitle: section.short,
    nav: [
      ...section.nav.map(({ text, link, match }) => ({
        text,
        link: fromRoot(link),
        activeMatch: `^/${match ?? (link.includes("/") ? `${link.split("/")[0]}/` : link)}`,
      })),
      {
        text: "v1",
        items: [{ text: "Version 1.1 (draft)", link: "/specification/v1/" }],
      },
    ],
    sidebar: Object.fromEntries(sidebars),
    socialLinks: [{ icon: "github", link: github, ariaLabel: `${section.short} on GitHub` }],
    search: {
      provider: "local",
      options: { detailedView: true },
    },
    editLink: {
      pattern: `${github}/edit/main/docs/:path`,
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
    for (const schema of section.schemas) copyFileSync(join(root, schema), join(config.outDir, "schema", basename(schema)));
    writeLlmsFiles(config.outDir, config.pages);
  },
});

