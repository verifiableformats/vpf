# Ask an agent for a plan

Any agent that can write JSON can write a plan in VPF. Give it the wish and the rules, then check what it writes.

## A request you can copy

```text
Write a plan in VPF (the Verifiable Plan Format, https://verifiableplanformat.org) for this wish:

  <your wish>

Rules:
- The file is JSON with "$schema": "vpf/1", a "wish" and a list of "steps".
- Each step has an "id" (small letters, digits and -), "do" (what to do) and "by":
  "agent", "algorithm" (with "run", a command), "person" or "plan".
- Every agent's step has a "proof", written before the work: "algorithm" with "run" or "needs",
  "agent" with "check", or "person" with "ask". Put the cheapest proof first.
- The agent that judges a step is never the one that did it.
- Give each agent only the "tools" it needs: read, write, commands, internet, screen.

Answer with the file only.
```

The full rules for a language model are at [llms-full.txt](https://verifiableplanformat.org/llms-full.txt), and an
index of every page at [llms.txt](https://verifiableplanformat.org/llms.txt).

## Then check it

Paste the answer in [Check a plan](/docs/tools/check) and read it in words. An agent can write a plan, and only you can
say it is the plan you meant.
