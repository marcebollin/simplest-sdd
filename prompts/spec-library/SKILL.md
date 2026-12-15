---
name: spec-library
description: Business and design decisions for this project. Use for features, fixes, validation reviews and improvements, design-system work and questions about why the product works as it does. Also use in conversation when the user settles a rule or changes how we work.
---
<!-- simplest-sdd-schema-version: {{schemaVersion}} -->

# Business and design decisions

**Business** decisions are product promises: eligibility, permissions, limits, data and timing. **Design** decisions are shared design-system choices: tokens, components, composition, accessibility and interaction. A request can touch both.

## Choose the action

Open a workflow only when the request calls for its action. Look up decisions when the request depends on an existing rule or may change one.

- **"Fix the compact card" or "add a partner list."** [Change and verify](workflows/change.md).
- **"Review validation" or "Improve validation."** [Map risks to checks](workflows/validation.md). Reviews are read-only. Implement improvements only within the request.
- **"From now on, exports keep their column order."** [Record the decision](workflows/record.md) in this turn. Implementation needs its own request.
- **"Why does it work this way?"** Answer from the record and cite its ID. Separate the recorded reason from inference. **"Review reuse."** Also compare the actual consumers. Both are read-only.
- **"Grill me."** Explore open choices in rounds. Record each one the user settles.
- **"Going forward, test both sizes."** Update Project practice, or the reply preferences reachable from `AGENTS.md`, once. A direction for this task alone stays in the conversation.

A clear request can proceed immediately. There is no minimum number of questions. Ask only when an open choice changes the outcome. Suggestions, brainstorming and one-off requests are not decisions.

## Find the applicable rules

1. Use a known decision ID or direct link to open its record. To discover applicable rules, search `DECISIONS.md` if present and return only matching lines. Start with a distinctive term from the request, the affected surface or its code owner. Narrow broad results before opening files.
2. If the index is missing or inconclusive, search the contents of `records/` for a precise term or code symbol and return filenames only, for example `rg -ilF -g '*.md' -- 'symbol' records/` from the skill directory. No index and no records means no saved rules.
3. Open only candidate records whose rules could affect the task. Use their scope to confirm applicability. Follow a `See` link when it could resolve a remaining question about the task. Repeat the lookup if the work reveals another affected surface or consumer. Carry forward the applicable IDs, statuses and constraints. Report missing referenced records or broken links.

## Project practice

The project's checks by risk, commands, prerequisites, design-lint choice and recurring workflow corrections. Consult the practices relevant to the request. To set up Outtrue when asked, [configure design lint](workflows/design-lint.md).
