# Simplest SDD Update Instructions

Migrate the installed workflow to schema `{{schemaVersion}}`. Decisions are now written for agents only: terse Markdown records with no HTML or material kept for human reading. The CLI only prints these instructions. The agent applying them performs and verifies the migration.

{{detectedState}}

{{versionHistory}}

## Rules

- Check the schema marker in each installed copy before editing. A missing marker means unversioned. If any marker is newer than `{{schemaVersion}}`, stop and report the version. If neither the canonical nor the Claude location contains a library or its documents, direct the user to `npx simplest-sdd@latest init`. Clean up obsolete generated reports in any remaining framework recovery directory, then leave the skill inactive and stop.
- An update converts the library and removes obsolete files. Keep the result uncommitted for review. Preserve every rule, its ID, local practice, testing policy, agent configuration and unrelated project files.
- Use prior decisions and approvals. Ask only if ownership or a consequential conflict prevents a safe conversion. Continue independent work.

## Inspect The Installation

Inspect `AGENTS.md`, `CLAUDE.md`, the canonical skill and any physical Claude copy. Count a compatibility symlink once. Read local instructions, testing commands and invocation settings before rewriting the entrypoint. Inventory the original files and their staged and unstaged Git state: `DECISIONS.md` (index or flat file), `records/`, `topics/`, every other file in the library, the 0.19 `index.html` and `decisions/` pages, feature `specs/`, `references/`, `templates/`, the in-skill `archive/` and `.agents/archive/simplest-sdd/`. Do not follow symlinks when searching for files to delete.

Check the communication guidance reachable from `AGENTS.md`, under any heading. Keep its wording and scope. Add the brief from Audience and Communication only where guidance is missing.

Apply **Design Lint Adoption**. Honor an explicit choice in this request or a saved one, including an opt-out.

Apply **Project Practice** below. Check existing routes against the actual commands and their scope. Preserve accurate project guidance. Report mismatches without silently changing local requirements.

Compare the lookup, action routing, `workflows/change.md`, `workflows/validation.md` and CLI version pins with the shared contract below. Remove earlier framework requirements to use a testing skill, follow a fixed test order or seek advance approval for each test. Preserve explicit project policies unless the user changes them. Leave independently installed skills in place unless removal is requested.

For a current, 0.26.0 or 0.25.0 installation, check the actual layout. Follow the recovery rules before replacing uncommitted originals. Add the validation workflow and its routes if missing before running the new graph check. Keep the old marker during verification. If the audience guidance is in place, the design-lint choice is resolved and `npx simplest-sdd@{{packageVersion}} check` passes, refresh only outdated instructions and pins. Keep compliant records, index, local terms, Project practice, frontmatter and invocation settings. Then validate and stop. Do not rewrite compliant files.

## Convert The Library

### Rewrite Each Rule As A Record

Give each distinct lasting rule one record in the `workflows/record.md` format, keyed by its existing ID. Sources: current records, a flat 0.20–0.21 `DECISIONS.md` (each ID heading with its body through the next heading), topic maps, 0.19 area pages, each feature's `business.html` or `business.md`, and any product or design-system constraint found only in `technical.html`, `plan.html` or their Markdown equivalents.

- Keep everything an agent needs to apply the rule: the rule itself, limits, permissions, exceptions, consumers, the reason, the check command and links to related IDs.
- Drop material kept for human reading: dates, approval and shipping stories, transcripts, session verification logs, change history, links to original agreements or source history, illustrative prose, HTML tags and anchors, `<details>` blocks and images. Git keeps them.
- Use `active` for shipped behavior and `approved` for an agreed rule not yet shipped. Delete `superseded` and `retired` records once a successor carries any rule still in force. Keep open questions, suggestions, proposals and rejected alternatives out of the decision set and list them in the report.
- Preserve existing IDs, reasons and scope. Merge copies of one rule under its original ID. Allocate a new ID only for a distinct rule without one. Report contradictions instead of resolving them.

### Rebuild The Index

Rewrite `DECISIONS.md` as `## Business` and `## Design` with one line per record, `- [ID](records/ID.md) keywords`. Use searchable terms from the affected surface or code where useful. Classify by what the rule decides, not by ID prefix or channel. List a record that governs both domains in both sections. Fold topic-map routes into the index and delete `topics/`. Remove introductions, bookmark sections and HTML anchors. Leave an empty library without an index.

Rewrite active links from the project and both skill locations to the record paths, relative to the referring file. For example, `DECISIONS.md#exp-014` and `decisions/exports.html#EXP-014` become `records/EXP-014.md`. Point links to a removed topic map or area page at `DECISIONS.md`. In moved bodies, turn same-file anchors into links to the matching record and rebase links to project evidence. Do not keep bookmark anchors.

### Remove HTML And Obsolete Files

Delete obsolete framework-generated run reports and their dedicated files, including earlier framework recovery copies: ledgers, guides, helper scripts, exports, templates, schemas and examples. Discard them without archiving, parsing or harvesting them. Strip their steps and links from `SKILL.md`, `AGENTS.md`, `CLAUDE.md` and references. Keep the project's own product reporting and verification.

Once every rule is accounted for, remove everything in the library outside the layout: all HTML files (maps, area pages, feature specs, rendered examples and handoffs), topic maps, source-history and evidence pages, `specs/`, `decisions/`, `references/`, `templates/`, images and the retired `workflows/business.md`, `workflows/design.md` and `workflows/enforce.md`. First move local guidance and testing policy from them into Project practice or its canonical project home.

- A clean, tracked original is recoverable from Git and can be deleted.
- Before deleting or replacing a dirty, staged, untracked or non-Git original, save it under `.agents/archive/simplest-sdd/` with its source-relative path. Keep the Git index intact. If the index and working tree hold distinct versions, save both. Reuse identical archived copies and choose an unused name for different bytes. Create this directory only when needed. Move a framework in-skill `archive/` there too. Never harvest or rewrite archived copies.
- Prune empty generated directories from the bottom up. Never recursively delete a mixed directory. Reconcile a conflict with project material without losing either version.

## Replace The Workflow Instructions

Apply the shared contract to the canonical skill and the `AGENTS.md` section. Preserve Project practice, local policy, supported frontmatter and invocation settings. Replace old workflow routes, question quotas and visual handoff steps. During conversion keep the installed marker at its previous value (absent for an unversioned installation) until validation succeeds.

{{contract}}

## Validate

- Compare the source ID inventory with the new records using file tools. Each source rule lands in a record or is reported as deleted (superseded, retired or proposal) or conflicting.
- From the project root, run `npx simplest-sdd@{{packageVersion}} check`. It rejects HTML, files outside the layout, retired workflows, other statuses, unindexed records and broken links. Fix and rerun before advancing the marker. If a prerequisite is missing or a conflict remains, report it with the affected paths and leave the marker.
- Verify Claude compatibility, testing policy, Project practice, the validation routes and the design-lint choice. Report product verification separately from the graph check. Confirm no active instruction recreates removed files.
- Set and verify the `{{schemaVersion}}` marker. Repeating the update on the same inputs should produce no diff.

Report the unchanged record count, any moved IDs and their new paths, deleted records and why, where local practices landed, removed files and directories, archived originals and any unresolved item.
