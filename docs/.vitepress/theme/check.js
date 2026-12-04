// The checker of VPF 1.1, as the site runs it in the browser.
//
// It follows section 6 of the specification: first whether the file is a plan at all, then the
// problems of the plan, then what its texts name. Each problem has a reason that does not change,
// the step it is about (null for the whole plan) and, at times, a detail.

/** Every reason, with the sentence the site shows for it. */
export const REASONS = {
  "file.invalid": "The file is not a plan in VPF 1.1.",
  "plan.wish": "The plan does not say what the person wishes.",
  "plan.steps": "The plan has no step, or more than 200.",
  "start.days": "A schedule names no day of the week and no day of the month.",
  "start.dates": "A day of the month is not 1 to 31, or is named twice.",
  "start.time": "A schedule's time is not HH:MM from 00:00 to 23:59.",
  "start.minutes": "A run every so many minutes is set to 0.",
  "start.paths": "A start on files names no path.",
  "start.from": "When runs may start from is not a date and time with its offset.",
  "start.until": "When runs may start until is not a date and time with its offset, or is not after from.",
  "limits.repeats": "Repeats are not 1 to 100.",
  "limits.deadline": "The deadline of a run is neither a date and time with its offset nor a duration above zero.",
  "limits.cost": "The cost of a run is not more than 0.",
  "limits.month": "The cost of a month is not more than 0.",
  "step.id": "An id is not 1 to 24 small letters, digits or -, or is asked or item.",
  "step.duplicate": "Two steps have the same id.",
  "step.do": "A step does not say what to do.",
  "step.run": "An algorithm has no command, or a step done by someone else has one.",
  "step.plan": "A step done by a plan names none, or a step done by someone else names one or says what it asks one; or what a plan's step asks is blank, an object with no field, or has a field with a blank name.",
  "step.agent": "A step no agent does chooses an agent, a model or tools.",
  "step.on_fail": "A step that is not an algorithm has someone behind it.",
  "step.person": "A step that is not a person's names a person, or names a blank id, no id or an id twice.",
  "step.after": "A step waits for a step that is not written before it, or names one twice.",
  "step.deadline": "A deadline is neither a date and time with its offset nor a duration above zero.",
  "step.not_before": "When a step may start is neither a date and time with its offset nor a duration above zero, or is a date not before its deadline.",
  "step.choices": "A step has fewer than 2 choices, a blank one, or one twice.",
  "step.when": "A step is not for one answer of a step it waits for and that has that choice.",
  "step.for_each": "A step is done for each item of a step it does not wait for.",
  "step.one_by_one": "A step does its items one by one but is not done for each item.",
  "proof.missing": "A step an agent does has no proof, or only proofs for one answer of a choice.",
  "proof.count": "A step has more than 8 proofs.",
  "proof.algorithm": "A proof by an algorithm has neither a command nor needs, or has both.",
  "proof.agent": "A proof by an agent does not say what to look for.",
  "proof.same_agent": "The agent that does a step is the one that judges it.",
  "proof.fields": "A proof has a field of another kind of proof.",
  "proof.tools": "The agent that proves is given a kind of tool other than read and internet.",
  "proof.person": "A proof by a person names a blank id, no id or an id twice.",
  "proof.back_to": "A proof sends work back to no step, to a step twice, to a step its step does not wait for or that cannot be undone, or from a step done for each item.",
  "proof.when": "A proof is not for one answer of its own step or one it waits for, that has that choice.",
  "need.path": "A need has no path, or its path is outside the folder.",
  "need.at_least": "A need of files asks for at least 0.",
  "need.files": "A need of names does not say which files.",
  "need.headings": "A need of headings names no heading.",
  "reference.unknown": "A text names something that is neither asked nor a step.",
  "reference.not_before": "A text names its own step or a later one where it may not.",
  "reference.not_waited": "A text names an earlier step that its step does not wait for.",
  "reference.item": "A text names item in a step that is not done for each item.",
};

