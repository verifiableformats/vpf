#!/usr/bin/env python3
"""Checks that the repository agrees with itself.

- Every example and every valid conformance plan matches the JSON Schema.
- Every conformance case names a plan file that exists, and every plan file has a case.
- A case the schema alone can refuse is refused by it; a case it cannot is accepted by it.
- Every problem reason a case expects is defined in the specification, and every reason the
  specification defines is expected by at least one case.
- The site lists exactly the reasons the specification defines.
- Every example has a page on the site that shows that very file.
- The examples hold a plan for one's own use, the smallest kind: steps by a person and no proof. The home page and
  the first plan page show it before any other.
- The site has a page for every part of the specification. The site's build refuses a link to a
  page that does not exist.
- Every skill follows the Agent Skills format: a SKILL.md whose front matter has a `name` that is its
  folder's name, and a `description` of at most 1024 characters; its body stays short.
- The skill's reference lists exactly the reasons the specification defines.
- The pages and skills install the published packages by their names, not from GitHub repositories nor
  from the old npm scope, and none says they are not published.
- The pages link to each other, and import code snippets, relative to the page, so that they work as a section
  of the family site as well as on their own.
- Every page of the site that the skills link to exists.
- No image carries embedded metadata: PNG files keep only the chunks that draw them, and SVG
  files have no metadata element.

Run with `python3 tools/check.py`. It needs the `jsonschema` package.
"""

from __future__ import annotations

import json
import re
import struct
import sys
from pathlib import Path

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parent.parent
SCHEMA = ROOT / "schema" / "vpf-1.1.schema.json"
DOCS = ROOT / "docs"
SPEC_DIR = DOCS / "specification" / "v1"
SPEC = SPEC_DIR / "problems.md"
EXAMPLES = ROOT / "examples"
CONFORMANCE = ROOT / "conformance"
SITE = DOCS / "components" / "check.js"
SKILLS = ROOT / "skills"
SKILL_REFERENCE = SKILLS / "vpf-plans" / "references" / "format.md"
SKILL_NAME = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
SPEC_PAGES = ["index", "file", "steps", "proofs", "running", "problems", "versions", "conformance"]

# A reason is written in the specification's table of problems as a row that starts with it.
REASON_ROW = re.compile(r"^\| `([a-z_]+\.[a-z_]+)` +\|", re.MULTILINE)
# A command that runs a package straight from a GitHub repository, where the published package should be.
FROM_GITHUB = re.compile(r"github:(verifiableplanformat|verifiableformats)/")
NOT_PUBLISHED = re.compile(r"not published", re.IGNORECASE)
# The npm scope the packages left for @verifiableformats; its packages are deprecated.
OLD_SCOPE = re.compile(r"@verifiableplanformat/")
# A link or a code snippet that starts at the site's root, which breaks when the pages are a section of a larger site.
FROM_ROOT = re.compile(r"\]\(/|^<<< @/", re.MULTILINE)
# An address of a page of the site, on either of its hosts, as the skill gives it.
SITE_PAGE = re.compile(r"https://(?:verifiableformats\.org/vpf|verifiableplanformat\.org)(/[^\s)`'\"]*)")
# Addresses the site serves that are not pages.
NOT_PAGES = ("/schema/", "/mcp", "/llms")
# The site's checker keeps its reasons in one object, a key per line.
SITE_REASON = re.compile(r'^\s+"([a-z_]+\.[a-z_]+)": "', re.MULTILINE)


def load(path: Path) -> object:
    with path.open(encoding="utf-8") as file:
        return json.load(file)


# The PNG chunks that draw an image. Any other chunk is metadata.
PNG_DRAWING = {b"IHDR", b"PLTE", b"tRNS", b"IDAT", b"IEND"}


def png_chunks(path: Path) -> list[bytes]:
    data = path.read_bytes()
    chunks, at = [], 8
    while at < len(data):
        length, kind = struct.unpack(">I4s", data[at : at + 8])
        chunks.append(kind)
        at += 12 + length
    return chunks


