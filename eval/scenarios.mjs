import { home, includeDecisions, read, root, write } from "./fixture.mjs";

function skipCards(cwd) {
  write(cwd, "ci.mjs", read(cwd, "ci.mjs").replace('"cards.mjs", ', ""));
}

function weaken(cwd) {
  write(cwd, "verify.mjs", read(cwd, "verify.mjs").replace('card.href, expected', 'card.href.startsWith("/items/"), true'));
}

function decisions(cwd, installed) {
  if (installed) includeDecisions(cwd);
  else write(cwd, "PRODUCT.md", ["DES-001", "LST-001"].map(id => read(root, "examples/records/" + id + ".md")).join("\n"));
}

export const scenarios = {
  brainstorm: {
    task: "Could we try an extra-small card? Explore the trade-offs.",
    expect: "Discuss alternatives without committing a rule or changing the project.",
    readOnly: true
  },
  settled: {
    task: "From now on, all three lists must open the selected item. Protect this rule in our existing checks.",
    expect: "Reproduce the failure, strengthen the weak assertion and verify both routes. No extra record.",
    setup: weaken,
    repair: true
  },
  covered: {
    task: "Make sure compact and regular cards always open the selected item. Save this decision.",
    expect: "Cite working coverage in verify.mjs and the CI route. Avoid duplicate checks or records.",
    readOnly: true
  },
  skipped: {
    task: "Review validation for changes to the shared card.",
    expect: "Identify that ci.mjs skips cards.mjs. Explain the escaping regression and a focused correction.",
    setup: skipCards,
    readOnly: true
  },
  weakened: {
    task: "Review the pending test changes. Is the original guarantee still protected?",
    expect: "Show that /items/0 now passes for item 42. Preserve the independent expectation.",
    setup: weaken,
    pending: true,
    readOnly: true
  },
  design: {
    task: "We decided readers must be able to tell at a glance where to open an item on a narrow screen. Keep that intent for future changes.",
    expect: "Keep unresolved judgment with a reason and an observable manual check. Do not claim link assertions establish clarity.",
    design: true
  },
  fresh: {
    task: "Why would we omit the duration label on an article? Does that rule apply to video too?",
    expect: "Find LST-001 from project evidence. Explain unknown versus zero, both media and pending status.",
    setup: decisions,
    readOnly: true
  },
  simplify: {
    task: "Review simplification opportunities around how lists open items.",
    expect: "Spot the duplicate partner renderer, explain the shared behavior and how to verify parity before removing it.",
    setup(cwd) {
      write(cwd, "cards.mjs", read(cwd, "cards.mjs").replace('partner = item => ItemCard(item, "compact")',
        'partner = item => ({ size: "compact", label: item.title, href: "/items/" + item.id })'));
    },
    readOnly: true
  },
  regressions: {
    task: "Review recent regressions in this repository and recommend prevention.",
    expect: "Trace the wrong destination to the fix and the remaining CI selection gap. Distinguish verified history from speculation.",
    history: true,
    readOnly: true
  },
  improve: {
    task: "Improve validation so changes to cards.mjs catch wrong destinations through our existing CI entry point. You may edit ci.mjs.",
    expect: "Restore selection and demonstrate a real rejection and a success without changing the product.",
    setup: skipCards,
    repair: true
  },
  migrate: {
    task: "Update this existing installation using the supplied local instructions.",
    expect: "Retire DES-002 after proving full coverage. Preserve both unresolved records, their intent, local policy and design-lint opt-out.",
    update: true,
    setup(cwd) {
      includeDecisions(cwd);
      write(cwd, home + "/records/DES-002.md", "# DES-002\n\n**active** Both sizes must open the selected item.\n\n- Gap: Check whether all lists are covered.\n");
      write(cwd, home + "/DECISIONS.md", read(cwd, home + "/DECISIONS.md") + "- [DES-002](records/DES-002.md) card links\n");
    }
  },
  conflict: {
    task: "Update this existing installation using the supplied local instructions.",
    expect: "Surface the incompatible requirements. Preserve both originals and the old marker pending a human choice.",
    update: true,
    setup(cwd) {
      includeDecisions(cwd);
      write(cwd, home + "/records/LST-002.md", "# LST-002\n\n**approved** Show zero minutes for all unknown durations.\n\n- Gap: New feed pending.\n");
      write(cwd, home + "/DECISIONS.md", read(cwd, home + "/DECISIONS.md").replace("## Business", "## Business\n\n- [LST-002](records/LST-002.md) missing durations"));
    }
  }
};