const BY = ["agent", "algorithm", "person", "plan"];
const PROVER = ["algorithm", "agent", "person"];
const TOOLS = ["read", "write", "commands", "internet", "screen"];
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const START = { asked: [], schedule: ["days", "dates", "time"], every: ["minutes"], files: ["paths"], request: [] };
/** The fields of a start that it may leave out. */
const START_OPTIONAL = ["days", "dates"];
const NEED = {
  files: { required: ["path"], optional: ["at_least"] },
  folder: { required: ["path"], optional: [] },
  names: { required: ["path", "files"], optional: [] },
  headings: { required: ["path", "headings"], optional: [] },
  repository: { required: ["path"], optional: ["branch"] },
};
const STEP_FIELDS = [
  "id", "do", "by", "proof", "after", "deadline", "not_before", "choices", "when", "for_each", "one_by_one",
  "irreversible", "run", "on_fail", "agent", "model", "tools", "person", "plan", "asked",
];
const PROOF_FIELDS = ["by", "run", "needs", "check", "agent", "model", "tools", "ask", "person", "back_to", "when"];
/** The kinds of tools an agent that proves may have: it only reads. */
const JUDGE_TOOLS = ["read", "internet"];

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value) => typeof value === "string";
const isCount = (value) => Number.isInteger(value) && value >= 0;
const isTexts = (value) => Array.isArray(value) && value.every(isText);
const isIds = (value) => isText(value) || isTexts(value);
const isAnswers = (value) => isObject(value) && Object.values(value).every(isText);
const blank = (value) => !isText(value) || value.trim() === "";

/** Every text inside a JSON value: itself, or the texts of its items and fields, however deep. */
const textsIn = (value) =>
  isText(value) ? [value] : Array.isArray(value) ? value.flatMap(textsIn) : isObject(value) ? Object.values(value).flatMap(textsIn) : [];
/** The texts of what a plan's step asks: the text, or every text inside the object. */
const askedTexts = (asked) => (asked === undefined ? [] : textsIn(asked));
/** Whether what a plan's step asks says nothing: a blank text, an object with no field, or a field with a blank name. */
const blankAsked = (asked) => (isText(asked) ? blank(asked) : Object.keys(asked).length === 0 || Object.keys(asked).some(blank));

/** The proofs of a step, as a list. */
export const proofsOf = (step) => (!has(step, "proof") ? [] : Array.isArray(step.proof) ? step.proof : [step.proof]);

