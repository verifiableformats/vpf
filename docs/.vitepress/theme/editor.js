// The model behind the site's plan editor: a plan as a form a person fills in, and back.
//
// The form keeps every field of VPF 1.1, so a plan opened in the editor is written back as it was. Fields a person
// may leave out are options that are on or off; a time is picked as "in some time" or as a date and a time.

const KINDS = ["agent", "person", "algorithm", "plan"];
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const list = (text) =>
  String(text ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
const joined = (values) => (Array.isArray(values) ? values.join(", ") : String(values ?? ""));
/** One id as itself, several as a list. */
const ids = (text) => {
  const all = list(text);
  return all.length === 1 ? all[0] : all;
};

const UNITS = { minutes: ["PT", "M"], hours: ["PT", "H"], days: ["P", "D"], weeks: ["P", "W"] };

/** A time as the person picks it, from the text a file holds: a duration or a date and time with its offset. */
export function toTime(text) {
  const time = { mode: "in", amount: "", unit: "days", date: "", clock: "", offset: "", text: "" };
  if (typeof text !== "string" || text === "") return time;
  const one = /^P(?:(\d+)([DW])|T(\d+)([HM]))$/.exec(text);
  if (one) {
    const [amount, letter] = one[1] !== undefined ? [one[1], one[2]] : [one[3], one[4]];
    const unit = { D: "days", W: "weeks", H: "hours", M: "minutes" }[letter];
    return { ...time, amount, unit };
  }
  const at = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(Z|[+-]\d{2}:\d{2})$/.exec(text);
  if (at) return { ...time, mode: "at", date: at[1], clock: at[2], offset: at[3] };
  return { ...time, mode: "text", text };
}

/** The offset of the person's own clock, such as -03:00. */
export function localOffset(date = new Date()) {
  const minutes = -date.getTimezoneOffset();
  const size = Math.abs(minutes);
  const two = (number) => String(number).padStart(2, "0");
  return `${minutes < 0 ? "-" : "+"}${two(Math.floor(size / 60))}:${two(size % 60)}`;
}

/** The text a file holds for a time the person picked, or "" while it is not filled in. */
export function fromTime(time) {
  if (time.mode === "text") return String(time.text ?? "").trim();
  if (time.mode === "at") {
    return time.date && time.clock ? `${time.date}T${time.clock}${time.offset || localOffset()}` : "";
  }
  const amount = Number.parseInt(time.amount, 10);
  if (!(amount > 0)) return "";
  const [prefix, letter] = UNITS[time.unit] ?? UNITS.days;
  return `${prefix}${amount}${letter}`;
}

/** JSON on one line, with a space after each colon and comma, as the editor shows a piece of the file. */
export function inline(value) {
  if (Array.isArray(value)) return `[${value.map(inline).join(", ")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value)
      .map(([key, item]) => `${JSON.stringify(key)}: ${inline(item)}`)
      .join(", ")}}`;
  }
  return JSON.stringify(value);
}

/** The piece of the file a choice writes, such as "deadline": "P2D". */
export const codeOf = (key, value) => `${JSON.stringify(key)}: ${inline(value)}`;

const off = () => ({ on: false, value: "" });
const timeOff = () => ({ on: false, ...toTime("") });
/** A date a person picks, off until they turn it on. */
const dateOf = (object, key) => (has(object, key) ? { on: true, ...toTime(object[key]) } : { ...timeOff(), mode: "at" });

/** The dates a start may have: no run starts before from or after until. */
export const START_DATES = ["from", "until"];

/** Whether a text a person typed is a JSON value other than a text: a number, true, false, null, a list or an object. */
export function isJsonValue(text) {
  if (String(text ?? "").trim() === "") return false;
  try {
    return typeof JSON.parse(text) !== "string";
  } catch {
    return false;
  }
}

/** The value a named value of `asked` holds: the JSON it was written as, or the text. */
const valueOf = (field) => (field.json && isJsonValue(field.value) ? JSON.parse(field.value) : field.value);

/** A step's options, the fields a step may go without. */
export const STEP_OPTIONS = ["after", "not_before", "deadline", "choices", "when", "for_each", "one_by_one", "irreversible"];
/** The options that are only on or off. */
const SWITCHES = new Set(["one_by_one", "irreversible"]);

