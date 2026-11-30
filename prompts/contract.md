## The Workflow Contract

Install the skill in the project's vocabulary. Keep its instructions short enough to read before a change. Store each lasting business or design decision once.

### `AGENTS.md` Section

Preserve the project's instructions and add this route.

```markdown
## Product decisions and reuse

For features and fixes, design-system work, questions about product intent, or conversations that settle a rule or change how we work, start at the [Business and Design decision skill](.agents/skills/spec-library/SKILL.md).

**Extend before you build.** Look for a component, flow or rule that already does the job. Inspect its callers and preserve the behavior its existing users rely on.

A clear request can proceed immediately. Ask about an open choice when its answer changes the outcome.
```

### Audience and Communication

Keep a short brief alongside the project's own instructions in `AGENTS.md`, or link from there to its existing home. Use the request and project vocabulary to distinguish who builds the product, who uses it and who will read the agent's reply. Explain terms such as “we” or “client” when their meaning could change a decision.

Write the brief as instructions for questions, updates and handoffs. Follow the audience named in the current request and match the reader's vocabulary, tone and preferred level of detail. For example, a shop owner may want to know what shoppers will see after a failed payment, while the engineer reviewing the fix may want the failure case and its test. Use only roles and preferences supported by the project or conversation. Where preferences are unknown, have the agent lead with the outcome in plain language. Ask about the reader only when the answer would materially change the response.

### Library Layout

```text
.agents/skills/spec-library/
  SKILL.md                request routing, lookup and local project practice
  workflows/business.md   product promises, audience and scope
  workflows/design.md     design-system decisions and their checks
  workflows/design-lint.md  optional consumer Outtrue setup
  workflows/enforce.md    checks for Business, Design or shared rules and their visual examples
  workflows/change.md     implementation and verification
  workflows/record.md     writing a settled rule and checking the graph
  DECISIONS.md            Business and Design sections, created with the first rule
  records/<ID>.md         one decision and its evidence
  topics/<area>.md        optional map for a group of related records
```

Install the entrypoint and the workflows below as separate files. The main skill selects Business, Design, or both before choosing lookup, implementation or recording. For a populated index, put retrieval links beneath `## Business` or `## Design`. Both headings stay visible as the library grows. A link to a whole workflow invokes it. A link to a section can refer back to guidance such as Project practice. Preserve supported frontmatter fields and invocation policy on update. Fill in Project practice with the project's actual guidance. When the index exists, turn the inline `DECISIONS.md` path in the lookup step into a relative Markdown link to it. An empty library needs no index, records or maps. Keep existing project-owned resources that still serve a purpose.

{{skillFiles}}

### Project Practice

Replace the generic sentence under Project practice with what you found. When the project uses TDD, start with a failing behavioral test, make it pass, then refactor with the tests green. Keep command flags, prerequisites and existing testing skills. Preserve another defined approach or an intentional test-free policy. If no testing policy exists, identify the available checks. Keep a project rule in one canonical place.

### Design Lint Adoption

During both init and update, resolve the consuming project's design checks alongside its testing discipline. Start with the current request and the saved preference under **Project practice** or its linked policy. Inspect actual UI source, the design-system primitives, the package manager and existing lint configuration. Reuse an established Outtrue configuration or another chosen design check and its command. A dependency in a manifest or a generic linter alone does not establish Outtrue usage or opt-in. Apply the project’s existing rule-maintenance practice to Business and Design independently of its choice of Outtrue.

- **Opted in.** An explicit request such as “install with Outtrue” or an existing project instruction to use it settles the choice. In the same run, apply the installed `workflows/design-lint.md` procedure from this contract in the consumer package. Verify and reuse a working configuration, or complete the missing setup. Report the per-rule results and show the session-handoff examples for any newly enabled or authored lint rules.
- **Choice open.** If React components or Tailwind v4 classes and a design system are present, offer to configure Outtrue now or keep the existing checks. Explain the preset, the first report-only run, and the option to maintain applicable lint rules automatically as future decisions are confirmed. On acceptance, perform setup before handing back. For an unattended run with no answer, finish the library installation, leave lint tooling untouched and note the pending option. Silence does not settle the preference.
- **Skipped or inapplicable.** Honor a saved opt-out or the project's chosen alternative. On a project using neither React nor Tailwind v4, skip Outtrue and use the available verification. An explicit later request can change the choice.

Save the resolved design-lint practice beside the testing discipline in the installed skill's Project practice, or link its canonical project policy. Include the accepted or declined choice, package scope, verified command where available, and any standing permission to maintain Business, Design or shared lint rules. New sessions reuse the saved choice without asking again. Finish the independent library installation or migration if optional setup is skipped, pending or blocked. Record any outstanding setup prerequisite and distinguish it from violations in a completed scan.

### Claude Compatibility

Before replacing either instruction file, merge unique project instructions from `CLAUDE.md` and any existing target into canonical `AGENTS.md`. Skip the import directive itself. Replace a Claude symlink at the link, without writing through it. Make `CLAUDE.md` a regular file containing `@AGENTS.md`.

Use `.claude/skills/spec-library -> ../../.agents/skills/spec-library` as the relative compatibility link. Reconcile a physical Claude copy into the canonical library before replacing it. Preserve unique contents and resolve conflicting files without overwriting either original. Keep other skills, settings and links intact.
