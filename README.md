# Simplest SDD

Simplest SDD keeps a project's confirmed **Business** and **Design** decisions where a coding agent can find them. Code shows how an export works today. A decision tells the agent that partner spreadsheets rely on the column order. That reason lets the agent preserve a behavior, reuse a shared component or ask before changing a promise.

The decisions are written for agents. You don't need to read the files. When you want to know why something works the way it does, ask the agent. It answers from the record and cites the ID.

## How it works

Before a feature or fix, the agent follows a known decision ID or searches `DECISIONS.md` for matching lines. When those lines are inconclusive, it searches `records/` for candidate filenames. It opens the relevant records, follows related links when the task calls for them and checks the actual consumers in code. A second site that needs a compact item card can extend the existing card when both sites share the same rule.

**Business** holds product promises, such as which items qualify for a time estimate. **Design** holds shared design-system choices about tokens, components, composition, accessibility and interaction. A change can involve both. A record that governs both is listed in both sections.

Each record is a few lines:

```markdown
# EXP-014

**active** Partner CSV exports keep their column order.

- Why: partner spreadsheets read columns by position.
- Scope: `exportPartnerCsv` and the partner download. Not the admin export.
- Check: `pnpm test src/export.test.ts`
- See: [LST-001](LST-001.md) when changing labels.
```

The status is `approved` until the behavior ships, then `active`. A rule that ends is deleted. Dates, approvals, verification logs and history stay in Git. The library holds no HTML, bookmarks, topic maps or evidence pages.

Before adding a test, name a regression that matters. If an existing check would catch it, use that check. Otherwise, add one focused example of what a caller can observe. For example, verify the columns a partner receives in a CSV export. The choice of CSV writer can change freely. A fix that restores a rule cites the existing ID.

## Reviewing and improving validation

Ask the agent to **“Review validation for partner exports.”** It follows a real change through the checks the team uses. For example, a CSV test might exist but never run when the shared column configuration changes. A review reports the gap and its impact without editing the project.

**“Improve validation for partner exports”** asks the agent to close the gap. It can extend the existing check, change the selector within the allowed scope and confirm that a deliberately reordered export fails through the same entry point. A setup error or an empty run cannot demonstrate the regression. The agent reports the observed outcome and anything it couldn't verify.

The [validation workflow](prompts/spec-library/workflows/validation.md) covers manual checks, automated tests, concurrency, performance and model evaluations. The agent selects what fits the risk and keeps the project's own commands and policies. The CLI's `check` command validates the decision graph only.

## Decisions and improvements through conversation

| What you say | What the agent carries forward |
| --- | --- |
| “The partner list will use our compact card next quarter.” | Adds the partner list to the card record as `approved` scope. |
| “Going forward, check both sizes whenever you change an item card.” | Adds one line to **Project practice** in the local skill. The next card change uses it. |
| “Could we try an extra-small card?” | Explores the idea. A suggestion or one-off request stays in the conversation. |
| “Why do both sites share a card?” | Returns the recorded reason and its ID. |

The agent records a settled choice in the same turn and amends the existing record first. If an answer would materially change the outcome, it asks. There is no fixed number of questions. You can ask for a deeper interview with **“Grill me”**, or ask it to **“Review reuse”** to compare consumers that seem to implement the same rule.

## What gets installed

```text
AGENTS.md                         # project instructions, route and reply brief
CLAUDE.md                         # imports AGENTS.md
.agents/skills/spec-library/
  SKILL.md                        # lookup, actions and Project practice
  workflows/change.md             # implement and verify
  workflows/validation.md         # review or improve project checks
  workflows/record.md             # record a decision and check the graph
  workflows/design-lint.md        # optional Outtrue setup
  DECISIONS.md                    # one line per record under Business and Design
  records/<ID>.md                 # one rule
.claude/skills/spec-library       # relative link to the canonical skill
```

`npx simplest-sdd check` verifies the layout, record IDs and statuses, index coverage, links and workflow reachability. It rejects HTML and any file outside this layout. [Example index](examples/DECISIONS.md) · [Example requests](examples/README.md).

## Use it

Give one instruction to a coding agent working in your project.

| Action | Instruction |
| --- | --- |
| Install | `Run npx simplest-sdd@latest init and follow the instructions` |
| Update | `Run npx simplest-sdd@latest update and follow the instructions` |
| Remove | `Run npx simplest-sdd@latest remove and follow the instructions` |