/** A `when` as the editor writes it: "review: yes". */
const answersText = (when) => Object.entries(when).map(([id, answer]) => `${id}: ${answer}`).join(", ");

/** A `when` from what the editor wrote. */
const answersOf = (text) =>
  Object.fromEntries(
    list(text).map((pair) => {
      const at = pair.indexOf(":");
      return at < 0 ? [pair.trim(), ""] : [pair.slice(0, at).trim(), pair.slice(at + 1).trim()];
    }),
  );
const TIMES = new Set(["not_before", "deadline"]);

function needToForm(need) {
  const extra =
    need.need === "files" ? (has(need, "at_least") ? String(need.at_least) : "")
      : need.need === "names" ? need.files ?? ""
        : need.need === "headings" ? joined(need.headings)
          : need.need === "repository" ? need.branch ?? "" : "";
  return { need: need.need, path: need.path ?? "", extra };
}

function needToPlan(need) {
  const written = { need: need.need, path: need.path };
  const extra = String(need.extra ?? "").trim();
  if (need.need === "files" && extra !== "") written.at_least = Number(extra);
  if (need.need === "names") written.files = need.extra;
  if (need.need === "headings") written.headings = list(need.extra);
  if (need.need === "repository" && extra !== "") written.branch = need.extra;
  return written;
}

function proofToForm(proof) {
  const form = {
    kind: proof.by === "algorithm" ? (has(proof, "needs") ? "files" : "algorithm") : proof.by,
    run: proof.run ?? "",
    needs: (proof.needs ?? []).map(needToForm),
    check: proof.check ?? "",
    ask: has(proof, "ask") ? proof.ask : null,
    person: has(proof, "person") ? joined(proof.person) : "",
    agent: proof.agent ?? "",
    model: proof.model ?? "",
    tools: has(proof, "tools") ? [...proof.tools] : null,
    backTo: has(proof, "back_to") ? [...proof.back_to] : null,
    when: has(proof, "when") ? answersText(proof.when) : null,
    open: false,
  };
  return form;
}

function proofToPlan(form) {
  const proof = {};
  if (form.kind === "algorithm") Object.assign(proof, { by: "algorithm", run: form.run });
  if (form.kind === "files") Object.assign(proof, { by: "algorithm", needs: form.needs.map(needToPlan) });
  if (form.kind === "agent") {
    Object.assign(proof, { by: "agent", check: form.check });
    if (form.agent) proof.agent = form.agent;
    if (form.model) proof.model = form.model;
    if (form.tools) proof.tools = [...form.tools];
  }
  if (form.kind === "person") {
    proof.by = "person";
    if (form.ask !== null) proof.ask = form.ask;
    if (list(form.person).length) proof.person = ids(form.person);
  }
  if (form.backTo) proof.back_to = [...form.backTo];
  if (form.when !== null) proof.when = answersOf(form.when);
  return proof;
}

/** A proof a person adds: what fits the step it proves. */
export function newProof(kind) {
  return proofToForm(
    kind === "files" ? { by: "algorithm", needs: [{ need: "files", path: "" }] }
      : kind === "algorithm" ? { by: "algorithm", run: "" }
        : kind === "person" ? { by: "person", ask: "" } : { by: "agent", check: "" },
  );
}

function stepToForm(step) {
  const options = {};
  for (const key of STEP_OPTIONS) {
    if (TIMES.has(key)) options[key] = has(step, key) ? { on: true, ...toTime(step[key]) } : timeOff();
    else if (SWITCHES.has(key)) options[key] = { on: step[key] === true, value: "" };
    else if (key === "when") {
      options[key] = has(step, key) ? { on: true, value: answersText(step.when) } : off();
    } else options[key] = has(step, key) ? { on: true, value: joined(step[key]) } : off();
  }
  const proofs = step.proof === undefined ? [] : Array.isArray(step.proof) ? step.proof : [step.proof];
  return {
    id: step.id ?? "",
    do: step.do ?? "",
    by: KINDS.includes(step.by) ? step.by : "agent",
    run: step.run ?? "",
    onFail: step.on_fail === "agent",
    person: has(step, "person") ? joined(step.person) : "",
    agent: step.agent ?? "",
    model: step.model ?? "",
    tools: has(step, "tools") ? [...step.tools] : null,
    plan: step.plan ?? "",
    asked: typeof step.asked === "string" ? step.asked : null,
    askedFields: step.asked && typeof step.asked === "object"
      ? Object.entries(step.asked).map(([name, value]) => (typeof value === "string" ? { name, value, json: false } : { name, value: JSON.stringify(value), json: true }))
      : null,
    options,
    proofs: proofs.map(proofToForm),
    open: false,
  };
}