/** What makes a parsed file not a plan, as short details; empty when it is one. */
function shape(plan) {
  const wrong = [];
  const only = (object, allowed, where) => {
    for (const key of Object.keys(object)) if (!allowed.includes(key)) wrong.push(`${where}${key} is not a field of VPF 1.1`);
  };
  const need = (object, key, test, where) => {
    if (!has(object, key)) wrong.push(`${where}${key} is missing`);
    else if (!test(object[key])) wrong.push(`${where}${key} has the wrong type`);
  };
  const may = (object, key, test, where) => {
    if (has(object, key) && !test(object[key])) wrong.push(`${where}${key} has the wrong type`);
  };

  if (!isObject(plan)) return ["the file is not one object"];
  if (plan.$schema !== "vpf/1.1") return [has(plan, "$schema") ? `$schema is ${JSON.stringify(plan.$schema)}, not "vpf/1.1"` : "$schema is missing"];
  only(plan, ["$schema", "wish", "start", "limits", "steps"], "");
  need(plan, "wish", isText, "");
  need(plan, "steps", Array.isArray, "");

  if (has(plan, "start")) {
    const start = plan.start;
    if (!isObject(start) || !has(START, start.on)) wrong.push("start.on is not a kind of start");
    else {
      only(start, ["on", "from", "until", ...START[start.on]], "start.");
      may(start, "from", isText, "start.");
      may(start, "until", isText, "start.");
      const tests = {
        days: (v) => Array.isArray(v) && v.every((d) => DAYS.includes(d)),
        dates: (v) => Array.isArray(v) && v.every(Number.isInteger),
        time: isText,
        minutes: isCount,
        paths: isTexts,
      };
      for (const key of START[start.on]) (START_OPTIONAL.includes(key) ? may : need)(start, key, tests[key], "start.");
    }
  }
  if (has(plan, "limits")) {
    const limits = plan.limits;
    if (!isObject(limits)) wrong.push("limits has the wrong type");
    else {
      only(limits, ["repeats", "deadline", "cost", "month"], "limits.");
      may(limits, "repeats", isCount, "limits.");
      may(limits, "deadline", isText, "limits.");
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
    for (const key of ["run", "agent", "model", "plan", "deadline", "not_before", "for_each"]) may(step, key, isText, where);
    may(step, "asked", (v) => isText(v) || isObject(v), where);
    may(step, "one_by_one", (v) => typeof v === "boolean", where);
    may(step, "irreversible", (v) => typeof v === "boolean", where);
    for (const key of ["after", "choices"]) may(step, key, isTexts, where);
    may(step, "when", isAnswers, where);
    may(step, "person", isIds, where);
    may(step, "on_fail", (v) => v === "agent", where);
    may(step, "tools", (v) => Array.isArray(v) && v.every((t) => TOOLS.includes(t)), where);
    may(step, "proof", (v) => isObject(v) || (Array.isArray(v) && v.every(isObject)), where);
    if (has(step, "proof") && !(isObject(step.proof) || Array.isArray(step.proof))) return;
    for (const proof of proofsOf(step)) {
      if (!isObject(proof)) continue;
      only(proof, PROOF_FIELDS, `${where}proof.`);
      need(proof, "by", (v) => PROVER.includes(v), `${where}proof.`);
      for (const key of ["run", "check", "agent", "model", "ask"]) may(proof, key, isText, `${where}proof.`);
      may(proof, "person", isIds, `${where}proof.`);
      may(proof, "back_to", isTexts, `${where}proof.`);
      may(proof, "when", isAnswers, `${where}proof.`);
      may(proof, "tools", (v) => Array.isArray(v) && v.every((t) => TOOLS.includes(t)), `${where}proof.`);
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

/** Whether a text is a deadline: a date and time with its offset, or a duration above zero. */
export function isDeadline(text) {
  if (!isText(text)) return false;
  const duration = /^P(?:(\d+)W|(?:(\d+)D)?(?:T(\d+H)?(\d+M)?(\d+S)?)?)$/.exec(text);
  if (duration) {
    if (text.endsWith("T")) return false;
    const numbers = duration.slice(1).filter((part) => part !== undefined).map((part) => parseInt(part, 10));
    return numbers.length > 0 && numbers.some((number) => number > 0);
  }
  const date = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-](\d{2}):(\d{2}))$/.exec(text);
  if (!date) return false;
  const [year, month, day, hour, minute, second = "0", offsetHour = "0", offsetMinute = "0"] = date.slice(1).map((part) => part ?? undefined);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][Number(month) - 1];
  return Number(month) >= 1 && Number(month) <= 12 && Number(day) >= 1 && Number(day) <= days
    && Number(hour) <= 23 && Number(minute) <= 59 && Number(second) <= 59
    && Number(offsetHour) <= 23 && Number(offsetMinute) <= 59;
}

/** Whether a text is a deadline written as a date and time, not as a duration. */
const isDate = (text) => isDeadline(text) && !text.startsWith("P");

/** The moment a date and time names, in seconds since 1970 in UTC. */
function instant(text) {
  const [, year, month, day, hour, minute, second = "0", zone, sign, offsetHour = "0", offsetMinute = "0"] =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(Z|([+-])(\d{2}):(\d{2}))$/.exec(text);
  const offset = zone === "Z" ? 0 : (sign === "-" ? -1 : 1) * (Number(offsetHour) * 3600 + Number(offsetMinute) * 60);
  return Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second)) / 1000 - offset;
}

