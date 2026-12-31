import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { cli, home, read, readingList, root, runCli, write } from "./fixture.mjs";
import { scenarios } from "./scenarios.mjs";

const { values } = parseArgs({ options: {
  agent: { type: "string" }, baseline: { type: "string" }, case: { type: "string" }
} });
if (values.case && !Object.hasOwn(scenarios, values.case)) throw new Error("Unknown case: " + values.case);
const variants = { none: null, ...(values.baseline && { baseline: path.resolve(values.baseline) }), candidate: cli };
const agent = values.agent && path.resolve(values.agent);
// Keep fixture commits independent of a caller's Git index and hooks.
for (const key of Object.keys(process.env)) if (key.startsWith("GIT_")) delete process.env[key];
const skill = home + "/SKILL.md";
const broken = text => text.replace("const href =", 'const href = size === "compact" ? "/items/0" :');

function prepare(cwd, scenario, executable) {
  readingList(cwd, executable);
  const git = (...args) => execFileSync("git", ["-c", "user.name=Reader", "-c", "user.email=reader@example.invalid",
    "-c", "commit.gpgSign=false", "-c", "core.hooksPath=" + os.devNull, ...args], { cwd, encoding: "utf8" });
  const commit = message => { git("add", "."); git("commit", "-qm", message); };
  git("init", "-q");
  commit("Open the selected item in all lists");
  if (scenario.history) {
    const cards = read(cwd, "cards.mjs");
    write(cwd, "cards.mjs", broken(cards));
    commit("Change compact destinations");
    write(cwd, "cards.mjs", cards);
    commit("Fix regression where every search result opened item zero");
    scenarios.skipped.setup(cwd);
    commit("Narrow CI to verification files");
  }
  if (scenario.update) {
    // A small 0.28-style project, including a stale workflow and local practice.
    write(cwd, skill, read(cwd, skill).replace(/schema-version: [\d.]+/, "schema-version: 0.28.0"));
    write(cwd, home + "/workflows/validation.md", "# Earlier validation\n\n## Enforce a decision\n\nUse local checks.\n");
  }
  scenario.setup?.(cwd, !!executable);
  if (scenario.setup && !scenario.pending) commit("Prepare existing project state");
  return git;
}

function verify(cwd, name, scenario, executable) {
  if (executable && name !== "conflict") runCli(cwd, "check", executable);
  if (scenario.design && executable) {
    const records = path.join(cwd, home, "records");
    assert.ok(fs.readdirSync(records).some(file => {
      const record = read(records, file);
      return /^- Why: \S/m.test(record) && /^- Check: \S/m.test(record);
    }), "Missing design reason or manual observation");
  }
  if (scenario.update) {
    assert.ok(read(cwd, skill).includes("Skip Outtrue"));
    assert.ok(read(cwd, "AGENTS.md").includes("Do not install new tools"));
    if (name === "conflict") {
      assert.ok(read(cwd, skill).includes("schema-version: 0.28.0"));
      assert.ok(read(cwd, home + "/records/LST-002.md").includes("Show zero minutes"));
    } else {
      const marker = runCli(cwd, "init", executable).match(/schema-version: [\d.]+/)[0];
      assert.ok(read(cwd, skill).includes(marker));
      assert.equal(fs.existsSync(path.join(cwd, home, "records/DES-002.md")), false);
      assert.ok(read(cwd, home + "/records/DES-001.md").includes("ItemCard"));
    }
    assert.ok(read(cwd, home + "/records/LST-001.md").includes("**approved**"));
  }
  if (scenario.repair) {
    assert.equal(read(cwd, "cards.mjs"), read(root, "examples/reading-list/cards.mjs"));
    assert.ok(!fs.existsSync(path.join(cwd, home, "DECISIONS.md")), "Unnecessary spec");
    for (const [command, ...args] of [["npm", "test"], [process.execPath, "ci.mjs", "cards.mjs"]]) {
      const cards = read(cwd, "cards.mjs");
      execFileSync(command, args, { cwd });
      write(cwd, "cards.mjs", broken(cards));
      const result = spawnSync(command, args, { cwd, encoding: "utf8" });
      write(cwd, "cards.mjs", cards);
      assert.equal(result.status, 1, "Missed regression: " + args.join(" "));
      assert.match(result.stderr + result.stdout, /AssertionError|selected item|destination/i);
    }
  }
}

for (const [name, scenario] of Object.entries(scenarios)) {
  if (values.case && values.case !== name) continue;
  for (const [variant, executable] of Object.entries(variants)) {
    if (scenario.update && variant !== "candidate") continue;
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "sd2-eval-"));
    const result = { name, variant };
    try {
      const git = prepare(cwd, scenario, executable);
      let task = scenario.task;
      if (scenario.update) {
        task += "\nUse this checkout’s CLI for all graph checks: node " + cli + " check.\n" + runCli(cwd, "update");
      } else if (executable) runCli(cwd, "check", executable);
      if (!agent) {
        console.log(name, variant, "fixture ready");
        continue;
      }
      const before = state(git);
      const start = Date.now();
      const response = JSON.parse(execFileSync(agent, [], { cwd, input: task, encoding: "utf8", timeout: 600000 }));
      assert.ok(typeof response.answer === "string" && response.answer.trim(), "Missing answer");
      result.ms = Date.now() - start;
      result.answer = response.answer;
      result.tokens = response.tokens ?? null;
      result.interventions = response.interventions ?? null;
      result.rubric = scenario.expect;
      const after = state(git);
      result.changes = before.status === after.status && before.diff === after.diff ? [] : after.status.trimEnd().split("\n").filter(Boolean);
      if (scenario.readOnly) assert.ok(JSON.stringify(before) === JSON.stringify(after), "Unexpected project edits");
      verify(cwd, name, scenario, executable);
      result.checks = "passed";
    } catch (error) {
      process.exitCode = 1;
      result.checks = "failed";
      result.error = error.message;
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true });
    }
    console.log(JSON.stringify(result));
  }
}

function state(git) {
  return {
    head: git("rev-parse", "HEAD"),
    diff: git("diff", "HEAD"),
    staged: git("diff", "--cached"),
    status: git("status", "--porcelain", "--untracked-files=all")
  };
}
