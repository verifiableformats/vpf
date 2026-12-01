// A plan as a person reads it: for each step, what to do, who does it and what proves it.

const WHO = { agent: "An agent", algorithm: "An algorithm", person: "A person", plan: "Another plan" };
const NONE = {
  person: "Their word stands.",
  algorithm: "The command ends without an error.",
  plan: "The other plan's own proofs.",
  agent: "Nothing yet.",
};
const BEHIND = "If the command fails, an agent fixes what stands in the way, and the command runs again as the proof.";

const blank = (text) => typeof text !== "string" || text.trim() === "";
const proofsOf = (step) => (step.proof === undefined ? [] : Array.isArray(step.proof) ? step.proof : [step.proof]);

/** One proof, in words: a kind and the text that goes with it. */
function proofWords(proof) {
  if (proof.by === "algorithm" && !blank(proof.run)) return { says: "A command must pass:", code: proof.run };
  if (proof.by === "algorithm") {
    return { says: "These must be there:", code: (proof.needs || []).map((need) => need.path).join(", ") };
  }
  if (proof.by === "agent") return { says: "Another agent must find this true:", quote: proof.check };
  return blank(proof.ask) ? { says: "The person approves." } : { says: "The person answers yes to:", quote: proof.ask };
}

/** The steps of a plan, in words. */
export function words(plan) {
  return (plan.steps || []).map((step, n) => {
    const proofs = proofsOf(step).map(proofWords);
    return {
      n: n + 1,
      id: step.id,
      what: step.do,
      who: WHO[step.by] || step.by,
      run: step.by === "algorithm" ? step.run : undefined,
      plan: step.by === "plan" ? step.plan : undefined,
      proofs,
      none: proofs.length ? undefined : NONE[step.by],
      behind: step.on_fail === "agent" ? BEHIND : undefined,
    };
  });
}
