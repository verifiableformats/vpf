# Versioning

Every plan names its version in `$schema`. This version is `vpf/1.1`.

- A later version that only adds optional fields or new kinds keeps the major number, and is written `vpf/1.2`,
  `vpf/1.3` and so on. A plan written for `vpf/1.1` stays valid.
- A change that makes a valid plan invalid, or changes what a valid plan means, takes a new major number, such as
  `vpf/2`.
- A runner refuses a major version it does not know, so a plan never runs under rules it was not written for.

Version 1.1 replaces the first draft, `vpf/1`, which is not read any more: a plan that still says `vpf/1` changes its
`$schema` to `vpf/1.1` and is checked again.

Version 1.1 is a draft until it is published. Until then it may still change; the
[specification](../../specification/v1/) says so on every page.

See [how the format changes](../../community/changes) for how a version is proposed and published.
