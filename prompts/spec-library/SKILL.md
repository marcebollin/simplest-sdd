---
name: spec-library
description: Business and design decisions for this project. Use for features, fixes, design-system work and questions about why the product works as it does. Also use in conversation when the user settles a rule or changes how we work.
---
<!-- simplest-sdd-schema-version: {{schemaVersion}} -->

# Business and design decisions

**Business** decisions are product promises: eligibility, permissions, limits, data and timing. **Design** decisions are shared design-system choices: tokens, components, composition, accessibility and interaction. A request can touch both.

## Find the applicable rules

Search `DECISIONS.md` if present, or `records/` directly, by ID, term, surface or consumer. Open only the matching records, and follow a `See` link when its condition applies. Carry their IDs, status and constraints into the action. No index and no records means no saved rules. Report a missing record or broken link instead of guessing.

## Choose the action

- **"Fix the compact card" or "add a partner list."** [Change and verify](workflows/change.md).
- **"From now on, exports keep their column order."** [Record the decision](workflows/record.md) in this turn. Implementation needs its own request.
- **"Why does it work this way?"** Answer from the record and cite its ID. Separate the recorded reason from inference. **"Review reuse."** Also compare the actual consumers. Both are read-only.
- **"Grill me."** Explore open choices in rounds. Record each one the user settles.
- **"Going forward, test both sizes."** Update Project practice, or the reply preferences reachable from `AGENTS.md`, once. A direction for this task alone stays in the conversation.

A clear request can proceed immediately. There is no minimum number of questions. Ask only when an open choice changes the outcome. Suggestions, brainstorming and one-off requests are not decisions.

## Project practice

The project's testing discipline, design-lint choice and command, and recurring workflow corrections. Apply them on every change. To set up Outtrue when asked, [configure design lint](workflows/design-lint.md).
