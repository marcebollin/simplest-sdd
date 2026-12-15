## The Workflow Contract

Install one small skill in the project's vocabulary. Decisions are written for agents: people consult a decision by asking the agent, not by reading the file. Store each lasting business or design rule once, as terse Markdown with no HTML.

### `AGENTS.md` Section

Preserve the project's instructions and add this route.

```markdown
## Product decisions and reuse

For features, fixes, validation reviews and improvements, design-system work, questions about product intent, or conversations that settle a rule or change how we work, start at the [decision skill](.agents/skills/spec-library/SKILL.md).

**Extend before you build.** Look for a component, flow or rule that already does the job. Inspect its callers and preserve the behavior its existing users rely on.

A clear request can proceed immediately. Ask about an open choice only when its answer changes the outcome.
```

### Audience and Communication

Keep a short reply brief in `AGENTS.md`, or link from there to existing guidance. Name who builds the product, who uses it and who reads the agent's replies, with any known preference for vocabulary and detail. Use only what the project or conversation supports. Where preferences are unknown, lead with the outcome in plain language.

### Library Layout

```text
.agents/skills/spec-library/
  SKILL.md                  lookup, actions and Project practice
  workflows/change.md       implement and verify
  workflows/validation.md   review or improve the project’s checks
  workflows/record.md       record a decision and check the graph
  workflows/design-lint.md  optional Outtrue setup
  DECISIONS.md              one line per record under Business and Design
  records/<ID>.md           one rule
```

Nothing else belongs in the library: no HTML, topic maps, images, evidence pages or archives. Install the files below. Preserve supported frontmatter fields and invocation policy on update. Once the index exists, turn the `DECISIONS.md` mention in the lookup step into a relative link. An empty library has no index or records.

{{skillFiles}}

### Project Practice

Use **Map the checks** in `workflows/validation.md` to adapt Project practice. Replace the placeholder with a short route from each important risk to a verified command or manual procedure, what success looks like and when broader checks run. Link existing guidance to avoid duplication. Distinguish required checks from optional ones and flag any mismatch with actual enforcement.

Respect explicit project policy, including an intentional test-free approach. Keep existing tools and recurring guidance. The skill sets no implementation order, testing framework, CI provider or coverage target. Review and improvement requests use the same workflow. Install or update alone only documents existing checks, apart from separately authorized setup.

### Design Lint Adoption

At both init and update, resolve design checks alongside testing. Use the request, a choice saved under Project practice or its linked policy, and the actual UI source, primitives, package manager and lint configuration. A manifest dependency alone does not establish Outtrue use.

- **Opted in.** An explicit request or saved instruction settles it. Apply `workflows/design-lint.md` in this run, reusing an established Outtrue configuration that works.
- **Choice open.** With React components or Tailwind v4 classes and a design system, offer Outtrue or the existing lint checks. On acceptance, set it up before handing back. An unattended run with no answer leaves lint tooling untouched and notes the pending offer.
- **Skipped.** Honor a saved opt-out or chosen alternative. A project using neither React nor Tailwind v4 skips Outtrue.

Save the choice, package scope, verified command and any standing permission to maintain lint rules for Business, Design or both in Project practice. Later sessions reuse it. Skipped or blocked lint setup does not block the installation.

### Claude Compatibility

Before replacing either instruction file, merge unique project instructions from `CLAUDE.md` and any existing target into canonical `AGENTS.md`. Skip the import directive itself. Replace a Claude symlink at the link, without writing through it. Make `CLAUDE.md` a regular file containing `@AGENTS.md`.

Use `.claude/skills/spec-library -> ../../.agents/skills/spec-library` as the relative compatibility link. Reconcile a physical Claude copy into the canonical library before replacing it. Preserve unique contents and resolve conflicting files without overwriting either original. Keep other skills, settings and links intact.
