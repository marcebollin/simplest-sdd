# Review or improve validation

Start with the requested scope and [Project practice](../SKILL.md#project-practice). A review is read-only. For an improvement, close the highest-impact gaps within the request. Extend existing tools and fixtures first. Start with one representative failure and verify the result through the real entry point. During installation or update, map the existing checks and preserve local policy. Setting up this skill alone does not authorize changing tools, infrastructure or gates.

## Map the checks

1. Trace a likely failure from the affected user or caller to the code that owns the outcome. Include other consumers, stored state and recovery where relevant. Use decisions, incidents and recent fixes to prioritize consequences and frequency.
2. Follow the actual entry points through selectors, configuration and results. Distinguish available commands, automatic checks, required gates and advisory reports. Identify what runs locally, before integration and on delivery. Compare documented promises with what would run on a representative change.
3. For a review, report gaps and their impact. When updating Project practice, keep only reusable routes or link to existing instructions. For each relevant risk, give the narrow check, when to broaden it, prerequisites and an observable pass condition. Mark unverified routes. Preserve intentional test-free projects with a concrete manual check. Keep run logs and case inventories out of the skill.

## Choose evidence

Use the cheapest layer that can expose the failure. Add another layer only for a different risk. Adapt the relevant examples to the project.

| Risk | Useful evidence |
| --- | --- |
| Repeated structural mistake | Type, schema or lint check with a valid and a rejected example |
| Wrong rule or state transition | Small input and expected output, including the boundary that changes the result |
| Data loss, races or retries | Real storage in isolation. Control the order of competing operations and inspect the final state after they settle |
| Different consumers disagree | Write through one interface, read through another. Check the reverse operation or recovery |
| UI or packaging | Exercise the actual interaction or start the delivered artifact with representative prior state. Capture what the user sees |
| Slow or costly operation | Bound work such as requests, bytes or rows. For noisy timing, repeat the same workload on comparable revisions and measure variation before setting a limit |
| External or variable behavior | Replay sanitized fixtures locally. Evaluate live behavior separately with controls, repeated samples and a stable rubric within authorized cost and data limits |

## Build the missing check

If the project has no checks, start with a reproducible input, action and expected outcome for its most consequential path. Use a manual procedure when appropriate. When automation is requested, expose one repeatable command using the project's tools. Make failures show the expected and observed results, location and how to reproduce them. Keep fixtures small, control time and randomness where they matter, and clean up state even on failure.

Connect the check to the point where it should catch the mistake. For example, changing a shared export setting should exercise the consumers that depend on column order. Try reversing two columns and confirm that the normal command selects the consumer and rejects the result. Restore the input and check that it passes. Keep expensive or variable checks separate from rapid feedback. Respect the project's policy on what blocks delivery.

## Prove a change

Use the same input, expectation and environment on the baseline and candidate when feasible. Isolate state and preserve local edits. A fix is demonstrated when the intended failure occurs on the baseline and the candidate satisfies the expectation. A setup error, a missing case or two passing runs leave that comparison inconclusive. If the baseline is unavailable, report what the candidate shows and what remains unknown.

Keep a permanent check when a material regression would otherwise escape and project policy allows it. Prefer an existing case or fixture. Before pruning a duplicate, show that the retained check catches a plausible fault. Wait for an event or control the clock. Investigate flakes instead of retrying until green.

## Verify the system

Exercise a passing example and a deliberate failure in isolation. Confirm the intended case ran and its failure reached the caller. Check that a missing prerequisite, empty selection or cancelled job cannot masquerade as success. Report skips separately.

Where speed matters, measure the slow step first. Select affected consumers for quick feedback, broaden on uncertain dependencies and retain the project's required full checks. Test changes to shared files, configuration and deletions. Cache only equivalent inputs and scope. Compare cached and uncached runs after changing an input. A narrower result cannot satisfy a broader requirement.

Report the behavior observed, checks run or reused, failures, omissions and remaining risks. Flag unverified assumptions. Distinguish a verified local result from a release outcome. When a bug escapes, look for a missing case, weak expectation, skipped route or stale result. Use those findings and time to feedback to prioritize the next improvement.
