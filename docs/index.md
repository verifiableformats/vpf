---
title: What is VPF?
---

# What is VPF?

VPF, the Verifiable Plan Format, is one way to write any plan, so that any program can run it.

<AgentPrompt />

VPF is a file format for plans. A person or a machine writes the plan, and a program reads it, checks it and runs it,
step by step, or a person simply keeps it as their list. Where it matters, a step says how we will know it is done,
before the work begins.

## The smallest plan

A plan can be only a wish and its steps: what to do, and who does it. This one is one person's own, and runs nowhere:

<<< ../examples/moving-house.vpf.json [moving-house.vpf.json]

Proofs come where they matter: when someone else depends on the result, when an agent does the work, or when a step
cannot be undone. [Write a plan](./docs/develop/write-a-plan) shows how to add them.

## The three questions

A plan in VPF answers three questions. Here they are for a team that wants its monthly sales report:

<div class="vpf-box">
  <div class="vpf-v"><b>What do you want?</b><span>“The monthly sales report, sent to the team.”</span><i>wish, do</i></div>
  <div class="vpf-e"><b>Who will do it?</b><span>An agent, an algorithm, a person, or another plan.</span><i>by</i></div>
  <div class="vpf-p"><b>How will we know it is done?</b><span>The report is there, every number matches the sales, and the manager approves it.</span><i>proof</i></div>
</div>

## Why it matters

Agents can now do real work: write a report, fix a test, answer a customer. What they still lack is a common way to
say, before they start, what done means. Without it, the one who did the work is also the one who says it is good.

VPF writes the measure down first. The command that must pass, what another agent must find true and the question a
person will answer are part of the plan, so that every step is proven by something that stood before it.

- **For people**: one file says what will happen and how each step will be checked, in words anyone can read.
- **For agents**: they know what will prove their work before they begin, and refused work comes back with the reasons.
- **For programs**: one format to read, check and run, whatever made the plan.

## VPF and VEP

Every plan is made of a vision, an execution and a proof. Together they are called VEP. VEP is what a plan is, and VPF
is the file that says it, as a score writes music down so that any musician can play it.

## Where to go next

<div class="vpf-cards">
  <a href="./docs/learn/principle"><b>The principle</b>The three things every plan is made of, and the four rules that do not change.</a>
  <a href="./docs/getting-started/first-plan"><b>A first plan</b>One plan, read in words and as the file.</a>
  <a href="./docs/develop/write-a-plan"><b>Write a plan</b>Five steps from a wish to a plan that may run.</a>
  <a href="./docs/tools/check"><b>Check a plan</b>Paste a plan and see what the check finds.</a>
</div>
