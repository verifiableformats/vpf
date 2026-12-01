// The checker of VPF 1, as the site runs it in the browser.
//
// It follows section 6 of the specification: first whether the file is a plan at all, then the
// problems of the plan, then what its texts name. Each problem has a reason that does not change,
// the step it is about (null for the whole plan) and, at times, a detail.

/** Every reason, with the sentence the site shows for it. */
export const REASONS = {
  "file.invalid": "The file is not a plan in VPF 1.",
  "plan.wish": "The plan does not say what the person wishes.",
  "plan.steps": "The plan has no step, or more than 200.",
  "start.days": "A schedule has no day.",
  "start.time": "A schedule's time is not HH:MM from 00:00 to 23:59.",
  "start.minutes": "A run every so many minutes is set to 0.",
  "start.paths": "A start on files names no path.",
  "limits.repeats": "Repeats are not 1 to 100.",
  "limits.minutes": "The minutes of a run are not 1 to 10080.",
  "limits.cost": "The cost of a run is not more than 0.",
  "limits.month": "The cost of a month is not more than 0.",
  "step.id": "An id is not 1 to 24 small letters, digits or -, or is asked.",
  "step.duplicate": "Two steps have the same id.",
  "step.do": "A step does not say what to do.",
  "step.run": "An algorithm has no command, or a step done by someone else has one.",
  "step.plan": "A step done by a plan names none, or a step done by someone else names one.",
  "step.agent": "A step no agent does chooses an agent, a model or tools.",
  "step.on_fail": "A step that is not an algorithm has someone behind it.",
  "proof.missing": "A step an agent does has no proof.",
  "proof.misplaced": "A step a person or another plan does carries a proof.",
  "proof.count": "A step has more than 8 proofs.",
  "proof.algorithm": "A proof by an algorithm has neither a command nor needs, or has both.",
  "proof.agent": "A proof by an agent does not say what to look for.",
  "proof.same_agent": "The agent that does a step is the one that judges it.",
  "proof.fields": "A proof has a field of another kind of proof.",
  "need.path": "A need has no path, or its path is outside the folder.",
  "need.at_least": "A need of files asks for at least 0.",
  "need.files": "A need of names does not say which files.",
  "need.headings": "A need of headings names no heading.",
  "reference.unknown": "A text names something that is neither asked nor a step.",
  "reference.not_before": "A text names its own step or a later one where it may not.",
};

const BY = ["agent", "algorithm", "person", "plan"];
const PROVER = ["algorithm", "agent", "person"];
const TOOLS = ["read", "write", "commands", "internet", "screen"];
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const START = { asked: [], schedule: ["days", "time"], every: ["minutes"], files: ["paths"], request: [] };
const NEED = {
  files: { required: ["path"], optional: ["at_least"] },
  folder: { required: ["path"], optional: [] },
  names: { required: ["path", "files"], optional: [] },
  headings: { required: ["path", "headings"], optional: [] },
  repository: { required: ["path"], optional: ["branch"] },
};
const STEP_FIELDS = ["id", "do", "by", "proof", "run", "on_fail", "agent", "model", "tools", "plan"];
const PROOF_FIELDS = ["by", "run", "needs", "check", "agent", "model", "ask"];

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value) => typeof value === "string";
const isCount = (value) => Number.isInteger(value) && value >= 0;
const isTexts = (value) => Array.isArray(value) && value.every(isText);
const blank = (value) => !isText(value) || value.trim() === "";

/** The proofs of a step, as a list. */
export const proofsOf = (step) => (!has(step, "proof") ? [] : Array.isArray(step.proof) ? step.proof : [step.proof]);

