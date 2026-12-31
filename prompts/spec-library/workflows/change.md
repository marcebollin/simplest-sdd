# Change and verify

Protect the outcome for everyone using the affected behavior. Resolve conflicts with settled decisions before changing them. Prefer improving the shared implementation that future changes will copy. Keep flows separate where their promises differ.

Name the regression and the observable result that would expose it. Run the relevant project checks and records' `Check` steps. For a fix, compare the same scenario before and after if feasible. A temporary reproduction can suffice. If an existing check missed the bug or changes with the fix, [inspect the evidence](validation.md#protect-the-expectation).

For lasting decisions and recurring mistakes, [enforce the rule](validation.md#enforce-a-decision) and [reconcile affected decisions](record.md). Reuse proof from this run.

Lead with what the user can do now, what happened before and how you know. Use a screenshot or short recording when it explains the difference better. Cite checks or IDs, new lint rules with counts, failures, skips and remaining gaps as applicable. Suggest a concrete improvement for weak checks.
