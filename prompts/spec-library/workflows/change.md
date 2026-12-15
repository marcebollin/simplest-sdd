# Change and verify

Inputs: the request, the applicable IDs and constraints, and Project practice.

1. Inspect the current behavior, its owner and affected consumers. If the request contradicts a recorded rule, cite the ID and resolve the choice with the user unless they already settled it.
2. Reuse or extend the capability when its consumers share a rule. Keep a separate flow where the promise differs.
3. Name the regression and the observable result that would expose it. Reuse an existing check or extend the cheapest one that can catch a meaningful gap. Use an independent expectation. For a repeatable rule, prefer a small lint rule or behavioral test. Check new lint rules with passing and failing examples.
4. Run the relevant project checks and applicable records' `Check` steps. Confirm the intended case ran. For a fix, compare the same reproduction before and after when feasible. A temporary reproduction can suffice. For uncertain coverage or costly checks, consult [validation](validation.md#choose-evidence).
5. Report the observed outcome, any reused results, failures, skipped checks and remaining gaps. Cite the ID for a restored rule. Send a lasting change the user settled to [record](record.md). Report new lint rules by ID with their findings count.
