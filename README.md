# Simplest SDD

Simplest SDD organizes confirmed decisions into **Business** and **Design** sections of one Markdown index. Each decision has a stable ID and its own record. Code shows how an export works today. A decision tells the next maintainer that partner spreadsheets rely on the column order. That knowledge gives a coding agent a reason to preserve a behavior, reuse a shared component or ask before changing a promise.

## How it works

Before a feature or fix, the agent scans short descriptions in `DECISIONS.md` and opens the records that match the request. When an area outgrows the index, a topic map holds its routes. A link inside a record explains when another rule applies. The agent checks the actual consumers in code. A second site that needs a compact item card can extend the existing card when both sites share the same rule.

**Business** holds promises to users, such as which items qualify for a time estimate. **Design** holds shared choices about components, tokens, composition, accessibility and interaction. A change can involve both. The compact card decision links to the business rule for its time label, so the agent can open that rule when a request touches duration.

For a LinkedIn preview, who may share an item belongs in Business. A confirmed choice to reuse the compact card in the preview belongs in Design and names LinkedIn as a consumer. A layout requested for one post stays in that conversation. Later sessions can find and amend the same record by its ID.

When implementing a repeatable Business or Design rule, reuse an existing lint rule or test, or add a check that catches the violation. Link the decision to the check. For example, a business test can verify that a video of unknown duration has no time label. A card test that checks the same behavior across both sizes can also verify a shared design rule. The agent follows the project's testing discipline. In a TDD project, it starts with a failing behavioral test and checks the existing consumers as well as the new use. A fix that restores a rule can cite the existing ID. A lasting change to product intent updates its record.

