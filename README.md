# Simplest SDD

**Simplest SDD turns business and design decisions into checks your project already runs.** The agent keeps written rules only for the gaps. If partner spreadsheets depend on CSV column order, a test should reject a reordered export even when nobody reads the spec.

## How it works

1. **Find the promise.** Inspect the code, callers and existing checks. Search `DECISIONS.md` and open relevant records for constraints the project cannot yet enforce. Business covers product promises. Design covers shared components, tokens and interactions.
2. **Make violations fail.** Reuse a shared API, type or schema that prevents the mistake. Otherwise extend an existing lint rule or behavioral test and use the normal validation command and CI path. If the project lacks automation or a check could be stronger, the agent suggests a specific improvement.
3. **Prove it.** For the export, swap two columns in isolation. Confirm the normal command runs the right test and fails for that reason, then restore the order and check that it passes. Preserve the reason in the test name. Once the whole promise is covered, remove the redundant spec and repair links.

When coverage is partial, too costly, requires judgment or awaits implementation, keep the uncovered rule in a short record. For example, a partner rollout agreed ahead of implementation could leave this record.

```markdown
# EXP-014

**approved** Partner CSV exports must keep the agreed column order.

- Gap: The exporter has no automated checks. Implementation awaits the partner rollout.
- Why: Partner spreadsheets read columns by position.
- Scope: `exportPartnerCsv` and the partner download. Exclude the admin export.
- Check: Compare the downloaded header with the partner template.
```

The status becomes `active` when the behavior ships if a gap remains. Ask the agent why a feature works as it does. It cites the enforcing source or the remaining record ID.

## Reviews and improvements

Three requests give you an assessment without edits.

| Request | What you learn |
| --- | --- |
| “Review validation for partner exports.” | Which failures can escape the checks that actually run. |
| “Review recent regressions.” | What broke, why validation missed it and the smallest way to prevent a repeat. The agent uses available history, fixes and reports. |
| “Review simplification opportunities.” | Which code, workarounds or instructions could go, who relies on them and how to verify the simpler alternative. |

A green suite can hide a weaker promise. If an export test changes from checking the exact header to counting columns, the agent tries the original mistake against the new check. Swapped columns still have the same count. Unless the agreement changed, the gap remains.

**“Improve validation for partner exports”** asks the agent to close the gap. It can extend the existing check, change the selector within the allowed scope and confirm that a deliberately reordered export fails through the same entry point. A setup error or an empty run cannot demonstrate the regression. The agent reports the observed outcome and anything it couldn't verify.

The [validation workflow](prompts/spec-library/workflows/validation.md) covers manual checks, automated tests, concurrency, performance and model evaluations. The agent selects what fits the risk and keeps the project's own commands and policies. The CLI's `check` command validates the decision graph only.

## Decisions and improvements through conversation

| What you say | What the agent carries forward |
| --- | --- |
| “The partner list will use our compact card next quarter.” | Checks existing coverage and keeps any pending scope as `approved`. |
| “Going forward, check both sizes whenever you change an item card.” | Checks whether both sizes run automatically. Extends the existing suite when authorized or suggests the missing case and keeps the unresolved practice. |
| “Readers should immediately recognize where to open an item.” | Keeps the design intent and a narrow-screen observation when automation covers only the destination. |
| “Could we try an extra-small card?” | Explores the idea. A suggestion or one-off request stays in the conversation. |
| “Why do both sites share a card?” | Cites the component, check or remaining record and explains the known reason. |

The agent evaluates a settled choice in the same turn. It follows the request and standing permissions for implementation. If an answer would materially change the outcome, it asks. There is no fixed number of questions. You can ask for a deeper interview with **“Grill me”**, or ask it to **“Review reuse”** to compare consumers that seem to implement the same rule.

## What gets installed

```text
AGENTS.md                         # project instructions, route and reply brief
CLAUDE.md                         # imports AGENTS.md
.agents/skills/spec-library/
  SKILL.md                        # lookup, actions and Project practice
  workflows/change.md             # implement and verify
  workflows/validation.md         # validation, regressions and simplification
  workflows/record.md             # enforce a decision or record the gap
  workflows/design-lint.md        # optional Outtrue setup
  DECISIONS.md                    # one line per record under Business and Design
  records/<ID>.md                 # one uncovered constraint
.claude/skills/spec-library       # relative link to the canonical skill
```

`npx simplest-sdd check` verifies the layout, record IDs and statuses, a nonempty `- Gap:` line per record, index coverage, links and workflow reachability. You can run it alongside your project checks in CI. It rejects HTML and any file outside this layout. [Example index](examples/DECISIONS.md) · [Example requests](examples/README.md).

## Use it

Give one instruction to a coding agent working in your project.

| Action | Instruction |
| --- | --- |
| Install | `Run npx simplest-sdd@latest init and follow the instructions` |
| Update | `Run npx simplest-sdd@latest update and follow the instructions` |
| Remove | `Run npx simplest-sdd@latest remove and follow the instructions` |

The CLI prints the instructions and the agent applies them. On install, the agent connects the project's most consequential failures to real checks in **Project practice**. It adds a short brief to `AGENTS.md` about who it works with and who reads its replies, or links to existing guidance. If the reader's preferences are unknown, it leads with the outcome in plain language.

Removal deactivates the skill, preserves project checks and remaining decisions, and returns unique working practices to the project's instructions.

### Optional design linting in your project

