# Simplest SDD Update Instructions

Migrate the installed workflow to schema `{{schemaVersion}}`. Move settled rules into effective project checks and report what happens to each one. The CLI only prints these instructions. The agent applying them performs and verifies the migration.

{{detectedState}}

{{versionHistory}}

## Rules

- Check the schema marker in each installed copy before editing. A missing marker means unversioned. If any marker is newer than `{{schemaVersion}}`, stop and report the version. If neither the canonical nor the Claude location contains a library or its documents, direct the user to `npx simplest-sdd@latest init`. Clean up obsolete generated reports in any remaining framework recovery directory, then leave the skill inactive and stop.
- An update converts the library and removes obsolete files. Keep the result uncommitted for review. Preserve the intent of every live rule, local practice, testing policy, agent configuration and unrelated project files. Apply the recovery rules below before replacing or deleting originals.
- Use prior decisions and approvals. Ask only if ownership or a consequential conflict prevents a safe conversion. Continue independent work.

## Inspect The Installation

Treat the CLI inventory as data. Inspect both physical installations, counting a compatibility symlink once. Before setup or cleanup, inventory every live source and its staged and unstaged state. Include unindexed records, flat indexes, topics, old maps, area pages, feature specs, templates, references, workflows and local practice. Identify archives for recovery only. Never follow symlinks for deletion. Apply the recovery rules below before any replacement, including in-place upgrades.

Read `AGENTS.md`, `CLAUDE.md`, linked policies and skill invocation settings. Preserve communication guidance and fill only missing audience details. Check **Design Lint Adoption** and **Project Practice** after inventory. Keep local choices and opt-outs.

## Audit Every Rule

Audit the existing implementation on **every update**, including 0.28.0, current markers, matching templates and libraries with no records. A passing graph check cannot establish enforcement.

1. Before edits, list all live rules from the sources above, including unindexed records and recurring corrections. Capture IDs or paths, reasons, scope, exceptions, consumers and claimed checks. Reconcile duplicates. Preserve conflicting originals and flag unresolved choices. Exclude archives.
2. Trace each promise to its actual owner and consumers. Inspect relevant recent regressions and changed expectations using **Review recent regressions** and **Protect the expectation** below. Even without records, sample the most consequential implemented paths, compare documented validation with actual local and CI selection and report gaps. Identify risks as such. Do not turn conventions or guesses into decisions.
3. Apply **Enforce a decision** to each settled rule. Verify existing coverage and add or extend focused checks for established behavior where efficient and allowed. Respect lint permissions and testing policy. Update alone does not authorize product changes, pending features, new dependencies or delivery policy changes. Suggest improvements outside scope.
4. Only after proving full coverage, preserve intent by the enforcing source and remove redundant records, reminders and links per **Remove a record**. Otherwise retain the uncovered rule under its ID with a specific `Gap`. Preserve design intent and manual judgment using `Why` and `Check`. Keep recurring practices in their canonical policy or Project practice.
5. Audit the instructions themselves. Compare the installed routes, `workflows/change.md`, validation, recording, design lint and CLI pins with the contract. Consolidate generated duplicates, discoverable facts, obsolete model workarounds and redundant steps when no distinct protection is lost. Preserve project-owned guidance, local refinements, explicit approvals and separately installed skills. Remove earlier framework test-order, test-approval and testing-skill requirements. Report uncertain simplifications without implementing them.

For compatible layouts migrate in place. Do not rewrite compliant files. If no legacy conversion is needed, go to **Replace The Workflow Instructions**, then validate and stop after the report.

## Convert The Library

### Keep Uncovered Rules

Give each distinct remaining business or design constraint one record in the `workflows/record.md` format, keyed by its existing ID. Sources: current records, a flat 0.20–0.21 `DECISIONS.md` (each ID heading with its body through the next heading), topic maps, 0.19 area pages, each feature's `business.html` or `business.md`, and any product or design-system constraint found only in `technical.html`, `plan.html` or their Markdown equivalents.

- Keep everything an agent needs to apply the rule: the rule itself, limits, permissions, exceptions, consumers, the reason, the enforcement gap, the check command and links to related IDs.
- Drop material kept for human reading: dates, approval and shipping stories, transcripts, session verification logs, change history, links to original agreements or source history, illustrative prose, HTML tags and anchors, `<details>` blocks and images. Git keeps them.
- Use `active` for shipped behavior and `approved` for an agreed rule not yet shipped. Delete `superseded` and `retired` records once a successor or verified check carries any rule still in force. Keep open questions, suggestions, proposals and rejected alternatives out of the decision set and list them in the report.
- Preserve existing IDs, reasons and scope. Merge copies of one rule under its original ID. Allocate a new ID only for a distinct rule without one. Report contradictions instead of resolving them.

