---
name: spec-library
description: Route features, fixes and questions to business decisions, design-system decisions, or both, including LinkedIn sharing and preview design. Use in conversation when the user settles a rule, requests design enforcement, changes project practice or asks about reuse.
---
<!-- simplest-sdd-schema-version: {{schemaVersion}} -->

# Business and design decisions

## Select the domain

Choose by what the request would decide, including for lookups and agreements made in conversation.

| Request | Open |
| --- | --- |
| “Only editors can share to LinkedIn.” Eligibility, data, timing or other product promises. | [Business](workflows/business.md) |
| “Use our existing brand type scale on LinkedIn previews.” Tokens, primitives, composition, accessibility or channel presentation. | [Design](workflows/design.md) |
| “Let editors share a LinkedIn preview using our compact branded card.” Both a product promise and a design-system choice. | [Business](workflows/business.md) for who can share, then [Design](workflows/design.md) for how the card appears. |

Use only the selected section or sections of the index. If inspection reveals a dependency in the other domain, follow its contextual link. Pass the combined constraints to one action. A team-process correction goes directly to Project practice.

## Choose the action

Honor explicit read-only and brainstorming requests. When the user asks to implement a new rule, use the change route and pass the verification result to recording.

- **“Fix the compact card” or “add a partner list.”** Find the applicable rules below, then [change and verify the behavior](workflows/change.md). Use this route when the user asks for implementation.
- **“From now on, exports keep their column order.”** Find the owning decision, then [record the agreement](workflows/record.md) in this turn. An agreement about future behavior authorizes recording it. Implementation needs its own request.
- **"Why does it work this way?"** Find the rule and cite its ID, link and recorded reason. Distinguish inference from evidence. **"Review reuse."** Also inspect the actual consumers and explain where their rules agree or differ. Both are read-only requests.
- **"Grill me."** Find relevant rules first, then explore unresolved choices in rounds. Use the recording workflow for each lasting product decision the user settles.
- **“Going forward, test both sizes when a card changes.”** A recurring instruction for the team belongs in Project practice or its linked policy. A standing preference about replies belongs in the audience brief reachable from `AGENTS.md`, scoped to that reader. Update the owning instruction once and cite it. A direction for this task alone stays in the conversation. If a repeated correction suggests a lasting practice and its scope is unclear, ask.

## Find the applicable rules

Start with `DECISIONS.md` if present. Match the request's product or design vocabulary, affected surface, consumer or stable ID against its short descriptions. Open only the matching record or topic map. Follow a link between records when its stated condition applies. For an exact ID, a filename search can take you directly to its record. To find incoming references to a changed ID, search for links to that file.

Carry the matching IDs, their paths, status and applicable constraints into the selected route. A rule indexed in both sections still has one ID and one owning file. A library with no index and no records has no saved rules. If records exist without an index, or a selected link is broken, identify the missing path and leave dependent conclusions open. A clear request can proceed immediately. There is no minimum number of questions. Use prior answers and code first. Ask only about an unresolved choice that changes the outcome.

## Project practice

Use this section for the project's testing discipline, design-lint choice and command, and recurring workflow refinements. Apply that practice on future changes. A session that adds lint rules ends with [one visual example for each addition](workflows/enforce.md#session-handoff).
