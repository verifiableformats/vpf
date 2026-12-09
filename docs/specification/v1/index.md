# Overview

::: warning Draft
This version may still change before it is published.
:::

The key words "MUST", "MUST NOT", "SHOULD", "SHOULD NOT" and "MAY" are to be read as described in
[RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) and [RFC 8174](https://www.rfc-editor.org/rfc/rfc8174) when, and
only when, they appear in capitals.

The Verifiable Plan Format (VPF) is a file format for plans. A person or a machine writes a plan, and a program reads
it, checks it and runs it, step by step. Every step says what is wanted and who does it, and, where it matters, what
proves it is done; a proof is written before the work begins.

## The principle

Every plan, written down or not, is made of three things. Together they are called VEP:

| In VEP    | What it is                    | Where it is written in VPF                          |
| --------- | ----------------------------- | --------------------------------------------------- |
| Vision    | What is wanted.               | `wish` for the whole plan, `do` for each step.      |
| Execution | Who makes it, and the making. | `by`, and the fields that belong to who does it.    |
| Proof     | What shows it was made.       | `proof`.                                            |

VEP is what a plan is. VPF is the file that writes it down, so that any program can run it.

## The four rules

A program that runs a plan MUST keep these rules. The rest of this specification says how.

1. Nothing is done without its proof.
2. The proof comes from what stood before the work: what is true of the world, what the plan said would prove it, and
   whoever gave the vision. Who makes a piece of work may check it, and never sets its measure.
3. Work that is refused goes back to who made it, with the reason.
4. Whoever gave the vision has the last word, and what they approve is the ground of their next wish.

## Terms

- **Plan**: a file in this format.
- **Runner**: a program that runs plans.
- **Checker**: a program that tells whether a file is a plan that may run, and if not, why. A runner MUST check a plan
  before it runs it.
- **Person**: whoever asked for the run and answers for it. A step may also be given to other people, by ids
  ([People](./steps#people)); they do their steps, and the person keeps the last word.
- **Agent**: a program that does work from instructions in words, such as one driven by a language model.
- **Algorithm**: a command, run with no model.
- **Folder**: the directory a run works in. Every path in a plan is inside it.
- **Run**: one time a plan is done, from its first step to its end.
- **Answer**: what a step gave back: a text, and for an agent also the files it changed.
- **Points**: the reasons a proof gives when it refuses work.
