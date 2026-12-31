import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { home, readingList, read, runCli, write } from "../eval/fixture.mjs";

// These cells are the instructions an agent receives, not a second policy in the grader.
function disposition(workflow, coverage, ci) {
  const rows = workflow.split("\n").filter(line => line.startsWith("|"))
    .map(line => line.slice(1, -1).split("|").map(cell => cell.trim()));
  const header = rows.find(row => row[0] === "Coverage");
  const matches = rows.filter(row => row[0] === coverage);
  assert.equal(matches.length, 1, coverage);
  assert.ok(header?.includes(ci), ci);
  return matches[0][header.indexOf(ci)];
}

function exercise(cwd, command, args, rejected = false) {
  const run = spawnSync(command, args, { cwd, encoding: "utf8" });
  assert.equal(run.status, rejected ? 1 : 0, run.stderr);
  if (rejected) assert.match(run.stderr, /search must open the selected item/);
}

test("an actual compact-card regression distinguishes skipped CI from working coverage", t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "sd2-reading-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  readingList(cwd);
  const workflow = read(cwd, home + "/workflows/validation.md");
  const cards = read(cwd, "cards.mjs");
  const verify = read(cwd, "verify.mjs");
  const ci = read(cwd, "ci.mjs");
  const local = rejected => exercise(cwd, "npm", ["test"], rejected);
  const integration = rejected => exercise(cwd, process.execPath, ["ci.mjs", "cards.mjs"], rejected);
  local(false);
  integration(false);

  write(cwd, "cards.mjs", cards.replace("const href =", 'const href = size === "compact" ? "/items/0" :'));
  local(true);
  integration(true);
  assert.equal(disposition(workflow, "Proven local check", "CI blocks"), "Remove");

  write(cwd, "ci.mjs", ci.replace('"cards.mjs", ', ""));
  integration(false);
  assert.equal(disposition(workflow, "Proven local check", "CI skips or ignores"), "Keep");

  // A weakened assertion can turn both routes green without fixing the bug.
  write(cwd, "ci.mjs", ci);
  write(cwd, "verify.mjs", verify.replace('card.href, expected', 'card.href.startsWith("/items/"), true'));
  local(false);
  integration(false);
  assert.equal(disposition(workflow, "Partial, pending, manual or unverified", "CI blocks"), "Keep");
  write(cwd, "verify.mjs", verify);
  integration(true);
  write(cwd, "cards.mjs", cards);
  integration(false);
  local(false);
});

test("init and update agree on when a promise may leave the library", t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "sd2-policy-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  for (const command of ["init", "update"]) {
    const workflow = runCli(cwd, command).split("### `workflows/validation.md`")[1].split("\n```\n")[0];
    for (const ci of ["CI blocks", "CI skips or ignores", "CI unknown", "No CI"]) {
      assert.equal(disposition(workflow, "Violation impossible by construction", ci), "Remove");
      assert.equal(disposition(workflow, "Partial, pending, manual or unverified", ci), "Keep");
      assert.equal(disposition(workflow, "Proven local check", ci), ["CI blocks", "No CI"].includes(ci) ? "Remove" : "Keep");
    }
  }
});
