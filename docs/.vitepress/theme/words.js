// A plan as a person reads it: for each step, what to do, who does it and what proves it.

const WHO = { agent: "An agent", algorithm: "An algorithm", person: "The person who asked", plan: "Another plan" };
const NONE = {
  person: "Their word stands.",
  algorithm: "The command ends without an error.",
  plan: "The other plan's own proofs.",
  agent: "Nothing yet.",
};
const BEHIND = "If the command fails, an agent fixes what stands in the way, and the command runs again as the proof.";

const blank = (text) => typeof text !== "string" || text.trim() === "";
const proofsOf = (step) => (step.proof === undefined ? [] : Array.isArray(step.proof) ? step.proof : [step.proof]);

/** Ids of people, in words: "ana", "ana and bruno", "ana, bruno and carla"; or with "or". */
function names(ids, lastWith = "and") {
  const list = Array.isArray(ids) ? ids : [ids];
  return list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} ${lastWith} ${list[list.length - 1]}`;
}

const UNITS = { W: "week", D: "day", H: "hour", M: "minute", S: "second" };

/** A duration in words, "7 days", or a date and time, "2027-01-15 18:00 (-03:00)". */
function timeWords(text) {
  if (text.startsWith("P")) {
    const parts = [...text.replace("T", "").matchAll(/(\d+)([WDHMS])/g)]
      .filter((part) => Number(part[1]) > 0)
      .map((part) => `${Number(part[1])} ${UNITS[part[2]]}${Number(part[1]) === 1 ? "" : "s"}`);
    return names(parts);
  }
  const [date, time = ""] = text.split("T");
  const zone = /(Z|[+-]\d{2}:\d{2})$/.exec(time)?.[1] ?? "";
  return `${date} ${time.slice(0, 5)} (${zone === "Z" ? "UTC" : zone})`;
}

/** A deadline, in words: "within 7 days", or "by 2027-01-15 18:00 (-03:00)". */
export function deadlineWords(text) {
  if (typeof text !== "string") return "";
  return `${text.startsWith("P") ? "within" : "by"} ${timeWords(text)}`;
}

/**
 * The soonest a step may start, in words: "Not before 7 days after slab.", or "Not before 2027-03-10 08:00 (-03:00).".
 * `waits` are the steps it waits for first, as written.
 */
export function notBeforeWords(text, waits) {
  if (typeof text !== "string") return "";
  if (!text.startsWith("P")) return `Not before ${timeWords(text)}.`;
  return `Not before ${timeWords(text)} after ${waits.length ? names(waits) : "the run starts"}.`;
}

/** When a step starts and whether it runs, in words; empty when it simply follows the step before it. */
function whenWords(step, waits) {
  const said = [];
  if (Array.isArray(step.after)) {
    said.push(step.after.length ? `After ${names(step.after)}.` : "At the start of the run, beside the other steps.");
  }
  if (step.when && typeof step.when === "object") {
    for (const [id, answer] of Object.entries(step.when)) said.push(`Only when ${id} answers “${answer}”.`);
  }
  if (!blank(step.for_each)) {
    said.push(`Once for each item of ${step.for_each}, ${step.one_by_one === true ? "one after the other" : "all at the same time"}.`);
  }
  if (!blank(step.not_before)) said.push(notBeforeWords(step.not_before, waits));
  if (!blank(step.deadline)) said.push(`It must be done ${deadlineWords(step.deadline)}.`);
  if (step.irreversible === true) said.push("It cannot be undone: the person who asked approves before it starts.");
  return said;
}

/** One proof, in words: a kind and the text that goes with it. */
function proofWords(proof) {
  if (proof.by === "algorithm" && !blank(proof.run)) return { says: "A command must pass:", code: proof.run };
  if (proof.by === "algorithm") {
    return { says: "These must be there:", code: (proof.needs || []).map((need) => need.path).join(", ") };
  }
  if (proof.by === "agent") {
    const web = Array.isArray(proof.tools) && proof.tools.includes("internet");
    return { says: `Another agent${web ? ", which may read the web," : ""} must find this true:`, quote: proof.check };
  }
  // Any one of a group answers for all.
  const who = proof.person === undefined ? "The person who asked" : names(proof.person, "or");
  return blank(proof.ask) ? { says: `${who} approves.` } : { says: `${who} answers yes to:`, quote: proof.ask };
}

/** The steps of a plan, in words. */
export function words(plan) {
  return (plan.steps || []).map((step, n) => {
    const proofs = proofsOf(step).map((proof) => {
      const said = { ...proofWords(proof) };
      if (proof.when && typeof proof.when === "object") {
        said.when = Object.entries(proof.when).map(([id, answer]) => `Only when ${id} answers “${answer}”.`).join(" ");
      }
      const back = Array.isArray(proof.back_to) && proof.back_to.length ? proof.back_to : undefined;
      if (back) said.back = `If it refuses, the work may go back to ${names(back, "or")}.`;
      return said;
    });
    return {
      n: n + 1,
      id: step.id,
      what: step.do,
      who: step.by === "person" && step.person !== undefined
        ? `${names(step.person)}${Array.isArray(step.person) && step.person.length > 1 ? ", together" : ""}`
        : WHO[step.by] || step.by,
      choices: Array.isArray(step.choices) ? step.choices : undefined,
      when: whenWords(step, Array.isArray(step.after) ? step.after : n > 0 ? [plan.steps[n - 1].id] : []),
      run: step.by === "algorithm" ? step.run : undefined,
      plan: step.by === "plan" ? step.plan : undefined,
      asked: step.by !== "plan" ? undefined
        : step.asked && typeof step.asked === "object" ? Object.keys(step.asked).sort().map((name) => `${name}: ${typeof step.asked[name] === "string" ? step.asked[name] : JSON.stringify(step.asked[name])}`).join(", ")
          : !blank(step.asked) ? step.asked : undefined,
      proofs,
      none: proofs.length ? undefined : NONE[step.by],
      behind: step.on_fail === "agent" ? BEHIND : undefined,
    };
  });
}
