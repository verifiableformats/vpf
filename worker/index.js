// The site's Worker: /mcp is the VPF MCP server, and every other address is the site's files.

import { handle } from "@verifiableplanformat/mcp-server/http";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/mcp" || pathname === "/mcp/") return handle(request);
    return env.ASSETS.fetch(request);
  },
};
