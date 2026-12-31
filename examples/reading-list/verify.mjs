import assert from "node:assert/strict";
import { library, search, partner } from "./cards.mjs";

// Readers must reach the selected item from every list, including compact cards.
for (const [id, expected] of [["42", "/items/42"], ["17", "/items/17"]]) {
  for (const render of [library, search, partner]) {
    const card = render({ id, title: "Another day" });
    assert.equal(card.href, expected, `${render.name} must open the selected item`);
  }
}
