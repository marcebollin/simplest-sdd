# Review or improve validation

Use the requested scope and [Project practice](../SKILL.md#project-practice). A review is read-only. For **review validation**, map the actual checks, identify lost guarantees and report the smallest useful improvements. For **improve validation**, close the most consequential gaps within scope, verify through real entry points and [reconcile decisions](record.md). Follow local policy, including intentional test-free projects.

## Map the checks

Trace a costly failure from the user to the owner, other consumers, stored state and recovery. Identify what actually runs for a representative change, including shared files and deletions. Distinguish available commands, automatic checks, required gates and advisory reports. Follow selectors, exclusions, severity, caches and failure propagation through delivery. An empty selection, setup error or skipped job proves nothing.

During setup, keep the few risks that matter most in Project practice. For each, link or give the narrow check, prerequisites, pass condition and when to broaden it. Use a reproducible manual check where appropriate. Flag unverified routes. Keep logs and case lists out of the skill.

## Review recent regressions

Use relevant, available reports, reverts, fixes and history. State the range reviewed and missing evidence. Trace each observed impact to its cause and the check that let it through. Look for missing cases, weak expectations, skipped consumers or stale results. Group repeats by cause. Rank by harm, recurrence and difficulty of recovery. Suggest the smallest prevention and how to replay the failure. Distinguish confirmed regressions from intentional changes. Avoid inferring a new product rule from an incident.

## Review simplification opportunities

Compare the original intent with current callers and evidence. Look for obsolete exceptions, duplicate owners, unnecessary layers and instructions that repeat code, tools or other guidance. For each credible removal or consolidation, name the source, what could break, the simpler alternative and a comparison that would prove it safe. Prioritize real savings. Respect local policy and judgment calls. Leave uncertain cases alone.

## Protect the expectation

Compare changed checks with the prior promise and an independent example. Look for removed assertions, regenerated snapshots, relaxed schemas or tolerances, disabled rules, skips and narrower CI selection. Replay a previously rejected input against the new route. If it now passes, identify the lost guarantee. Allow an intentional change only for a settled new outcome, and verify unaffected cases. Otherwise preserve the expectation and flag the gap. For a fix, use the regression review to identify why it escaped and prevent recurrence within scope. A changed test alone cannot redefine correctness.

## Enforce a decision

Identify the violation, valid cases, exceptions and affected consumers. Prefer a shared boundary, type or schema that makes the mistake impossible. Otherwise reuse or extend the cheapest effective lint rule or behavioral test. Connect it to the normal command and existing CI job. Weigh cost, maintenance and false positives.

Prove a valid example succeeds and a realistic violation fails for the intended reason through that route, in isolation. Restore inputs. Verify exceptions, scope and the check itself. Reuse equivalent proof. Apply this table to the whole promise. “Impossible” means no path can violate the rule even without running a check. Types that depend on a compiler gate need proof through that gate. Local proof requires an effective standard check. Count CI as enforcing only when the relevant changes select it and failures block integration. Never claim a remote run from configuration.

| Coverage | CI blocks | CI skips or ignores | CI unknown | No CI |
| --- | --- | --- | --- | --- |
| Violation impossible by construction | Remove | Remove | Remove | Remove |
| Proven local check | Remove | Keep | Keep | Remove |
| Partial, pending, manual or unverified | Keep | Keep | Keep | Keep |

Keep or remove refers to the written record. Keep only the gap. Remove redundant prose after preserving intent. For weak or missing coverage, suggest the smallest improvement, where it belongs, what would run and how to prove it. Add tools or change delivery policy only when authorized.

## Choose evidence

Choose the cheapest layer that exposes the failure. Add another only for a different risk.

| Risk | Evidence |
| --- | --- |
| Structure, rules or state transitions | Allowed and rejected examples including the boundary |
| Loss, races or retries | Isolated real storage, controlled ordering and final state after recovery |
| Consumers disagree | Write through one interface and read through another |
| UI or packaging | Exercise the delivered artifact with realistic prior state and observe the interaction |
| Performance | Bound work or compare repeated equivalent workloads and variation |
| Variable services or models | Replay sanitized inputs at the external boundary. Separate live trials with controls, repeated samples and a stable rubric within data and cost limits |

## Prove a change

Use the same input, expectation and environment on the baseline and candidate. Preserve local edits and clean up isolated state even on failure. A fix needs the original failure followed by the expected result. Report unavailable baselines, inconclusive comparisons, skips and remaining risks. Show what changed for the user and how to reproduce it.

Start missing coverage with one input, action and expected outcome. Keep a permanent check when a material regression would escape. Make failures show expected and actual results. Control time and randomness. Investigate flakes. Before pruning duplicates, demonstrate the surviving check catches a plausible fault.

Measure slow steps before optimizing. Broaden selection on uncertain dependencies and keep required full checks. Compare cached and uncached runs after changing inputs or configuration. A narrower result cannot satisfy broader scope.