Outtrue can verify component and import rules in React projects and class rules in Tailwind v4. Other design choices can use an existing component test, CSS check or accessibility check. A rule that depends on judgment can name a review criterion. Keep the check command or rule name with the decision so future sessions can verify changes. [Outtrue guide](https://jakub.kr/outtrue.md) · [Outtrue rule options](https://github.com/jakubkrehel/outtrue/blob/main/OPTIONS.md).

## Decisions and improvements through conversation

| What you say | What the agent carries forward |
| --- | --- |
| “The partner list will use our compact card next quarter.” | Records the approved extension under the existing card decision. The entry still shows which lists use the card today. |
| “Going forward, check both sizes whenever you change an item card.” | Updates **Project practice** in the local skill, or the existing project policy that owns that instruction. The next card change uses it. |
| “Could we try an extra-small card?” | Explores the idea. A suggestion or a one-off request stays in the conversation. |
| “Why do both sites share a card?” | Returns the recorded reason and its ID. |

The agent records a settled choice in the same turn and tells you where it went. It amends existing guidance first. If an answer would materially change the outcome, it asks. There is no fixed number of questions. You can request a deeper interview with **“Grill me”** or ask **“Review reuse”** to examine consumers that appear to implement the same rule.

## What gets installed

```text
AGENTS.md                         # project instructions and routing
CLAUDE.md                         # imports AGENTS.md
.agents/skills/spec-library/
  SKILL.md                        # resolver, lookup and project practice
  workflows/business.md           # promises, eligibility and exceptions
  workflows/design.md             # design-system decisions and their checks
  workflows/design-lint.md        # optional consumer design-lint setup
  workflows/enforce.md            # encode decisions in executable checks
  workflows/change.md             # implementation and verification
  workflows/record.md             # save an agreement and check the graph
  DECISIONS.md                    # Business and Design routes, added with the first rule
  records/LST-001.md              # which items qualify for a time label
  records/DES-001.md              # shared card sizes and interaction
  topics/<area>.md                # optional routes into a larger area
.claude/skills/spec-library       # relative link to the canonical skill
```

A question about a business or design choice needs the matching index section and records. A request to change behavior also opens the implementation workflow. An agreement opens the recording workflow, which runs the read-only graph check after an edit. [Browse the example index](examples/DECISIONS.md) · [Trace a request](examples/README.md#a-clear-fix).

## Use it

Give one instruction to a coding agent working in your project.

| Action | Instruction |
| --- | --- |
| Install | `Run npx simplest-sdd@latest init and follow the instructions` |
| Update | `Run npx simplest-sdd@latest update and follow the instructions` |
| Remove | `Run npx simplest-sdd@latest remove and follow the instructions` |

The CLI prints the instructions and the agent applies them. On install, it records who the agent works with and how they prefer to communicate in `AGENTS.md`, or links to the project's existing guidance. For example, a client might ask to hear what changed for their customers, while a maintainer wants the failure case and test results. If the reader's preferences are unknown, the agent leads with the outcome in plain language. You can set a standing preference later in conversation.

Removal deactivates the skill, preserves the decisions and returns unique working practices to the project's instructions.

### Optional design linting in your project

During both `init` and `update`, the agent discovers your testing discipline and design checks. It inspects the UI stack, component directory and lint configuration. If you already have a design check, the agent keeps its command. If Outtrue fits your project and the choice is open, the agent offers to configure it. You can opt in directly with “Run Simplest SDD init and set up Outtrue for this project.”

On opt-in, the agent uses your package manager to add the dev dependencies, extends the recommended preset, sets your primitives path and import alias where needed, and runs Oxlint. It reports counts by rule and leaves the findings for a separate fix. **Project practice** in the installed skill records your choice and the local check command. Later sessions reuse the choice, including a decision to skip Outtrue. You can change it in conversation. A project can also authorize automatic lint-rule maintenance for Business, Design or both. With that choice saved, confirming an enforceable decision updates its check in the same session.

The session ends with one visual example for **each newly enabled or authored lint rule**, including rules enabled by a preset. Each example labels what passes and what triggers the rule. For a design rule, annotated card renderings can show the approved spacing beside a violation. For a business or mixed rule, a small table or flow can show an eligible item proceeding and an ineligible one being blocked.

### Updating an older installation

Schema **0.24.0** brings optional design-lint setup to existing installations. A 0.23.0 graph keeps its Business and Design records. The update organizes a 0.22.0 index into Business and Design, preserving each record’s ID and path. Both sections appear with the first decision, even if one is still empty. An update from 0.20–0.21 migrates the flat `DECISIONS.md` in place. The agent moves each complete rule to its own file and turns the original into the index. Existing ID and area bookmarks still lead to the matching routes. Active project links point directly to the new records. Relative links to evidence are rebased from each record's new location.

Earlier Markdown and HTML libraries migrate directly. The agent matches IDs in partial conversions, preserves status, approvals, history, audience guidance, testing commands and local practices, and reports conflicts with their source paths. Before advancing the marker it compares the source inventory with the records and runs `npx simplest-sdd@0.24.0 check`. This command checks relative inline Markdown links and their Markdown anchors, record IDs and status, index coverage, workflow reachability and call cycles. The migration also checks incoming links from project documents.

The update deletes obsolete generated run reports and their support files, including copies kept by an earlier migration. It also removes obsolete HTML, references and empty framework folders. Git retains clean, tracked originals. The agent saves uncommitted source documents and project guidance under `.agents/archive/simplest-sdd/` when they need a recovery copy. It leaves the migration uncommitted and reports which files it removed. Repeating the update with the same inputs produces no diff.

## Inspiration

- The decision index uses descriptions to route a request, and workflow files link to the procedures they need. [Ars Contexta on skill graphs](https://x.com/arscontexta/status/2023957499183829467) · [Shiv Sakhuja on workflows](https://x.com/shivsakhuja/status/2047124337191444844) · [Garry Tan on resolvers](https://x.com/garrytan/status/2044479509874020852).
- Matt Pocock’s interview skills informed how the agent explores choices and saves decisions as they are settled. [Grill Me](https://github.com/mattpocock/skills/blob/main/docs/productivity/grill-me.md) · [Grill With Docs](https://github.com/mattpocock/skills/blob/main/docs/engineering/grill-with-docs.md).
- Lauren Tan’s poteto-mode informed checking for a simpler existing solution, checking the behavior of affected consumers and turning recurring corrections into a lint rule, test or other executable check. [poteto-mode](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/SKILL.md).
- Theo Browne’s Lakebed instructions explain who is building the product, who uses it and what the team means by “we.” Simplest SDD uses that distinction when adapting replies to the reader. [Theo’s video](https://www.youtube.com/watch?v=xJaMTo2YgO8) · [Lakebed agent instructions](https://gist.github.com/t3dotgg/cbe978269b4c7258c4d20164aece7087).

These practices are included in Simplest SDD. Earlier versions also drew on [Augment Code](https://www.augmentcode.com/blog), [shadcn/improve](https://github.com/shadcn/improve), [design-taste-frontend](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md), [i-have-adhd](https://github.com/ayghri/i-have-adhd/blob/main/skills/i-have-adhd/SKILL.md), and [OpenAI's guidance on skill entrypoints](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra).

[Project website](https://sd2.marcebollin.com)