/**
 * For each step, the places of the steps it waits for: those its `after` names, or the step written
 * before it, and every step those wait for in turn. A name that is not an earlier step is left out.
 */
export function waitedFor(steps) {
  const ids = steps.map((step) => step.id);
  const waited = [];
  steps.forEach((step, n) => {
    const direct = Array.isArray(step.after)
      ? step.after.map((name) => ids.indexOf(name)).filter((at) => at >= 0 && at < n)
      : n > 0 ? [n - 1] : [];
    const all = new Set();
    for (const at of direct) {
      all.add(at);
      for (const before of waited[at]) all.add(before);
    }
    waited.push(all);
  });
  return waited;
}

/** Whether ids name one person or more, none blank and none twice. */
const goodIds = (ids) => {
  const list = isText(ids) ? [ids] : ids;
  return list.length > 0 && !list.some(blank) && new Set(list).size === list.length;
};

/** The ids of who does a step or a proof, as a list. */
const idsOf = (ids) => (isText(ids) ? [ids] : Array.isArray(ids) ? ids : []);

/** The texts of a step that may hold references: its work's, then its proofs'. */
function texts(step) {
  const proofs = [];
  for (const proof of proofsOf(step)) {
    proofs.push(proof.run, proof.check, proof.ask, proof.agent, ...idsOf(proof.person));
    for (const item of proof.needs || []) proofs.push(item.path);
  }
  const work = [step.do, step.run, step.agent, ...askedTexts(step.asked), ...idsOf(step.person)];
  return { work: work.filter(isText), proofs: proofs.filter(isText) };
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
    const dates = start.dates || [];
    if ((start.days || []).length + dates.length === 0) add(null, "start.days");
    if (dates.some((d) => d < 1 || d > 31) || new Set(dates).size !== dates.length) add(null, "start.dates");
    if (!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(start.time)) add(null, "start.time");
  }
  if (start.on === "every" && start.minutes === 0) add(null, "start.minutes");
  if (start.on === "files" && start.paths.every(blank)) add(null, "start.paths");
  if (has(start, "from") && !isDate(start.from)) add(null, "start.from");
  if (has(start, "until") && (!isDate(start.until) || (has(start, "from") && isDate(start.from) && instant(start.until) <= instant(start.from)))) {
    add(null, "start.until");
  }

  const limits = plan.limits || {};
  if (has(limits, "repeats") && (limits.repeats < 1 || limits.repeats > 100)) add(null, "limits.repeats");
  if (has(limits, "deadline") && !isDeadline(limits.deadline)) add(null, "limits.deadline");
  if (has(limits, "cost") && !(limits.cost > 0)) add(null, "limits.cost");
  if (has(limits, "month") && !(limits.month > 0)) add(null, "limits.month");

  const ids = plan.steps.map((step) => step.id);
  const waited = waitedFor(plan.steps);
  const seen = new Set();
  plan.steps.forEach((step, n) => {
    const id = step.id || `#${n + 1}`;
    if (!/^[a-z0-9-]{1,24}$/.test(step.id) || step.id === "asked" || step.id === "item") add(id, "step.id");
    if (seen.has(step.id)) add(id, "step.duplicate");
    seen.add(step.id);
    if (blank(step.do)) add(id, "step.do");
    if (step.by === "algorithm" ? blank(step.run) : has(step, "run")) add(id, "step.run");
    if (step.by === "plan" ? blank(step.plan) || (has(step, "asked") && blankAsked(step.asked)) : has(step, "plan") || has(step, "asked")) {
      add(id, "step.plan");
    }
    if (step.by !== "agent" && (has(step, "agent") || has(step, "model") || has(step, "tools"))) add(id, "step.agent");
    if (has(step, "on_fail") && step.by !== "algorithm") add(id, "step.on_fail");
    if (has(step, "person") && (step.by !== "person" || !goodIds(step.person))) add(id, "step.person");
    if (has(step, "after")) {
      const earlier = ids.slice(0, n);
      if (step.after.some((name) => !earlier.includes(name)) || new Set(step.after).size !== step.after.length) add(id, "step.after");
    }
    if (has(step, "deadline") && !isDeadline(step.deadline)) add(id, "step.deadline");
    if (has(step, "not_before")) {
      const late = isDate(step.not_before) && isDate(step.deadline) && instant(step.not_before) >= instant(step.deadline);
      if (!isDeadline(step.not_before) || late) add(id, "step.not_before");
    }
    if (has(step, "choices") && (step.choices.length < 2 || step.choices.some(blank) || new Set(step.choices).size !== step.choices.length)) {
      add(id, "step.choices");
    }
    // Whether `when` is one answer of a step this step waits for, or of this step for a proof, that has that choice.
    const forOneAnswer = (when, own = false) => {
      const [name, ...more] = Object.keys(when);
      const at = ids.indexOf(name);
      const asked = at >= 0 ? plan.steps[at] : null;
      const known = waited[n].has(at) || (own && at === n);
      const fits = asked && known && Array.isArray(asked.choices) && asked.choices.includes(when[name]);
      return name !== undefined && more.length === 0 && Boolean(fits);
    };
    if (has(step, "when") && !forOneAnswer(step.when)) add(id, "step.when");
    if (has(step, "for_each") && !waited[n].has(ids.indexOf(step.for_each))) add(id, "step.for_each");
    if (has(step, "one_by_one") && !has(step, "for_each")) add(id, "step.one_by_one");

    const proofs = proofsOf(step);
    if (step.by === "agent" && proofs.every((proof) => has(proof, "when"))) add(id, "proof.missing");
    if (proofs.length > 8) add(id, "proof.count");
    for (const proof of proofs) {
      const fields = { algorithm: ["run", "needs"], agent: ["check", "agent", "model", "tools"], person: ["ask", "person"] }[proof.by];
      if (PROOF_FIELDS.some((key) => !["by", "back_to", "when"].includes(key) && has(proof, key) && !fields.includes(key))) {
        add(id, "proof.fields");
      }
      if (proof.by === "agent" && has(proof, "tools") && proof.tools.some((tool) => !JUDGE_TOOLS.includes(tool))) {
        add(id, "proof.tools");
      }
      if (has(proof, "back_to")) {
        const back = proof.back_to;
        const waits = back.every((name) => waited[n].has(ids.indexOf(name)) && plan.steps[ids.indexOf(name)].irreversible !== true);
        if (back.length === 0 || new Set(back).size !== back.length || !waits || has(step, "for_each")) add(id, "proof.back_to");
      }
      if (has(proof, "when") && !forOneAnswer(proof.when, true)) add(id, "proof.when");
      if (proof.by === "person" && has(proof, "person") && !goodIds(proof.person)) add(id, "proof.person");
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

  plan.steps.forEach((step, n) => {
    const { work, proofs } = texts(step);
    // A proof comes after the work it proves, so it may also name its own step's answer.
    const lookAt = [...work.map((text) => [text, false]), ...proofs.map((text) => [text, true])];
    for (const [text, inProof] of lookAt) {
      for (const match of text.matchAll(/\{\{\s*([^{}\s]+)\s*\}\}/g)) {
        const name = match[1];
        const [base, ...fields] = name.split(".");
        const shown = `{{${name}}}`;
        if (fields.some((field) => field === "")) { add(step.id, "reference.unknown", shown); continue; }
        if (base === "asked") continue;
        if (base === "item") {
          if (!has(step, "for_each")) add(step.id, "reference.item", shown);
          continue;
        }
        const at = ids.indexOf(base);
        if (at < 0) add(step.id, "reference.unknown", shown);
        else if (waited[n].has(at) || (inProof && at === n)) continue;
        else if (at > n || (at === n && !inProof)) add(step.id, "reference.not_before", shown);
        else add(step.id, "reference.not_waited", shown);
      }
    }
  });
  return { problems, plan };
}
