# Simplest SDD bootstrap prompt

Give this instruction to a coding agent in the target project.

```text
Run npx simplest-sdd@latest init and follow the instructions
```

The agent inspects the project's verification commands, design checks and audience guidance. On a compatible project, you can add “Set up Outtrue for this project” to either the install or update request. The agent configures and runs the linter, reports findings by rule, and records your choice in **Project practice** for later sessions.

After setup, ask “Review validation for this feature” for a read-only assessment or “Improve validation for this feature” to implement and verify changes. The agent matches checks to likely failures and follows project policy.

The installed skill keeps decisions for agents, not for reading. A settled product promise gets a short record listed under Business in the decision index. A shared design choice, such as how a card works across surfaces, goes under Design. Each record names the lint rule or test that checks it. A recurring workflow correction updates Project practice. To know why something works as it does, ask the agent. Use `update` to rewrite an older library into this format and remove its HTML and human-oriented pages. Use `remove` to deactivate the skill while preserving the decisions.

The CLI assembles the workflow from [the shared contract](prompts/contract.md) and the [init](prompts/init.md), [update](prompts/update.md) or [remove](prompts/remove.md) instructions. See the [migration overview](README.md#updating-an-older-installation).
