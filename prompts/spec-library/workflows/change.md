# Change and verify a feature or design

Use this procedure for an implementation request. Start with the request, the IDs and constraints from the selected Business or Design routes, and Project practice from the entrypoint.

1. Inspect the current behavior, the component or flow that owns it, and its actual callers. Identify which existing consumers rely on the same rule. If the request contradicts a settled rule, cite the ID and resolve the choice with the user unless they already settled it.
2. Reuse or extend the capability when the consumers share a rule. Keep a separate flow where the business promise differs. Implement the requested scope under the project's testing discipline, including test-first work where configured.
3. Verify the requested behavior and affected existing consumers using the project checks. Run the checks identified in the affected Business and Design records. When implementing or revising a repeatable constraint, [enforce the decision](enforce.md) and carry the rule IDs, results and any new-rule visuals into the handoff. On failure, fix and rerun what you can. Identify any missing prerequisite or remaining failure and leave delivery unverified.
4. A fix that restores an existing rule cites that record. If the user settled a lasting change to a business promise, design rule or sharing boundary, [record the change](record.md) with the affected IDs, agreement and available delivery evidence. An undelivered agreement can still be recorded as approved. Report the outcome, checks, outstanding gaps and links to the affected decisions.