/** What makes a parsed file not a plan, as short details; empty when it is one. */
function shape(plan) {
  const wrong = [];
  const only = (object, allowed, where) => {
    for (const key of Object.keys(object)) if (!allowed.includes(key)) wrong.push(`${where}${key} is not a field of VPF 1`);
  };
  const need = (object, key, test, where) => {
    if (!has(object, key)) wrong.push(`${where}${key} is missing`);
    else if (!test(object[key])) wrong.push(`${where}${key} has the wrong type`);
  };
  const may = (object, key, test, where) => {
    if (has(object, key) && !test(object[key])) wrong.push(`${where}${key} has the wrong type`);
  };

  if (!isObject(plan)) return ["the file is not one object"];
  if (plan.$schema !== "vpf/1") return [has(plan, "$schema") ? `$schema is ${JSON.stringify(plan.$schema)}, not "vpf/1"` : "$schema is missing"];
  only(plan, ["$schema", "wish", "start", "limits", "steps"], "");
  need(plan, "wish", isText, "");
  need(plan, "steps", Array.isArray, "");

  if (has(plan, "start")) {
    const start = plan.start;
    if (!isObject(start) || !has(START, start.on)) wrong.push("start.on is not a kind of start");
    else {
      only(start, ["on", ...START[start.on]], "start.");
      const tests = { days: (v) => Array.isArray(v) && v.every((d) => DAYS.includes(d)), time: isText, minutes: isCount, paths: isTexts };
      for (const key of START[start.on]) need(start, key, tests[key], "start.");
    }
  }
  if (has(plan, "limits")) {
    const limits = plan.limits;
    if (!isObject(limits)) wrong.push("limits has the wrong type");
    else {
      only(limits, ["repeats", "minutes", "cost", "month"], "limits.");
      may(limits, "repeats", isCount, "limits.");
      may(limits, "minutes", isCount, "limits.");
      may(limits, "cost", Number.isFinite, "limits.");
      may(limits, "month", Number.isFinite, "limits.");
    }
  }

  (Array.isArray(plan.steps) ? plan.steps : []).forEach((step, n) => {
    const where = `step ${n + 1}: `;
    if (!isObject(step)) { wrong.push(`${where}is not an object`); return; }
    only(step, STEP_FIELDS, where);
    need(step, "id", isText, where);
    need(step, "do", isText, where);
    need(step, "by", (v) => BY.includes(v), where);
    for (const key of ["run", "agent", "model", "plan"]) may(step, key, isText, where);
    may(step, "on_fail", (v) => v === "agent", where);
    may(step, "tools", (v) => Array.isArray(v) && v.every((t) => TOOLS.includes(t)), where);
    may(step, "proof", (v) => isObject(v) || (Array.isArray(v) && v.every(isObject)), where);
    if (has(step, "proof") && !(isObject(step.proof) || Array.isArray(step.proof))) return;
    for (const proof of proofsOf(step)) {
      if (!isObject(proof)) continue;
      only(proof, PROOF_FIELDS, `${where}proof.`);
      need(proof, "by", (v) => PROVER.includes(v), `${where}proof.`);
      for (const key of ["run", "check", "agent", "model", "ask"]) may(proof, key, isText, `${where}proof.`);
      if (!has(proof, "needs")) continue;
      if (!Array.isArray(proof.needs)) { wrong.push(`${where}proof.needs has the wrong type`); continue; }
      for (const item of proof.needs) {
        if (!isObject(item) || !has(NEED, item.need)) { wrong.push(`${where}a need is not a kind of need`); continue; }
        const kind = NEED[item.need];
        only(item, ["need", ...kind.required, ...kind.optional], `${where}need.`);
        const tests = { path: isText, files: isText, headings: isTexts, at_least: isCount, branch: isText };
        for (const key of kind.required) need(item, key, tests[key], `${where}need.`);
        for (const key of kind.optional) may(item, key, tests[key], `${where}need.`);
      }
    }
  });
  return wrong;
}

/** Whether a path stays inside the folder. */
function inside(path) {
  if (blank(path)) return false;
  if (path.startsWith("/") || path.startsWith("\\") || /^[A-Za-z]:/.test(path)) return false;
  return !path.split(/[\\/]/).includes("..");
}

/** The texts of a step that may hold references: its work's, then its proofs'. */
function texts(step) {
  const proofs = [];
  for (const proof of proofsOf(step)) {
    proofs.push(proof.run, proof.check, proof.ask);
    for (const item of proof.needs || []) proofs.push(item.path);
  }
  return { work: [step.do, step.run].filter(isText), proofs: proofs.filter(isText) };
}

