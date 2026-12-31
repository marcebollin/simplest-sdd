## The Workflow Contract

Install one small skill in the project's vocabulary. Prefer enforceable decisions in the project’s existing code, lint, tests and CI. Store only remaining gaps as terse Markdown with no HTML. Keep the library small. People consult a decision by asking the agent.

### `AGENTS.md` Section

Preserve the project's instructions and add this route.

```markdown
## Product decisions and reuse

Use the [decision skill](.agents/skills/spec-library/SKILL.md) for features, fixes, design, product intent, settled decisions, recurring feedback, validation improvements and reviews of validation, regressions, reuse or simplification.

**Extend before you build.** Look for a component, flow or rule that already does the job. Inspect its callers and preserve the behavior its existing users rely on.

Enforce settled rules with project checks and save only gaps. Ask when a consequential product or design choice remains open.
```

### Audience and Communication

Keep a short reply brief in `AGENTS.md`, or link from there to existing guidance. Name who builds the product, who uses it and who reads the agent's replies, with any known preference for vocabulary and detail. Use only what the project or conversation supports. Where preferences are unknown, lead with the outcome in plain language.

### Library Layout

```text
.agents/skills/spec-library/
  SKILL.md                  lookup, actions and Project practice
  workflows/change.md       implement and verify
  workflows/validation.md   validation, regressions and simplification
  workflows/record.md       enforce a decision or keep a fallback
  workflows/design-lint.md  optional Outtrue setup
  DECISIONS.md              one line per record under Business and Design
  records/<ID>.md           one remaining constraint
```

Nothing else belongs in the library: no HTML, topic maps, images, evidence pages or archives. Install the files below. Preserve supported frontmatter fields and invocation policy on update. Once the index exists, turn the `DECISIONS.md` mention in the lookup step into a relative link. An empty library has no index or records.

{{skillFiles}}

### Project Practice

Replace the placeholder using **Map the checks** in `workflows/validation.md`. Identify the project’s most consequential failures from real consumers, incidents and recovery costs. Verify assumptions with the project or user before treating them as decisions. Link existing guidance and flag any mismatch with actual enforcement.

Respect explicit project policy, including an intentional test-free approach. Keep existing tools, local policy and recurring guidance that still needs judgment. Init maps checks and suggests improvements. Update also audits implementation and migrates rules. Follow explicit requests and standing permissions for additional work.

### Design Lint Adoption

At both init and update, resolve design checks alongside testing. Use the request, a choice saved under Project practice or its linked policy, and the actual UI source, primitives, package manager and lint configuration. A manifest dependency alone does not establish Outtrue use.

- **Opted in.** An explicit request or saved instruction settles it. Apply `workflows/design-lint.md` in this run, reusing an established Outtrue configuration that works.
- **Choice open.** With React components or Tailwind v4 classes and a design system, offer Outtrue or the existing lint checks. On acceptance, set it up before handing back. An unattended run with no answer leaves lint tooling untouched and notes the pending offer.
- **Skipped.** Honor a saved opt-out or chosen alternative. A project using neither React nor Tailwind v4 skips Outtrue.

Save the choice, package scope, verified command and any standing permission to maintain lint rules for Business, Design or both in Project practice. Later sessions reuse it. Skipped or blocked lint setup does not block the installation.

### Claude Compatibility

Before replacing either instruction file, merge unique project instructions from `CLAUDE.md` and any existing target into canonical `AGENTS.md`. Skip the import directive itself. Replace a Claude symlink at the link, without writing through it. Make `CLAUDE.md` a regular file containing `@AGENTS.md`.

Use `.claude/skills/spec-library -> ../../.agents/skills/spec-library` as the relative compatibility link. Reconcile a physical Claude copy into the canonical library before replacing it. Preserve unique contents and resolve conflicting files without overwriting either original. Keep other skills, settings and links intact.