During `init` and `update`, the agent discovers your verification commands and design checks. If Outtrue fits your project (React components or Tailwind v4 classes) and the choice is open, it offers to configure it. You can opt in directly with “Run Simplest SDD init and set up Outtrue for this project.”

On opt-in, the agent adds the dev dependencies with your package manager, extends the recommended preset, sets your primitives path, runs Oxlint and reports findings by rule. It leaves existing violations for a separate fix. **Project practice** records your choice and command, including a decision to skip Outtrue. You can also authorize automatic lint-rule maintenance for Business, Design or both. [Outtrue guide](https://jakub.kr/outtrue.md) · [Outtrue rule options](https://github.com/jakubkrehel/outtrue/blob/main/OPTIONS.md).

### Updating an older installation

**Schema 0.29.0 audits the existing implementation on every update.** This includes 0.28.0, current installations and projects with no remaining records.

1. The read-only CLI inventories both installations, compares shipped instructions, checks the canonical graph and lists candidate validation files. A difference can be a local customization.
2. The agent traces each live rule through consumers, code, tests and CI. It also samples high-impact paths, looks for missed regressions and checks for weakened expectations. It can extend existing checks for established behavior within project policy. New tools, delivery changes and unshipped features need separate authorization.
3. The agent merges local guidance, removes obsolete framework instructions and migrates decisions. It summarizes risks and reports each rule with the observed evidence or remaining gap. Conflicts preserve the originals and block the version change.

Here’s how an update might report two rules.

| Rule | Outcome | Evidence and next step |
| --- | --- | --- |
| EXP-014 · export order | Migrated to `export.test.ts`, spec removed | `npm test` rejected swapped columns and passed after restoration. CI selects this suite. |
| DES-001 · shared card | Partially covered, record retained | Tests cover both sizes. Suggest a lint rule to catch custom cards in list renderers. |

Earlier flat, HTML and Markdown libraries migrate directly. Surviving rules keep their IDs, limits, exceptions, reasons and links. The agent repairs references, preserves local policies and archives uncommitted originals under `.agents/archive/simplest-sdd/` before replacement. It runs `npx simplest-sdd@0.29.0 check` before advancing the marker and leaves changes uncommitted for review. [Example migration](examples/README.md).

## Evaluating SD2

In a source checkout, `npm test` exercises the CLI, upgrades and a [working reading list](examples/README.md). It breaks a compact link, skips the relevant CI check and weakens an assertion in isolation. `npm run eval` prepares scenarios without calling a model. The [evaluation guide](https://github.com/marcebollin/simplest-sdd/tree/main/eval) covers optional comparisons with an earlier release and an unassisted project.

## Inspiration

- [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) and [FreeHand](https://github.com/microsoft/FreeHand) informed the shorter entrypoint and comparative evaluations. [Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/) informed the checks for weakened expectations.
- [Anthropic’s review process](https://claude.dev/blog/our-prs-doubled-every-45-days/) and [Julius Marminge’s talk](https://www.youtube.com/watch?v=fJNLcpE52qg) informed the regression review and evidence from real scenarios. [Gabriel’s simplification prompt](https://x.com/gabriel1/status/2130749150522114306) inspired the removal review.
- [AI for UI](https://aiforui.dev/mental-models) and [Owi’s Tuyo walkthrough](https://x.com/owisixseven/status/2131046813415170149) informed the attention to design intent and the interactive example.

- [T3 Code’s testing guidance](https://github.com/pingdotgg/t3code/blob/ec85ed4938814723c2537d06ae9da52858016a3c/docs/internals/15_testing.md) and [performance work](https://github.com/pingdotgg/t3code/blob/ec85ed4938814723c2537d06ae9da52858016a3c/docs/internals/16_performance-regressions.md) informed the distinction between proving a fix and keeping a test, and the use of comparable workloads.

- The decision index uses descriptions to route a request, and workflow files link to the procedures they need. [Ars Contexta on skill graphs](https://x.com/arscontexta/status/2023957499183829467) · [Shiv Sakhuja on workflows](https://x.com/shivsakhuja/status/2047124337191444844) · [Garry Tan on resolvers](https://x.com/garrytan/status/2044479509874020852).
- Matt Pocock’s interview skills informed how the agent explores choices and saves decisions as they are settled. [Grill Me](https://github.com/mattpocock/skills/blob/main/docs/productivity/grill-me.md) · [Grill With Docs](https://github.com/mattpocock/skills/blob/main/docs/engineering/grill-with-docs.md).
- Lauren Tan’s [Correct](https://github.com/cursor/plugins/blob/main/pstack/skills/correct/SKILL.md) and [AI Engineer talk](https://www.youtube.com/watch?v=O_zcc6Xl12g) informed the preference for preventing errors in code, proving checks with real mistakes and keeping prose for gaps.
- Theo Browne’s Lakebed instructions explain who is building the product, who uses it and what the team means by “we.” Simplest SDD uses that distinction when adapting replies to the reader. [Theo’s video](https://www.youtube.com/watch?v=xJaMTo2YgO8) · [Lakebed agent instructions](https://gist.github.com/t3dotgg/cbe978269b4c7258c4d20164aece7087).

These practices are included in Simplest SDD. Earlier versions also drew on [Augment Code](https://www.augmentcode.com/blog), [shadcn/improve](https://github.com/shadcn/improve), [design-taste-frontend](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md), [i-have-adhd](https://github.com/ayghri/i-have-adhd/blob/main/skills/i-have-adhd/SKILL.md), and [OpenAI's guidance on skill entrypoints](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra).

[Project website](https://sd2.marcebollin.com)
