// The prompt a person gives their agent before it writes or runs a plan: it says where every rule is.
export const AGENT_PROMPT = `Use VPF, the Verifiable Plan Format (https://verifiableplanformat.org), for the plans I ask you for.

Before you write a plan, get the rules, in the first of these ways you can:
1. Connect the MCP server https://verifiableplanformat.org/mcp. Read vpf_guide first, start from vpf_examples, check every plan with vpf_check and tell it to me with vpf_show.
2. Install the vpf-plans skill from https://github.com/verifiableformats/vpf/tree/main/skills/vpf-plans where you read your skills, and follow it.
3. Read https://verifiableplanformat.org/llms-full.txt.

Then, for every plan:
- Follow those rules. Do not guess a field.
- Write only what the plan needs: give each step its id and who does it yourself, and add a proof only where an agent does the work, someone else depends on the result, or the step cannot be undone.
- Check the plan with vpf_check, or with \`npx -y @verifiableformats/vpf check plan.vpf.json\`, and fix every problem until there is none.
- Give me the file and the plan in plain words: what each step does, who does it and, where it has one, what proves it is done.

Tell me now which of the three ways you used.`;
