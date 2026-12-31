# Reading lists

In this example, the library, search and partner views share an `ItemCard`. The [index](DECISIONS.md) lists only the remaining gaps. Try the [working example](reading-list/cards.mjs) without installing dependencies.

```sh
cd examples/reading-list
npm test
node ci.mjs cards.mjs
```

The first command after changing directories tests all three destinations. The second simulates the integration job for a shared card edit. In a scratch copy, point compact links at `/items/0`. Both commands should fail. If you also remove `cards.mjs` from the list in `ci.mjs`, the simulated job succeeds without running the check. That leaves a gap even though the local test still catches the problem.

## What the update reports

| Source and rule | Outcome | Check and evidence | Remaining gap or suggestion |
| --- | --- | --- | --- |
| DES-002 · both sizes open the same item | Migrated, record removed | Verified `verify.mjs` via `npm test` and the simulated CI entry point. A broken compact link failed locally and the restored link passed. | None |
| [DES-001](records/DES-001.md) · lists use the shared card | Partially covered, retained | The link test checks destinations. A substitute with the right link could pass. | Suggest a component boundary check. Until then, inspect all three lists. |
| [LST-001](records/LST-001.md) · hide unknown durations | Approved, retained | The next feed's missing-duration fixture is pending. | Extend the label test when the schema lands. |
| Project practice · test both sizes on card edits | Already enforced, reminder removed | The CI selector includes shared card edits and runs both size cases. | None |

The agent repairs links to DES-002, including references from other records. If all remaining rules later move into checks, the library needs no decision index.

## Requests

| Request | What the agent does |
| --- | --- |
| “In compact search results, clicking the title no longer opens the item. Fix it.” | Inspects the shared component and search renderer. Reproduces the issue, fixes it and verifies both sizes. Reuses the existing test if it catches the regression. |
| “Review validation for the shared card.” | Checks whether shared edits run the tests and whether all views use the shared component. Reports gaps without editing. |
| “Improve validation for the shared card.” | Restores a missing CI path if authorized. A destination check still leaves the shared-component rule open. |
| “Review recent regressions.” | Traces a misdirected link to its fix and checks whether the original mistake would escape today. |
| “Review simplification opportunities.” | Compares any duplicate renderer with the shared card and describes how to verify a consolidation. |
| “Why hide an unknown duration?” | Cites LST-001 and distinguishes the pending agreement from shipped behavior. |
| “Let's brainstorm an extra-small card.” | Explores the idea without changing project checks or records. |
