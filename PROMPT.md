# Simplest SDD bootstrap prompt

Give this instruction to a coding agent in the target project.

```text
Run npx simplest-sdd@latest init and follow the instructions
```

For an existing installation, use `Run npx simplest-sdd@latest update and follow the instructions`. This audits the implementation, existing guidance, recent failures and the checks that protect each decision before migrating. Even a current installation gets an audit.

The agent inspects the project's verification commands, design checks and audience guidance. On a compatible project, you can add “Set up Outtrue for this project” to either the install or update request. The agent configures and runs the linter, reports findings by rule, and records your choice in **Project practice** for later sessions.

After setup, ask “Review validation for this feature” for a read-only assessment or “Improve validation for this feature” to implement and verify changes. “Review recent regressions” and “Review simplification opportunities” also work without edits. The agent matches checks to likely failures and flags changes that weaken expectations.

The agent looks for a way to enforce each settled decision through the project's existing code, types, lint, tests or CI. It suggests improvements for weak or missing checks. Only gaps need written rules. Ask why something works as it does and the agent cites the check or the remaining record.

Update reports every rule and removes a redundant spec only after verifying full coverage. Use `remove` to deactivate the skill while preserving the checks and remaining decisions.

The CLI assembles the workflow from [the shared contract](prompts/contract.md) and the [init](prompts/init.md), [update](prompts/update.md) or [remove](prompts/remove.md) instructions. See the [migration overview](README.md#updating-an-older-installation).
