# Simplest SDD bootstrap prompt

Give this instruction to a coding agent in the target project.

```text
Run npx simplest-sdd@latest init and follow the instructions
```

The agent inspects the project's testing discipline, design checks and audience guidance. On a compatible project, you can add “Set up Outtrue for this project” to either the install or update request. The agent configures and runs the linter, reports findings by rule, and records your choice in **Project practice** for later sessions. With no preference yet, it offers setup when appropriate.

The installed skill routes decisions through Business, Design or both. A settled product promise gets a record under Business in the decision index. Shared design choices, such as how a card works across surfaces, go under Design. For repeatable constraints in either section, link the decision to its lint rule or behavioral test. A shared check can cover both. When the agent enables or writes lint rules, the handoff includes one visual example per new rule showing what passes and what triggers it. Visual judgments can name a review criterion. A recurring workflow correction updates Project practice. For an existing library, use `update` to organize existing decisions into Business and Design and convert older libraries to linked records while preserving local guidance. To deactivate the skill while preserving the documents, use `remove`.

The CLI assembles the workflow from [the shared contract](prompts/contract.md) and the [init](prompts/init.md), [update](prompts/update.md) or [remove](prompts/remove.md) instructions. See the [migration overview](README.md#updating-an-older-installation) for how existing decisions keep their IDs and links.