The CLI prints the instructions and the agent applies them. On install, the agent adds a short brief to `AGENTS.md` about who it works with and who reads its replies, or links to existing guidance. If the reader's preferences are unknown, it leads with the outcome in plain language.

Removal deactivates the skill, preserves the decisions and returns unique working practices to the project's instructions.

### Optional design linting in your project

During `init` and `update`, the agent discovers your verification commands and design checks. If Outtrue fits your project (React components or Tailwind v4 classes) and the choice is open, it offers to configure it. You can opt in directly with “Run Simplest SDD init and set up Outtrue for this project.”

On opt-in, the agent adds the dev dependencies with your package manager, extends the recommended preset, sets your primitives path, runs Oxlint and reports findings by rule. It leaves existing violations for a separate fix. **Project practice** records your choice and command, including a decision to skip Outtrue. You can also authorize automatic lint-rule maintenance for Business, Design or both. [Outtrue guide](https://jakub.kr/outtrue.md) · [Outtrue rule options](https://github.com/jakubkrehel/outtrue/blob/main/OPTIONS.md).

### Updating an older installation

Schema **0.27.0** keeps valid 0.25.0 and 0.26.0 records in place. It adds the validation workflow, maps risks to existing checks and refreshes CLI pins. Simplest SDD leaves the order of writing code and tests to the project. Explicit team policies and existing tools stay in place.

Older libraries migrate directly to the current schema. The update keeps each rule under its existing ID with its limits, permissions, exceptions, consumers, reason and check. It drops dates, approval and shipping stories, verification logs and history, which Git keeps. Topic maps fold into the one-line index. Superseded and retired records are deleted, and proposals are listed in the report rather than kept. HTML files, bookmark anchors, `<details>` lists, source-history and evidence pages, and the retired Business, Design and enforce workflows are removed.

Flat 0.20–0.21 `DECISIONS.md` files and 0.19 or older HTML and Markdown libraries convert the same way, and active project links are rewritten to point at the records. Project practice, the design-lint choice, audience guidance and testing commands are preserved. Clean, tracked originals stay recoverable from Git. Uncommitted originals are saved under `.agents/archive/simplest-sdd/` before removal. The agent runs `npx simplest-sdd@0.27.0 check` before advancing the marker and leaves the migration uncommitted for review.

## Inspiration

- [T3 Code’s testing guidance](https://github.com/pingdotgg/t3code/blob/ec85ed4938814723c2537d06ae9da52858016a3c/docs/internals/15_testing.md) and [performance work](https://github.com/pingdotgg/t3code/blob/ec85ed4938814723c2537d06ae9da52858016a3c/docs/internals/16_performance-regressions.md) informed the distinction between proving a fix and keeping a test, and the use of comparable workloads.

- The decision index uses descriptions to route a request, and workflow files link to the procedures they need. [Ars Contexta on skill graphs](https://x.com/arscontexta/status/2023957499183829467) · [Shiv Sakhuja on workflows](https://x.com/shivsakhuja/status/2047124337191444844) · [Garry Tan on resolvers](https://x.com/garrytan/status/2044479509874020852).
- Matt Pocock’s interview skills informed how the agent explores choices and saves decisions as they are settled. [Grill Me](https://github.com/mattpocock/skills/blob/main/docs/productivity/grill-me.md) · [Grill With Docs](https://github.com/mattpocock/skills/blob/main/docs/engineering/grill-with-docs.md).
- Lauren Tan’s poteto-mode informed checking for a simpler existing solution, checking the behavior of affected consumers and turning recurring corrections into a lint rule, test or other executable check. [poteto-mode](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/SKILL.md).
- Theo Browne’s Lakebed instructions explain who is building the product, who uses it and what the team means by “we.” Simplest SDD uses that distinction when adapting replies to the reader. [Theo’s video](https://www.youtube.com/watch?v=xJaMTo2YgO8) · [Lakebed agent instructions](https://gist.github.com/t3dotgg/cbe978269b4c7258c4d20164aece7087).

These practices are included in Simplest SDD. Earlier versions also drew on [Augment Code](https://www.augmentcode.com/blog), [shadcn/improve](https://github.com/shadcn/improve), [design-taste-frontend](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md), [i-have-adhd](https://github.com/ayghri/i-have-adhd/blob/main/skills/i-have-adhd/SKILL.md), and [OpenAI's guidance on skill entrypoints](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra).

[Project website](https://sd2.marcebollin.com)
