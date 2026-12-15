# Reading lists

An illustrative library for a reading-list app whose library, search and partner views share one `ItemCard`. The [index](DECISIONS.md) lists [LST-001](records/LST-001.md) under Business and [DES-001](records/DES-001.md) under Design. Nobody needs to read these files. People ask the agent, and the agent reads them.

## Requests

| Request | What the agent does |
| --- | --- |
| “In compact search results, clicking the title no longer opens the item. Fix it.” | Finds DES-001 in the index, inspects `ItemCard` and its three callers, compares the same click on the original and fixed code and extends the existing card test if the regression would otherwise escape. The fix restores the recorded rule, so it cites DES-001 and leaves the records unchanged. |
| “Review validation for the shared card.” | Checks whether a shared component edit actually runs the tests for both sizes. Reports gaps without editing the project. |
| “Improve validation for the shared card.” | Corrects a missed dependency in the existing selection rule if authorized. Verifies that a broken compact link fails the selected check and the working link opens the right item. |
| “Do videos get a reading-time estimate?” | Answers from LST-001: no. Videos show their known runtime, and the label is left out when the runtime is unknown. Cites the ID and makes no edits. |
| “From now on, prefix every video runtime with ‘Runtime: ’.” | Amends LST-001 in place and runs `npx simplest-sdd check`. Implementation waits for a separate request. |
| “Bring the compact card to a LinkedIn preview.” | Opens both records. Asks only the open question: may a LinkedIn preview expose the time label? Records the answer under Business and adds LinkedIn to DES-001's Scope. |
| “Going forward, check both card sizes whenever a card changes.” | Adds one line under Project practice in `SKILL.md`. The decisions stay unchanged. |
| “Let's brainstorm an extra-small card.” | Explores the idea in the conversation. A suggestion is not a decision, so nothing is recorded. |

## How an older library becomes this one

| Earlier source | Result |
| --- | --- |
| A record with approval dates, a shipping story and a verification log | The same ID with the rule, scope, reason and check. Git keeps the story. |
| A topic map routing to several records | One index line per record under Business or Design. The map is deleted. |
| `<a id>` bookmark anchors and a `<details>` list of earlier bookmarks | Removed. Links point straight to `records/<ID>.md`. |
| A flat `DECISIONS.md` with area and ID headings | One record per ID. The file becomes the index. |
| HTML area pages, feature specs and plans | Their lasting rules become records, and the HTML is deleted. |
| A `superseded` record and its successor | Only the successor remains. |
| A suggestion to add a progress badge | Listed in the migration report, not in the library. |
