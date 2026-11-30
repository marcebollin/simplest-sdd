# Enforce a decision

Use this procedure when an agreement can be checked repeatedly. Inputs are the decision ID or confirmed agreement, its Business and/or Design scope, and the consumer project's testing and lint practice.

## Choose a check

State the invariant and an allowed exception in observable terms. Search existing checks first. A recurring correction that can be detected in code is a good candidate for a lint rule. For example, a project lint rule can detect calls that bypass a required sharing service, and Outtrue can detect raw colors in a component. Eligibility that depends on the current user's role belongs in a behavioral test. Use a visual review criterion when the distinction requires judgment.

When the project opts into automatic rule maintenance, use the saved scope in Project practice. As an approved or active Business, Design or shared decision settles, add or update its applicable lint rule in the same session. A future rule can be scoped to the new feature or kept pending until its effective date. Honor explicit read-only directions. During authorized implementation or rule maintenance, reuse or extend the smallest check that catches the failure. Exercise a passing case and a triggering case under the project's testing discipline. Link the owning record to the actual rule ID, config or test and its command. One check can serve both Business and Design. When the decision changes, revisit the check and each decision that relies on it. For recording-only work outside that authorization, save the proposed check as pending.

## Session handoff

When this session authors or newly enables lint rules, **show one labeled visual example for each rule in the final response**. Include rules activated by a preset, even with zero violations. Compare the effective rules before and after the change, respecting overrides. Include a newly authored rule once even if it is also newly enabled. Count a shared Business and Design rule once.

For each rule, show its identifier and two concrete cases side by side, labeled **Triggers** and **Passes**. Annotate what differs. For a visible design rule, show a small rendered comparison or annotated mockup. For a business, import or other structural rule, use a decision table or flow diagram showing the input, path and outcome. A labeled Markdown comparison table works in a text-only handoff. Multiple rules can share a sheet or table if every rule has its own labeled example. Distinguish an illustrative case from an observed project finding. Label a required rule option when an example depends on it. Keep example fixes out of the project's source during a report-only run.

Before finishing, match the illustrated rule IDs to the full set of additions. If no rules were added, skip the examples.
