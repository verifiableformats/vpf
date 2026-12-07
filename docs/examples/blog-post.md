<script setup>
import plan from "../../examples/blog-post.vpf.json";
</script>

# Blog post

An agent writes a post in the company's voice, and it is published only after a person approves it.

## In words

<PlanWords :plan="plan" />

## The file

<<< ../../examples/blog-post.vpf.json [blog-post.vpf.json]

## Why it is written this way

The proofs go from the cheapest to the dearest: the file, a word count, another agent reading it against the voice guide, then a person.

The agent's check says what to compare with what: the post with the voice guide, and its facts with `blog/facts.md`.
The work is told to take its facts from the same file, so work done well can pass, and a fact made up cannot.
