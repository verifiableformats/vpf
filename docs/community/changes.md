# How the format changes

The format changes in the open, and every change is written down before it is made.

## A change to the format

1. **An issue.** Say what a plan cannot say today, with a plan that shows it. Say what it would change for the plans
   that already exist.
2. **A pull request.** Change the specification, the JSON Schema, the conformance cases and the site's checker
   together, so that they keep agreeing. The checks fail when they do not.
3. **A review.** A change is merged when the maintainers agree it keeps the [principle](../docs/learn/principle): the
   three things and the four rules do not change.

## Versions

A change that only adds an optional field or a new kind goes into the next minor version, such as `vpf/1.2`. A change
that makes a valid plan invalid, or changes what one means, waits for the next major version. See
[Versioning](../docs/learn/versioning).

## Draft and published

Version 1.1 is a draft. While it is, it may change in any way. When it is published, the version and its conformance
cases are fixed, and later changes follow the rules above.