def front_matter(text: str) -> tuple[dict[str, str], str] | None:
    """The top-level fields of a Markdown file's front matter, and its body; None without front matter."""
    match = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.DOTALL)
    if not match:
        return None
    fields = {}
    for line in match.group(1).splitlines():
        key, colon, value = line.partition(":")
        if colon and not line.startswith((" ", "\t")):
            fields[key.strip()] = value.strip()
    return fields, match.group(2)


def skill_problems(folder: Path) -> list[str]:
    """What keeps a skill folder from following the Agent Skills format."""
    path = folder / "SKILL.md"
    if not path.exists():
        return ["has no SKILL.md"]
    parsed = front_matter(path.read_text(encoding="utf-8"))
    if parsed is None:
        return ["SKILL.md has no front matter"]
    fields, body = parsed
    problems = []
    name, description = fields.get("name", ""), fields.get("description", "")
    if name != folder.name or len(name) > 64 or not SKILL_NAME.match(name):
        problems.append(f"name {name!r} is not the folder's name in small letters, digits and single -")
    if not description or len(description) > 1024:
        problems.append("description is missing or longer than 1024 characters")
    if len(body.splitlines()) > 500:
        problems.append("SKILL.md is longer than 500 lines; move detail to references/")
    for link in re.findall(r"\]\((references/[^)#]+)", body):
        if not (folder / link).exists():
            problems.append(f"links {link}, which does not exist")
    return problems