function stepToPlan(form) {
  const step = { id: form.id, do: form.do, by: form.by };
  if (form.by === "algorithm") {
    step.run = form.run;
    if (form.onFail) step.on_fail = "agent";
  }
  if (form.by === "person" && list(form.person).length) step.person = ids(form.person);
  if (form.by === "agent") {
    if (form.agent) step.agent = form.agent;
    if (form.model) step.model = form.model;
    if (form.tools) step.tools = [...form.tools];
  }
  if (form.by === "plan") {
    step.plan = form.plan;
    if (form.askedFields) step.asked = Object.fromEntries(form.askedFields.map((field) => [field.name, valueOf(field)]));
    else if (form.asked !== null) step.asked = form.asked;
  }
  for (const key of STEP_OPTIONS) {
    const option = form.options[key];
    if (!option?.on) continue;
    if (TIMES.has(key)) step[key] = fromTime(option);
    else if (SWITCHES.has(key)) step[key] = true;
    else if (key === "after" || key === "choices") step[key] = list(option.value);
    else if (key === "when") step.when = answersOf(option.value);
    else step[key] = option.value;
  }
  if (form.proofs.length) step.proof = form.proofs.map(proofToPlan);
  return step;
}

/** The limits of a run the editor offers. */
export const LIMITS = ["repeats", "deadline", "cost", "month"];

/** A plan as the editor's form. */
export function toForm(plan) {
  const start = plan.start ?? { on: "asked" };
  const limits = {};
  for (const key of LIMITS) {
    const given = plan.limits && has(plan.limits, key);
    limits[key] = key === "deadline"
      ? (given ? { on: true, ...toTime(plan.limits.deadline) } : timeOff())
      : (given ? { on: true, value: String(plan.limits[key]) } : off());
  }
  return {
    wish: plan.wish ?? "",
    start: {
      on: start.on,
      written: has(plan, "start"),
      days: [...(start.days ?? [])],
      dates: joined(start.dates ?? []),
      datesWritten: has(start, "dates"),
      time: start.time ?? "",
      minutes: has(start, "minutes") ? String(start.minutes) : "",
      paths: joined(start.paths ?? []),
      from: dateOf(start, "from"),
      until: dateOf(start, "until"),
    },
    limits,
    limitsWritten: has(plan, "limits"),
    steps: (plan.steps ?? []).map(stepToForm),
  };
}

/** The editor's form as a plan, as the file holds it. */
export function toPlan(form) {
  const plan = { $schema: "vpf/1.1", wish: form.wish };
  const start = form.start;
  if (start.on !== "asked" || start.written || START_DATES.some((key) => start[key].on)) {
    const written = { on: start.on };
    if (start.on === "schedule") {
      if (start.days.length) written.days = [...start.days];
      if (list(start.dates).length || start.datesWritten) written.dates = list(start.dates).map(Number);
      written.time = start.time;
    }
    if (start.on === "every") written.minutes = Number(start.minutes);
    if (start.on === "files") written.paths = list(start.paths);
    for (const key of START_DATES) if (start[key].on) written[key] = fromTime(start[key]);
    plan.start = written;
  }
  const limits = {};
  for (const key of LIMITS) {
    const limit = form.limits[key];
    if (!limit.on) continue;
    limits[key] = key === "deadline" ? fromTime(limit) : Number(limit.value);
  }
  if (Object.keys(limits).length || form.limitsWritten) plan.limits = limits;
  plan.steps = form.steps.map(stepToPlan);
  return plan;
}

/** A new step: an agent's, with an id no other step has. */
export function newStep(steps) {
  const taken = new Set(steps.map((step) => step.id));
  let count = steps.length + 1;
  while (taken.has(`step-${count}`)) count += 1;
  return stepToForm({ id: `step-${count}`, do: "", by: "agent" });
}

/** What a person starts from: a wish to say and one step with a proof to say. */
export function newPlan() {
  return toForm({
    $schema: "vpf/1.1",
    wish: "",
    steps: [{ id: "step-1", do: "", by: "agent", proof: { by: "agent", check: "" } }],
  });
}
