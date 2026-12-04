// Checks the site's Worker: /mcp answers an MCP client with the MCP server published on npm, and every other address
// is the site's files.
//
// Run with `node tools/worker.mjs` after `npm ci`.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

import worker from "../worker/index.js";

const site = "https://verifiableplanformat.org";
const asked = [];
const env = {
  ASSETS: {
    fetch: async (request) => {
      asked.push(new URL(request.url).pathname);
      return new Response("the site", { status: 200 });
    },
  },
};
const fetchWorker = (input, init) => worker.fetch(new Request(input, init), env);

const transport = new StreamableHTTPClientTransport(new URL(`${site}/mcp`), { fetch: fetchWorker });
const client = new Client({ name: "vpf-site-check", version: "1.0.0" });
await client.connect(transport);
const wanted = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).dependencies[
  "@verifiableplanformat/mcp-server"
];
assert.match(wanted, /^\^\d+\.\d+\.\d+$/, "the site serves the MCP server published on npm");
assert.ok(
  client.getServerVersion()?.version.localeCompare(wanted.slice(1), undefined, { numeric: true }) >= 0,
  `/mcp must serve the MCP server ${wanted}`,
);
const { tools } = await client.listTools();
assert.deepEqual(tools.map((tool) => tool.name).sort(), ["vpf_check", "vpf_examples", "vpf_guide", "vpf_show"]);
const plan = readFileSync(new URL("../conformance/plans/valid-back-to.vpf.json", import.meta.url), "utf8");
const checked = await client.callTool({ name: "vpf_check", arguments: { plan } });
assert.deepEqual(checked.structuredContent, { mayRun: true, problems: [] }, "/mcp must check plans of VPF 1.1");
for (const name of [
  "valid-plan-asked",
  "valid-proof-tools",
  "valid-start-from-until",
  "valid-one-by-one",
  "valid-plan-asked-object-values",
]) {
  const newer = readFileSync(new URL(`../conformance/plans/${name}.vpf.json`, import.meta.url), "utf8");
  const answer = await client.callTool({ name: "vpf_check", arguments: { plan: newer } });
  assert.deepEqual(answer.structuredContent, { mayRun: true, problems: [] }, `/mcp must know the fields of ${name}`);
}
await client.close();
assert.deepEqual(asked, [], "/mcp must not reach the site's files");

for (const path of ["/", "/docs/develop/ask-an-agent", "/schema/vpf-1.1.schema.json", "/mcpx"]) {
  const answer = await fetchWorker(`${site}${path}`);
  assert.equal(await answer.text(), "the site", path);
}
assert.deepEqual(asked, ["/", "/docs/develop/ask-an-agent", "/schema/vpf-1.1.schema.json", "/mcpx"]);

console.log(`ok: /mcp answers with ${tools.length} tools, the rest is the site`);
