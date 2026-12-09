// How VPF appears on verifiableformats.org, under /vpf/. Every link is relative to this folder: "" is its first page.

const examples: [string, string][] = [
  ["moving-house", "Moving house"],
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

export default {
  name: "vpf",
  title: "Verifiable Plan Format",
  short: "VPF",
  description:
    "VPF is an open file format for plans: every step says what is wanted, who does it and what proves it is done.",
  repository: "verifiableformats/vpf",
  schemas: ["schema/vpf-1.1.schema.json"],
  nav: [
    { text: "Documentation", link: "", match: "($|docs/)" },
    { text: "Specification", link: "specification/v1/" },
    { text: "Examples", link: "examples/" },
    { text: "Editor", link: "editor" },
    { text: "Community", link: "community/contributing", match: "community/" },
  ],
  sidebar: {
    "": [
      {
        text: "Get started",
        items: [
          { text: "What is VPF?", link: "" },
          { text: "A first plan", link: "docs/getting-started/first-plan" },
        ],
      },
      {
        text: "About VPF",
        items: [
          { text: "The principle", link: "docs/learn/principle" },
          { text: "Steps", link: "docs/learn/steps" },
          { text: "Proofs", link: "docs/learn/proofs" },
          { text: "How a plan runs", link: "docs/learn/running" },
          { text: "Versioning", link: "docs/learn/versioning" },
        ],
      },
      {
        text: "Write plans",
        items: [
          { text: "Write a plan", link: "docs/develop/write-a-plan" },
          { text: "Ask an agent for a plan", link: "docs/develop/ask-an-agent" },
        ],
      },
      {
        text: "Tools",
        items: [
          { text: "Check a plan", link: "docs/tools/check" },
          { text: "JSON Schema", link: "docs/tools/schema" },
          { text: "SDKs and runners", link: "docs/sdk" },
        ],
      },
    ],
    "specification/": [
      {
        text: "Version 1.1 (draft)",
        items: [
          { text: "Overview", link: "specification/v1/" },
          { text: "The file", link: "specification/v1/file" },
          { text: "Steps", link: "specification/v1/steps" },
          { text: "Proofs", link: "specification/v1/proofs" },
          { text: "Running a plan", link: "specification/v1/running" },
          { text: "Problems", link: "specification/v1/problems" },
          { text: "Versions", link: "specification/v1/versions" },
          { text: "Conformance", link: "specification/v1/conformance" },
        ],
      },
    ],
    "examples/": [
      { text: "Examples", items: [{ text: "Overview", link: "examples/" }] },
      { text: "Plans", items: examples.map(([name, text]) => ({ text, link: `examples/${name}` })) },
    ],
    "community/": [
      {
        text: "Community",
        items: [
          { text: "Contributing", link: "community/contributing" },
          { text: "How the format changes", link: "community/changes" },
          { text: "License", link: "community/license" },
        ],
      },
    ],
  },
};