/** The problems of a plan given as text. */
export function check(text) {
  const problems = [];
  const add = (step, reason, detail) => {
    if (!problems.some((p) => p.step === step && p.reason === reason)) problems.push({ step, reason, detail });
  };

  let plan;
  try {
    plan = JSON.parse(text);
  } catch (error) {
    add(null, "file.invalid", `not JSON: ${error.message}`);
    return { problems };
  }
  const wrong = shape(plan);
  if (wrong.length) {
    add(null, "file.invalid", wrong.join("; "));
    return { problems };
  }

  if (blank(plan.wish)) add(null, "plan.wish");
  if (plan.steps.length === 0 || plan.steps.length > 200) add(null, "plan.steps");

  const start = plan.start || { on: "asked" };
  if (start.on === "schedule") {
    if (start.days.length === 0) add(null, "start.days");
    if (!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(start.time)) add(null, "start.time");
  }
  if (start.on === "every" && start.minutes === 0) add(null, "start.minutes");
  if (start.on === "files" && start.paths.every(blank)) add(null, "start.paths");

  const limits = plan.limits || {};
  if (has(limits, "repeats") && (limits.repeats < 1 || limits.repeats > 100)) add(null, "limits.repeats");
  if (has(limits, "minutes") && (limits.minutes < 1 || limits.minutes > 10080)) add(null, "limits.minutes");
  if (has(limits, "cost") && !(limits.cost > 0)) add(null, "limits.cost");
  if (has(limits, "month") && !(limits.month > 0)) add(null, "limits.month");

  const seen = new Set();
  plan.steps.forEach((step, n) => {
    const id = step.id || `#${n + 1}`;
    if (!/^[a-z0-9-]{1,24}$/.test(step.id) || step.id === "asked") add(id, "step.id");
    if (seen.has(step.id)) add(id, "step.duplicate");
    seen.add(step.id);
    if (blank(step.do)) add(id, "step.do");
    if (step.by === "algorithm" ? blank(step.run) : has(step, "run")) add(id, "step.run");
    if (step.by === "plan" ? blank(step.plan) : has(step, "plan")) add(id, "step.plan");
    if (step.by !== "agent" && (has(step, "agent") || has(step, "model") || has(step, "tools"))) add(id, "step.agent");
    if (has(step, "on_fail") && step.by !== "algorithm") add(id, "step.on_fail");

    const proofs = proofsOf(step);
    if (step.by === "agent" && proofs.length === 0) add(id, "proof.missing");
    if ((step.by === "person" || step.by === "plan") && proofs.length) add(id, "proof.misplaced");
    if (proofs.length > 8) add(id, "proof.count");
    for (const proof of proofs) {
      const fields = { algorithm: ["run", "needs"], agent: ["check", "agent", "model"], person: ["ask"] }[proof.by];
      if (PROOF_FIELDS.some((key) => key !== "by" && has(proof, key) && !fields.includes(key))) add(id, "proof.fields");
      if (proof.by === "algorithm") {
        const byCommand = has(proof, "run"), byNeeds = Array.isArray(proof.needs) && proof.needs.length > 0;
        if (byCommand === byNeeds || (byCommand && blank(proof.run))) add(id, "proof.algorithm");
        for (const item of proof.needs || []) {
          if (!inside(item.path)) add(id, "need.path");
          if (item.need === "files" && item.at_least === 0) add(id, "need.at_least");
          if (item.need === "names" && blank(item.files)) add(id, "need.files");
          if (item.need === "headings" && (item.headings.length === 0 || item.headings.some(blank))) add(id, "need.headings");
        }
      }
      if (proof.by === "agent") {
        if (blank(proof.check)) add(id, "proof.agent");
        if (has(proof, "agent") && has(step, "agent") && proof.agent === step.agent) add(id, "proof.same_agent");
      }
    }
  });
  if (problems.length) return { problems, plan };

  const ids = plan.steps.map((step) => step.id);
  plan.steps.forEach((step, n) => {
    const { work, proofs } = texts(step);
    // A proof comes after the work it proves, so it may also name its own step's answer.
    const lookAt = [...work.map((text) => [text, n]), ...proofs.map((text) => [text, n + 1])];
    for (const [text, before] of lookAt) {
      for (const match of text.matchAll(/\{\{\s*([^{}\s]+)\s*\}\}/g)) {
        const name = match[1];
        if (name === "asked") continue;
        const at = ids.indexOf(name);
        if (at < 0) add(step.id, "reference.unknown", `{{${name}}}`);
        else if (at >= before) add(step.id, "reference.not_before", `{{${name}}}`);
      }
    }
  });
  return { problems, plan };
}