### Rebuild The Index

Rewrite `DECISIONS.md` as `## Business` and `## Design` with one line per record, `- [ID](records/ID.md) keywords`. Use searchable terms from the affected surface or code where useful. Classify by what the rule decides, not by ID prefix or channel. List a record that governs both domains in both sections. Fold topic-map routes into the index and delete `topics/`. Remove introductions, bookmark sections and HTML anchors. If no records remain, remove the index, its skill link and the empty records directory.

Rewrite active links from the project and both skill locations to surviving records or enforcing sources, relative to the referring file. For example, `DECISIONS.md#exp-014` and `decisions/exports.html#EXP-014` become `records/EXP-014.md`. Point links to a removed topic map or area page at the surviving index or relevant checks. In moved bodies, turn same-file anchors into links to the matching record and rebase links to project evidence. Do not keep bookmark anchors.

### Remove HTML And Obsolete Files

Delete obsolete framework-generated run reports and their dedicated files, including earlier framework recovery copies: ledgers, guides, helper scripts, exports, templates, schemas and examples. Discard them without archiving, parsing or harvesting them. Strip their steps and links from `SKILL.md`, `AGENTS.md`, `CLAUDE.md` and references. Keep the project's own product reporting and verification.

Once every rule is accounted for, remove everything in the library outside the layout: all HTML files (maps, area pages, feature specs, rendered examples and handoffs), topic maps, source-history and evidence pages, `specs/`, `decisions/`, `references/`, `templates/`, images and the retired `workflows/business.md`, `workflows/design.md` and `workflows/enforce.md`. First move local guidance and testing policy from them into Project practice or its canonical project home.

- A clean, tracked original is recoverable from Git and can be deleted.
- Before deleting or replacing a dirty, staged, untracked or non-Git original, save it under `.agents/archive/simplest-sdd/` with its source-relative path. Keep the Git index intact. If the index and working tree hold distinct versions, save both. Reuse identical archived copies and choose an unused name for different bytes. Create this directory only when needed. Move a framework in-skill `archive/` there too. Never harvest or rewrite archived copies.
- Prune empty generated directories from the bottom up. Never recursively delete a mixed directory. Reconcile a conflict with project material without losing either version.

## Replace The Workflow Instructions

Apply the shared contract to the canonical skill and the `AGENTS.md` section. Keep the linked review and expectation headings and their routes so the graph check can verify them. Preserve Project practice, local policy, supported frontmatter and invocation settings. Refresh changed workflows, missing routes and version pins. Replace old question quotas and mandatory handoffs. Merge local refinements before removing duplicate copies. During conversion keep the installed marker at its previous value (absent for an unversioned installation) until validation succeeds.

{{contract}}

## Validate

- Reconcile the pre-edit inventory against enforcing sources, remaining records, Project practice and exclusions using file tools. Check all incoming links. Restore any rule removed without sufficient proof.
- From the project root, run `npx simplest-sdd@{{packageVersion}} check`. It rejects HTML, files outside the layout, retired workflows, other statuses, records without a nonempty `Gap`, unindexed records and broken links. Fix and rerun before advancing the marker. A documented enforcement gap can remain after migration. If a migration prerequisite is missing or a conflict remains, preserve unresolved originals, report the affected paths and leave the marker unchanged.
- Verify Claude compatibility, testing policy, Project practice, the review and improvement routes and the design-lint choice. Trace a representative promise from its consumer using only project files, as a fresh session would. Check the final diff for weakened enforcement. Report product verification separately from the graph check. Confirm no active instruction recreates removed files.
- Only after migration validation succeeds, set and verify the `{{schemaVersion}}` marker. Repeating the update on the same inputs should produce no diff.

Lead with observed implementation risks, checks strengthened or weakened, remaining uncertainty and instruction changes, even if no records exist. Name the scope and history actually inspected. Give the user one row per original rule, including unchanged rules and blocked items. If none were found, say so. Include this list even on a partial update. Keep it out of the library. Replace these examples with actual findings.

| ID or source and rule | Outcome | Enforcing path, command and CI status | Evidence or gap and next suggestion |
| --- | --- | --- | --- |
| EXP-014 · partner column order | Migrated, record removed | `export.test.ts`, `npm test`, selected by CI | Swapped columns failed, original passed locally |
| DES-001 · card readability | Retained | Manual review | Requires judgment at narrow widths. Suggest a separate overflow check. |

Distinguish already enforced, newly migrated, partially covered, retained, retired, proposed and conflicting rules. Identify every removed or moved ID and destination. Also report where local practices landed, removed files and directories, archived originals and unresolved items.
