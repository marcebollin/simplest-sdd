# Simplest SDD Init Instructions

Install Simplest SDD schema `{{schemaVersion}}` in the current project. The CLI only prints these instructions. The agent applying them creates the guidance, the skill and the Claude compatibility link.

## Rules

Preserve the project's instructions, testing policy, configuration, skills and documents. Keep `AGENTS.md` and `.agents/skills/` canonical. If either the canonical or the Claude location already holds a Simplest SDD skill, a decision index, records or an older decision library, run `npx simplest-sdd@latest update` instead. A preserved library can be reactivated this way.

## Inspect The Project And Its Checks

Read the project instructions, README and manifests. Identify who uses the product and what would hurt them most if it failed. Consult the implementation, checks, CI and relevant recent fixes. Follow **Project Practice** below to map checks to risks. Verify the commands you can and report gaps. Installation can finish without a test runner. Resolve design checks with **Design Lint Adoption** below.

## Ask Only What You Need

A clear installation needs no questions. Ask only about an unresolved choice that would change the installed guidance. Group the questions and recommend an answer where the evidence supports one. Apply the enforcement and recording workflow to business and design decisions the user states or confirms, including in this request. A repository convention alone is not a decision. With no remaining gaps, create no index or `records/`.

## Make `AGENTS.md` Canonical Without Losing Content

Keep the existing instructions and merge unique Claude content as described in Claude Compatibility. With no instructions, create a concise `AGENTS.md` from the project facts you found. Add the route and the audience brief below.

{{contract}}

## Validate

- Verify the schema marker, skill frontmatter, the `AGENTS.md` route and audience brief, the regular `CLAUDE.md` import and the relative Claude skill link.
- Confirm Project practice connects consequential failures to real checks or linked instructions, and holds the design-lint choice. The graph check verifies the library structure. Report product verification separately.
- From the project root, run `npx simplest-sdd@{{packageVersion}} check`. Fix errors and rerun. A fresh install creates no HTML or empty directories.
- Report the installed files, available checks, design-lint choice and result, inferred project facts and any missing verification. Suggest the smallest useful improvement for missing or weak checks.
