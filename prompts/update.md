# Simplest SDD Update Instructions

Migrate the installed workflow to schema `{{schemaVersion}}`. The active library routes requests through a local skill and indexes focused Markdown decision records. The CLI prints these instructions. The agent applying them performs and verifies the migration.

{{detectedState}}

{{versionHistory}}

## Rules

- For an installation already at this version, resolve the consumer design-lint choice as described below and verify the actual graph, project guidance and cleanup using Inspect The Installation and Validate. A compliant installation needs no edits.
- An update includes conversion and removal of obsolete framework files. Keep the result uncommitted for review. Preserve project-owned documents, local skill refinements, agent configuration, TDD and other testing policies.
- Check the schema marker in each installed copy before editing. A missing marker means unversioned. If any marker is newer than `{{schemaVersion}}`, stop and report the version. If neither the canonical nor the Claude location contains a library or its documents, direct the user to `npx simplest-sdd@latest init`. Clean up obsolete generated reports in any remaining framework recovery directory, then leave the skill inactive and stop.
- Use prior decisions and approvals. Ask only if an ownership issue or consequential conflict prevents safe conversion. Continue independent work.

## Inspect The Installation

Inspect `AGENTS.md`, `CLAUDE.md`, the canonical skill and any physical Claude copy. Count a compatibility symlink once. Read the local instructions, testing commands, custom references and invocation settings before rewriting an entrypoint.

Inventory the original files and their staged and unstaged Git state. Include the 0.22 decision graph, the flat 0.20–0.21 `DECISIONS.md`, any partially built index, `records/`, `topics/`, and the 0.19 `index.html` and `decisions/<area>.html` files, generated Markdown references, older feature specs, plans, indexes and templates. Check both the in-skill `archive/` and `.agents/archive/simplest-sdd/` for obsolete generated reports before treating a migration as complete. Do not follow symlinks when searching for files to delete.

At every supported version, check the communication guidance in the project instructions, Project practice and their linked policies. Look for equivalent guidance under any heading. Keep its wording and scope, and make sure it is reachable from `AGENTS.md`. Add the brief from Audience and Communication only where guidance is missing. A product description identifying end users alone still leaves open how the agent should address its reader.

Apply **Design Lint Adoption** before the current-version fast path. On upgrades from 0.23 and earlier, preserve existing Business and Design records and discover the project's existing lint practice. Honor an explicit choice in this request or a saved one, including opt-out. On opt-in, apply the supplied setup workflow and carry the result into Project practice.

For a partial conversion, match existing IDs and source history before appending or retiring anything. At a current marker, inspect the actual layout too. Once the audience guidance is in place, every decision body has moved out of the index, a populated index has both domain sections, the main skill routes to either or both, the domain, linting and shared workflow files are reachable and no obsolete inputs remain, validate and stop. Do not rewrite compliant files.

## Convert The Library

### Route an Existing Decision Graph

For a 0.22 graph, keep record paths, IDs, bodies, statuses and history in place. Read each record for its scope. Move its index entry or topic-map route under `## Business` for a product promise or `## Design` for a reusable design-system choice. An ID prefix or channel name alone cannot decide ownership. When one agreement governs both, link to the same file from both sections. Preserve topic paths, area bookmarks and custom anchors as entries move. Leave an empty library without an index. Keep existing design checks and apply the resolved adoption choice.

### Harvest Business and Design Decisions

1. Start with the flat `DECISIONS.md` from 0.20 or 0.21. Inventory each ID-only heading under its area and retain its full body through the next peer or area heading. Account separately for area introductions, vocabulary, free text, links, custom anchors and notes outside the records. Inspect the contents even at a current marker or if new nodes already exist.
2. Read the other decision sources, including 0.19 area articles, older category documents and single-decision files. Reconcile them with the old index. Carry forward meaningful definitions, scope, related IDs and shared consumers recorded only in the map.
3. Read each feature's `business.html` or `business.md` for enduring promises, exact limits, exceptions and approved reuse choices. Check `technical.html`, `plan.html` and their Markdown equivalents for a product constraint or durable design-system agreement recorded nowhere else.
4. Map each source ID and anchor to its destination before replacing any source. Write one node under `records/` per distinct decision, matching existing nodes by ID and evidence. Preserve all user-authored details and history. Replace the flat file with the short Business and Design `DECISIONS.md` index only after its replacements have been checked against the original and any needed recovery copies exist. Put substantial area guidance in a linked topic map. Keep independent project notes in their appropriate linked home. An empty library needs only the workflow files.

Preserve existing IDs, attribution, reasons and scope. Deduplicate rules repeated across a map, area page and spec. Allocate new IDs only for distinct rules without one. Preserve known dates, approval and shipping evidence, status, predecessors and successors. Keep open questions, suggestions and rejected alternatives out of the decision set. Report unresolved contradictions rather than inventing an answer. Preserve a concrete unapproved proposal as proposed.

