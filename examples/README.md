# Reading lists

The reading-list index has two sections. **Business** routes to LST-001 when a request changes which items qualify for time labels. **Design** routes to DES-001 when a request changes the card shared by library, search and partner lists. [Open the decision index](DECISIONS.md).

## A clear fix

“In compact search results, clicking the title no longer opens the item. Fix it.”

This request was run with the 0.22.0 CLI against a temporary reading-list project migrated from 0.21.0. Its library, search and partner views call the same `itemCard` function. The project requires TDD and checks of both card sizes.

1. `AGENTS.md` led to `spec-library/SKILL.md`. “Fix it” selected the implementation route. The index entry for opening a card led to [DES-001](records/DES-001.md) and its usability evidence. The time-label and export records stayed closed.
2. The change workflow required inspection of the implementation and its callers. Search and partner used the compact size. Library used the regular size. The shared card returned a null URL only in compact mode.
3. Two new behavioral tests reproduced the null URL for search and partner. After the shared card returned the item URL in both sizes, `npm test` passed all four tests, including the existing regular-card and label checks.
4. The handoff cited DES-001. The fix restored the recorded promise, so the agent left the decision graph unchanged.

### Two other requests on the migrated project

These 0.22.0 trials each used a separate copy and entered through the same project instructions.

| Request | Files and route used | Observed result |
| --- | --- | --- |
| “Across our reading lists, prefix every known video duration with ‘Runtime: ’. This is our product rule going forward. Make the change.” | The index routed to the Lists topic map. LST-001 supplied the label rule and DES-001 identified the shared consumers. The change workflow called the recording workflow with the test result. | The new assertion failed on `9:42` and passed on `Runtime: 9:42`. All four tests passed. LST-001 retained its ID and distinguished local verification from release confirmation. The graph check passed with three records, one topic map and two workflows. |
| “Why do partner exports keep their column order? Please answer from our current decision record.” | The lookup route followed the export index entry to `records/EXP-014.md`. That file had been removed from this copy. | The agent gave the missing path and explained that the index contained no rationale. It opened neither workflow and made no edits. The graph check independently failed on the broken link. |

## A new consumer and one open choice

**Reader:** “Bring the compact card to our partner reading list. People should see how long items take.”

The index routes the shared-card question to [DES-001](records/DES-001.md). Its time-label link leads to [LST-001](records/LST-001.md) because the request changes what readers see about duration. The agent finds that the partner site can use the existing compact size. Articles have a reading-time estimate. Some videos have a known runtime. Estimating video length would conflict with the article-only rule.

**Agent:** “The card already supports the compact size. LST-001 reserves reading estimates for articles. Should the card also show a video's known runtime wherever that same card appears? I recommend labeling it ‘runtime’ and leaving the label out when duration is unknown.”

**Reader:** “Yes. Use the same labels on all three lists.”

The agent extends the shared card's time label and verifies library, search and partner views under the project's TDD policy. It adds the partner list to DES-001 and amends LST-001 with the authorized label behavior. The Business entry for LST-001 and the Design entry for DES-001 each lead to a single record. The example shows their status after delivery.

## Business, Design or both

Three read-only requests went through an installed 0.23.0 entrypoint with this index.

| Request | Route and answer |
| --- | --- |
| “Do videos qualify for an estimated reading time?” | Business opened LST-001. Estimates are for articles. Videos show known runtime, and the label is omitted when runtime is unknown. |
| “On the compact search card, what should clicking its title do?” | Design opened DES-001. Both sizes must open the same item in the same way. The exact click target is unspecified. |
| “For a proposed LinkedIn preview, which time labels can we reuse and what card sizes and interactions are already established?” | Business opened LST-001 for label eligibility. Design opened DES-001 for regular and compact cards and shared activation. Both rules apply to existing lists. Approval to expose the fields on LinkedIn, the crop and the choice of card size are still open. |

If the team later approves using the compact card on LinkedIn, record the new consumer and its approval under DES-001. A separate decision about which fields may be shared belongs in Business. Link the two at the point where one constrains the other.

## A correction in conversation

**Reader:** “Going forward, whenever a card changes, check it in both sizes.”

The agent adds one instruction under **Project practice** in the installed skill. On the next card change, it reads that instruction and checks both sizes. Repeating the request points to the existing instruction. The product decisions keep their IDs.

## How an older library becomes this one

| Earlier source | Result |
| --- | --- |
| A flat `DECISIONS.md` with area and ID headings | The old path becomes the short index. The ID anchors still work as bookmarks. Each complete body, including its approval and shipping history, moves to its own file. |
| An HTML map and a page for each area | Each distinct rule gets a record. The index describes when to open it, and incoming links point to its new path. |
| A design decision named DES-001 and a business spec repeating the card rule | One record with the original ID, approval and scope. |
| A requirement to reserve reading estimates for articles | A linked decision for the time label. |
| A technical plan listing component paths and rendering steps | Retired after the product rules are accounted for. |
| A suggestion to add a progress badge | Listed as an open idea in the migration report. |

In the 0.21.0 trial, the source had three records, two area headings, an incoming README link and a link to project evidence. The staged and working copies of the export decision had different text. The migration preserved both originals byte-for-byte and kept the working text in the record. The three ID bookmarks and both area bookmarks resolved. A second update left the working tree and Git index identical to the first result.

## Historical examples

The [previous discovery conversation](discovery-conversation.md) and [generated spec set](generated-result.md) show the earlier workflow and its technical documents.
