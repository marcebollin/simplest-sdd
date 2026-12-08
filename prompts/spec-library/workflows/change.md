# Change and verify

Inputs: the request, the applicable IDs and constraints, and Project practice.

1. Inspect the current behavior, the component or flow that owns it and its actual callers. If the request contradicts a recorded rule, cite the ID and resolve the choice with the user unless they already settled it.
2. Reuse or extend the capability when its consumers share a rule. Keep a separate flow where the promise differs. Implement under the project's testing discipline, test-first where configured.
3. Verify the request and the affected consumers with the project checks and each record's `Check`. For a repeatable rule, reuse or add the smallest lint rule or behavioral test that catches a violation, and exercise one passing and one failing case. Use a review criterion only when the rule needs judgment. Report missing prerequisites or failures and leave delivery unverified.
4. A fix that restores a rule cites its ID. A lasting change the user settled goes to [record](record.md) with the check result. Report newly added lint rules by ID with their findings count.
