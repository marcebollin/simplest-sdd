# Enforce or record a decision

Use this for settled Business and Design decisions, recurring corrections and gaps closed during implementation. Keep the installed schema marker intact.

1. Find the existing owner, check and any record. Resolve material ambiguity first. Apply [Enforce a decision](validation.md#enforce-a-decision) before writing prose. Use the current request and standing permissions, including domain-specific lint-rule maintenance. A conversation alone does not authorize product changes.
2. **Fully enforced.** Keep the decision in the implementation or check. Preserve non-obvious intent near it, for example in a test name explaining who relies on the behavior. Create no record. Remove any redundant reminder in Project practice. Preserve judgment that the check cannot cover. If replacing a record, follow [Remove a record](#remove-a-record) only after verifying full coverage and preserving its intent.
3. **A gap remains.** Save only the uncovered constraint and any context needed to apply it. Amend the existing record first. Give a distinct rule a new stable ID. Keep recurring workflow guidance in Project practice or its canonical policy instead of a product record. Report the gap and suggested improvement.
4. After library edits run `npx simplest-sdd@{{packageVersion}} check` from the project root. Fix errors and rerun. Tell the user which check now owns the decision or which ID remains and why.

## Keep a fallback

Use this format for `records/<ID>.md`.

~~~markdown
# EXP-014

**approved** Partner CSV exports must keep the agreed column order.

- Gap: The exporter has no automated checks. Implementation awaits the partner rollout.
- Why: Partner spreadsheets read columns by position.
- Scope: `exportPartnerCsv` and the partner download. Exclude the admin export.
- Check: Compare the downloaded header with the partner template.
- See: [LST-001](LST-001.md) when changing labels.
~~~

Use `approved` until the behavior ships, then `active`. Require a nonempty `Gap` explaining why reliable enforcement is impractical, incomplete or pending. Other bullets are optional. Mark unverified commands. For Design, name the affected consumers and any shared component in Scope. When judgment matters, use Why for what people should understand and Check for a realistic observation. A shared component or screenshot match alone cannot prove comprehension. Keep history, transcripts, run evidence, HTML and images out of records.

List the record in `DECISIONS.md` on one line under `## Business`, `## Design`, or both. Use searchable terms such as `- [EXP-014](records/EXP-014.md) exportPartnerCsv column order`. The first record creates the index with both headings. Link it from the lookup step in `SKILL.md`.

## Remove a record

When the rule ends or verified enforcement covers it, delete its record and all its index entries. Repair incoming links, including related records and project references. Point useful references to the enforcing source. After the last record, remove the empty index and records directory and restore the plain `DECISIONS.md` mention in `SKILL.md`. Keep unrelated files and guidance intact.
