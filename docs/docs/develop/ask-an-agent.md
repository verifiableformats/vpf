# Ask an agent for a plan

Any agent that can write JSON can write a plan in VPF. Give it the wish and the rules, then check what it writes.

The quickest way is to paste this prompt into your agent once. It tells the agent where the rules are, in the first
way it can reach them, and to check every plan it writes.

<AgentPrompt />

## Give the agent the skill

The [vpf-plans skill](https://github.com/verifiableplanformat/vpf/tree/main/skills/vpf-plans) teaches an agent to
write, check and explain plans. It follows the open [Agent Skills](https://agentskills.io) format, so any agent that
reads skills can use it: put the `vpf-plans` folder where your agent reads its skills, and ask for a plan in your own
words. The agent reads the skill when the work calls for it, so it follows the rules even when it would not read
these pages.

For Claude Code, on your computer for every project:

```sh
git clone --depth 1 https://github.com/verifiableplanformat/vpf /tmp/vpf
mkdir -p ~/.claude/skills && cp -R /tmp/vpf/skills/vpf-plans ~/.claude/skills/
```

Or for one project only, copy it to `.claude/skills/vpf-plans` in that project. Other agents read skills from their
own folder; their documentation names it.

## Connect the MCP server

The [VPF MCP server](https://github.com/verifiableplanformat/mcp-server) gives any agent that speaks the
[Model Context Protocol](https://modelcontextprotocol.io) four tools: `vpf_guide` for the rules, `vpf_examples` for
plans to start from, `vpf_check` to find every problem, and `vpf_show` to tell a plan in words. None of them touches
your files or the network.

It is online, with no key and nothing to install. Add this address where your app or agent connects to MCP servers:

```text
https://verifiableplanformat.org/mcp
```

Or run it on your computer, with Node.js 20 or later:

```json
{
  "mcpServers": {
    "vpf": { "command": "npx", "args": ["-y", "@verifiableplanformat/mcp-server"] }
  }
}
```

## Or paste a request

```text
Write a plan in VPF (the Verifiable Plan Format, https://verifiableplanformat.org) for this wish:

  <your wish>

Rules:
- The file is JSON with "$schema": "vpf/1.1", a "wish" and a list of "steps".
- Each step has an "id" (small letters, digits and -), "do" (what to do) and "by":
  "agent", "algorithm" (with "run", a command), "person" or "plan".
- Every agent's step has a "proof", written before the work: "algorithm" with "run" or "needs",
  "agent" with "check", or "person" with "ask". Put the cheapest proof first.
- The agent that judges a step is never the one that did it.
- Give each agent only the "tools" it needs: read, write, commands, internet, screen.
- A person's step goes to whoever asks for the run, or to the ids in "person".
- A step waits for the one before it, or for the steps its "after" lists.
- "deadline" is a date with its offset, such as "2027-01-15T18:00-03:00", or a
  duration such as "P7D", never in months or years.
- A step with "choices" decides; later steps say "when": { "<its id>": "<a choice>" }.
- "for_each": "<id>" does a step once per item of that step's answer, with {{item}}.
- An "id" has at most 24 characters. A proof has "run" or "needs", never both.

Answer with the file only.
```

The full rules for a language model are at [llms-full.txt](https://verifiableplanformat.org/llms-full.txt), and an
index of every page at [llms.txt](https://verifiableplanformat.org/llms.txt).

## Then check it

Paste the answer in [Check a plan](/docs/tools/check) and read it in words. An agent can write a plan, and only you can
say it is the plan you meant.
