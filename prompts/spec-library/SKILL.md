---
name: spec-library
description: Apply business and design decisions to features, fixes and design systems. Use for questions about intent, validation, regressions, reuse or simplification, and when a conversation settles a rule or recurring practice.
---
<!-- simplest-sdd-schema-version: {{schemaVersion}} -->

# Business and design decisions

**Business** covers product promises. **Design** covers shared patterns, interactions and what people should understand. Enforce settled rules in the project. Write down only gaps.

Open only the workflow you need. Inspect the owner, consumers and checks. Find relevant gaps in `DECISIONS.md` or search records if needed. Follow scope, exceptions and useful links. Trace removed IDs through references or Git. Flag broken references.

- Features and fixes → [Change and verify](workflows/change.md).
- Settled rules and recurring corrections → [Enforce or record](workflows/record.md) this turn within scope. Keep reply preferences with `AGENTS.md`.
- [Review or improve validation](workflows/validation.md), [review recent regressions](workflows/validation.md#review-recent-regressions) or [review simplification opportunities](workflows/validation.md#review-simplification-opportunities). Reviews are read-only.
- **"Why does it work this way?"** Cite a check, implementation or record ID. Separate known intent from inference. **"Review reuse."** Compare the consumers too. Both are read-only.
- **"Grill me."** Explore trade-offs in rounds. Apply settled choices as they emerge.

A clear request can proceed immediately. Ask only when an unresolved choice changes the outcome, such as losing a reader’s place by switching to infinite scroll. There is no minimum question count. Ideas and one-off requests stay in conversation.

For an opt-in, [configure design lint](workflows/design-lint.md).

## Project practice

Link or summarize local risks, checks, lint choices and recurring practices here.