Rewrite active incoming links from the project and both skill locations. For example, `DECISIONS.md#exp-014` and `decisions/exports.html#EXP-014` now point directly to `records/EXP-014.md`, relative to the referring file. Send active links to an old area page or map to the corresponding index section or topic map. Within moved bodies, rebase links to evidence and assets, and change same-file links such as `#lst-001` into contextual links to the matching record. Preserve old flat-file ID and area anchors at the index for existing bookmarks, using a short linked entry with an explicit HTML anchor where needed. Keep meaningful vocabulary and confirmed scope from older indexes. Exclude historical backups from rewrites.

On a partial migration, reconcile a source with its already-written node. Preserve both originals if the same ID describes incompatible rules or a destination is project-owned. Report the conflicting paths and keep the old marker and recoverable source until resolved. Reuse equivalent nodes, maps and archives on retry.

### Drop The Technical Layer

Retire generated technical specs, plans, code tours, implementation notes and templates after extracting lasting business and design constraints and links to their verification. Move local refinements and testing policy from `SKILL.md`, `references/testing.md` or older instructions into **Project practice**, or link their existing canonical source. Preserve custom guidance in mixed files before retiring generated boilerplate.

### Retire The Legacy Files

Delete obsolete framework-generated run reports and their dedicated files, including earlier framework recovery copies. These can include a combined ledger, guides, helper scripts, exports, templates, schemas and examples. Apply this before backing up other files, even on a current installation. Check ownership by original path and purpose. Discard confirmed generated output directly without copying it into recovery, parsing it or turning it into a decision record. Keep the Git index intact.

Strip the corresponding close-out steps, commands and links from the installed `SKILL.md`, `AGENTS.md`, `CLAUDE.md`, references and indexes before merging instructions. If a previous conversion recorded a generated reporting step as a decision, remove that entry and repair its links. Preserve business decisions about the product's own reporting, TDD, verification and the project-owned parts of mixed documents. Keep unrelated files even when their names match.

Retire generated inputs individually after accounting for their contents and verifying their replacements. Remove the old root HTML map, area and category HTML, feature documents, old indexes, templates and obsolete generated references, including `references/decisions.md` and `references/testing.md`. Retain the active Markdown index, topic maps, records and workflow files.

- A clean, tracked generated original is recoverable from Git and can be removed from the working tree.
- For the remaining files, before replacing or retiring a dirty, staged, untracked or non-Git original, preserve its contents under `.agents/archive/simplest-sdd/` outside skill discovery, retaining source-relative paths. Keep the Git index intact. If the index and working tree hold distinct uncommitted versions, save both. Reuse identical archived copies and choose an unused name for different bytes. Create this recovery directory only when needed.
- Relocate the remaining contents of a framework-managed in-skill `archive/` to that recovery location. Preserve their bytes, source-relative paths and existing recovery files. Honor project-owned archives. Exclude backups from harvesting and link rewrites.
- Prune empty generated directories from the bottom up, including empty framework recovery directories. Keep custom files and their assets in place, or honor their documented home. Never recursively delete a mixed directory.
- If a destination conflicts with unrelated project material, reconcile without losing either version. Report anything that must remain in place.

## Replace The Workflow Instructions

Apply the shared contract to the canonical skill and the generated `AGENTS.md` section. Preserve project practice learned in conversation, local policy, supported frontmatter and invocation settings. Replace old workflow routes, interview quotas and spec approval branches. During conversion keep the installed marker at its previous value (absent for an unversioned installation) until validation succeeds.

{{contract}}

## Validate

- Account for each source decision ID and feature business spec. Use file tools to compare the original ID headings with the new record headings. Account for every difference and compare status, evidence and history with the source inventory. Confirm each old anchor reaches the intended rule or topic. Check revised incoming links from outside the skill. From the project root run `npx simplest-sdd@{{packageVersion}} check` on the assembled graph. Fix any failure and rerun before advancing the marker. If a prerequisite is missing or a conflict remains, report it with the affected paths and leave the migration incomplete.
- Verify that the obsolete reports and their dedicated files are gone from the library and framework recovery directories, and that active instructions contain no links or steps to recreate them. Check for leftover framework-owned HTML, duplicated references and empty generated directories. Verify the retained originals and project-owned content.
- Verify Claude compatibility, project policies, TDD configuration and local refinements. Check that a business-only request, a design-only request and a mixed feature select the appropriate domain procedures. A conversation can save a confirmed decision or refine Project practice without reinstalling the framework.
- Run relevant project checks, then set and verify the `{{schemaVersion}}` marker. Repeating the update on the same inputs should produce no diff.

Report the old ID or source and its new path, where local practices landed, which generated files and directories were removed, which originals were archived, and any unresolved item.
