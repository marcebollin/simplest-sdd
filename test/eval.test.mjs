import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { root } from "../eval/fixture.mjs";

function trial(t, name, action) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "sd2-adapter-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const adapter = path.join(cwd, "adapter.mjs");
  fs.writeFileSync(adapter, `#!/usr/bin/env node
import fs from "node:fs";
const task = fs.readFileSync(0, "utf8");
${action}
console.log(JSON.stringify({ answer: task, interventions: 0 }));
`, { mode: 0o755 });
  const result = spawnSync(process.execPath, ["eval/run.mjs", "--case", name, "--agent", adapter], {
    cwd: root, encoding: "utf8", env: { ...process.env, TMPDIR: cwd }
  });
  assert.deepEqual(fs.readdirSync(cwd).filter(name => name.startsWith("sd2-eval-")), []);
  const rows = result.stdout.trim().split("\n").map(line => JSON.parse(line));
  assert.deepEqual(rows.map(row => row.variant), ["none", "candidate"]);
  return { rows, status: result.status };
}

test("evaluation rejects review edits, even when the adapter claims success", t => {
  const { rows, status } = trial(t, "skipped", 'fs.writeFileSync("extra.md", "unwanted");');
  assert.equal(status, 1);
  for (const row of rows) assert.match(row.error, /Unexpected project edits/);
});

test("evaluation distinguishes an actual CI repair from an unchanged green route", t => {
  const { rows, status } = trial(t, "improve", `
if (fs.existsSync(".agents")) {
  fs.writeFileSync("ci.mjs", fs.readFileSync("ci.mjs", "utf8").replace('["verify.mjs"', '["cards.mjs", "verify.mjs"'));
}`);
  assert.equal(status, 1);
  assert.match(rows[0].error, /Missed regression/);
  assert.equal(rows[1].checks, "passed", rows[1].error);
  assert.equal(rows[1].tokens, null);
  assert.equal(rows[1].interventions, 0);
});
