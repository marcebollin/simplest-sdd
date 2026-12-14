# Change and verify

Inputs: the request, the applicable IDs and constraints, and Project practice.

1. Inspect the current behavior, the component or flow that owns it and its actual callers. If the request contradicts a recorded rule, cite the ID and resolve the choice with the user unless they already settled it.
2. Reuse or extend the capability when its consumers share a rule. Keep a separate flow where the promise differs.
3. Name the regression that matters. Reuse an existing check if it would catch it. Add or extend a test only for a meaningful gap. Exercise the public behavior and assert an observable result against an independent expectation. Skip duplicates and assertions about implementation details.
4. Run the relevant project checks and each applicable record's `Check`. For a repeatable rule, prefer the smallest effective lint rule or behavioral test. Check new lint rules with passing and failing examples. Use review for judgment calls. Report failures or missing prerequisites and what remains unverified.
5. A fix that restores a rule cites its ID. A lasting change the user settled goes to [record](record.md) with the check result. Report newly added lint rules by ID with their findings count.
