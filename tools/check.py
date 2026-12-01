#!/usr/bin/env python3
"""Checks that the repository agrees with itself.

- Every example and every valid conformance plan matches the JSON Schema.
- Every conformance case names a plan file that exists, and every plan file has a case.
- A case the schema alone can refuse is refused by it; a case it cannot is accepted by it.
- Every problem reason a case expects is defined in the specification, and every reason the
  specification defines is expected by at least one case.
- The site lists exactly the reasons the specification defines.
- Every example has a page on the site that shows that very file.
- The site has a page for every part of the specification. The site's build refuses a link to a
  page that does not exist.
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
SCHEMA = ROOT / "schema" / "vpf-1.schema.json"
DOCS = ROOT / "docs"
SPEC_DIR = DOCS / "specification" / "v1"
SPEC = SPEC_DIR / "problems.md"
EXAMPLES = ROOT / "examples"
CONFORMANCE = ROOT / "conformance"
SITE = DOCS / ".vitepress" / "theme" / "check.js"
SPEC_PAGES = ["index", "file", "steps", "proofs", "running", "problems", "versions", "conformance"]

# A reason is written in the specification's table of problems as a row that starts with it.
REASON_ROW = re.compile(r"^\| `([a-z_]+\.[a-z_]+)` +\|", re.MULTILINE)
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

    for name in SPEC_PAGES:
        if not (SPEC_DIR / f"{name}.md").exists():
            fail(f"specification: docs/specification/v1/{name}.md is missing")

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