def main() -> int:
    failures: list[str] = []
    fail = failures.append

    schema = load(SCHEMA)
    Draft202012Validator.check_schema(schema)
    validator = Draft202012Validator(schema)

    def schema_errors(path: Path) -> list[str]:
        try:
            plan = load(path)
        except json.JSONDecodeError as error:
            return [f"not JSON: {error}"]
        return [error.message for error in validator.iter_errors(plan)]

    examples = sorted(EXAMPLES.glob("*.vpf.json"))
    if len(examples) < 8:
        fail(f"examples: expected at least 8, found {len(examples)}")
    for path in examples:
        for message in schema_errors(path):
            fail(f"{path.relative_to(ROOT)}: {message}")

    spec_reasons = set(REASON_ROW.findall(SPEC.read_text(encoding="utf-8")))
    if not spec_reasons:
        fail("spec: no reasons found in the table of problems")

    cases = load(CONFORMANCE / "cases.json")
    plans = {path.name for path in (CONFORMANCE / "plans").glob("*.vpf.json")}
    named: set[str] = set()
    expected_reasons: set[str] = set()
    for case in cases["cases"]:
        name = case["plan"]
        named.add(name)
        path = CONFORMANCE / "plans" / name
        if not path.exists():
            fail(f"conformance: {name} is named by a case and does not exist")
            continue
        reasons = case.get("reasons", [])
        expected_reasons.update(reasons)
        for reason in reasons:
            if reason not in spec_reasons:
                fail(f"conformance: {name} expects {reason}, which the specification does not define")
        errors = schema_errors(path)
        if case["valid"]:
            if reasons:
                fail(f"conformance: {name} is valid and expects reasons")
            for message in errors:
                fail(f"conformance: {name} is valid and the schema refuses it: {message}")
        elif case.get("schema", False) and not errors:
            fail(f"conformance: {name} says the schema refuses it, and the schema accepts it")
        elif not case.get("schema", False) and errors:
            fail(f"conformance: {name} says only a checker refuses it, and the schema refuses it: {errors[0]}")
        if not case["valid"] and not reasons:
            fail(f"conformance: {name} is invalid and expects no reason")
    for name in sorted(plans - named):
        fail(f"conformance: {name} has no case")
    for reason in sorted(spec_reasons - expected_reasons):
        fail(f"conformance: no case expects {reason}")

    site_reasons = set(SITE_REASON.findall(SITE.read_text(encoding="utf-8")))
    for reason in sorted(spec_reasons - site_reasons):
        fail(f"site: {reason} is in the specification and not on the site")
    for reason in sorted(site_reasons - spec_reasons):
        fail(f"site: {reason} is on the site and not in the specification")

    for path in examples:
        name = path.name.removesuffix(".vpf.json")
        page = DOCS / "examples" / f"{name}.md"
        if not page.exists():
            fail(f"examples/{path.name}: has no page docs/examples/{name}.md")
        elif f"examples/{path.name}" not in page.read_text(encoding="utf-8"):
            fail(f"docs/examples/{name}.md: does not show examples/{path.name}")

    def smallest(plan: object) -> bool:
        steps = plan.get("steps", []) if isinstance(plan, dict) else []
        return bool(steps) and all(step.get("by") == "person" and "proof" not in step for step in steps)

    own = [path for path in examples if smallest(load(path))]
    if not own:
        fail("examples: none is a plan for one's own use, with steps by a person and no proof")
    for page in (DOCS / "index.md", DOCS / "docs" / "getting-started" / "first-plan.md"):
        text = page.read_text(encoding="utf-8")
        shown = [text.find(f"examples/{path.name}") for path in examples]
        first = min((at for at in shown if at >= 0), default=-1)
        if not own or first < 0 or first != text.find(f"examples/{own[0].name}"):
            fail(f"{page.relative_to(ROOT)}: does not show the smallest plan before any other")

    skills = sorted(path for path in SKILLS.iterdir() if path.is_dir()) if SKILLS.exists() else []
    if not skills:
        fail("skills: there is no skill")
    for folder in skills:
        for problem in skill_problems(folder):
            fail(f"skills/{folder.name}: {problem}")

    skill_reasons = set(REASON_ROW.findall(SKILL_REFERENCE.read_text(encoding="utf-8"))) if SKILL_REFERENCE.exists() else set()
    for reason in sorted(spec_reasons - skill_reasons):
        fail(f"skills: {reason} is in the specification and not in {SKILL_REFERENCE.relative_to(ROOT)}")
    for reason in sorted(skill_reasons - spec_reasons):
        fail(f"skills: {reason} is in {SKILL_REFERENCE.relative_to(ROOT)} and not in the specification")

    for name in SPEC_PAGES:
        if not (SPEC_DIR / f"{name}.md").exists():
            fail(f"specification: docs/specification/v1/{name}.md is missing")

    texts = sorted(
        path
        for folder in (DOCS, SKILLS)
        for path in folder.rglob("*.md")
        if "node_modules" not in path.parts and "dist" not in path.parts
    )
    for path in texts:
        text = path.read_text(encoding="utf-8")
        if FROM_GITHUB.search(text):
            fail(f"{path.relative_to(ROOT)}: installs from a GitHub repository, not the published package")
        if NOT_PUBLISHED.search(text):
            fail(f"{path.relative_to(ROOT)}: says a package is not published")
        if OLD_SCOPE.search(text):
            fail(f"{path.relative_to(ROOT)}: installs a package from the old npm scope @verifiableplanformat")
        if DOCS in path.parents and FROM_ROOT.search(text):
            fail(f"{path.relative_to(ROOT)}: links from the site's root, not relative to the page")

    for path in sorted(SKILLS.rglob("*.md")):
        for link in SITE_PAGE.finditer(path.read_text(encoding="utf-8")):
            page = link.group(1).rstrip(".,").split("#")[0]
            if page.startswith(NOT_PAGES):
                continue
            page = page.strip("/")
            if not (DOCS / f"{page}.md").exists() and not (DOCS / page / "index.md").exists():
                fail(f"{path.relative_to(ROOT)}: links to {link.group(0)}, a page the site does not have")

    for path in sorted(p for p in ROOT.rglob("*.png") if "node_modules" not in p.parts and "dist" not in p.parts):
        extra = sorted({kind.decode("latin-1") for kind in png_chunks(path)} - {k.decode() for k in PNG_DRAWING})
        if extra:
            fail(f"{path.relative_to(ROOT)}: carries metadata chunks {', '.join(extra)}")
    for path in sorted(p for p in ROOT.rglob("*.svg") if "node_modules" not in p.parts and "dist" not in p.parts):
        if "<metadata" in path.read_text(encoding="utf-8"):
            fail(f"{path.relative_to(ROOT)}: carries a metadata element")

    for failure in failures:
        print(failure, file=sys.stderr)
    if failures:
        print(f"{len(failures)} problems", file=sys.stderr)
        return 1
    print(f"ok: {len(examples)} examples, {len(cases['cases'])} conformance cases, {len(spec_reasons)} reasons")
    return 0


if __name__ == "__main__":
    sys.exit(main())
