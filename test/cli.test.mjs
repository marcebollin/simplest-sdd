import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { install, includeDecisions, readingList, read, write } from "../eval/fixture.mjs";
import { assembleContract, skillFiles } from "../prompts/render.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "bin", "simplest-sdd.mjs");
const packageJson = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const versions = JSON.parse(fs.readFileSync(path.join(root, "schema", "versions.json"), "utf8"));

test("prints help and the package version", () => {
  const output = run(["--help"]);

  for (const command of ["init", "update", "remove", "check"]) {
    assert.ok(output.includes(`npx simplest-sdd@latest ${command}`));
  }
  assert.match(output, /does not edit project files directly/);
  assert.doesNotMatch(output, /analytics|codex-usage|--format|--session/);
  assert.equal(run([]), output);
  assert.equal(run(["--version"]).trim(), packageJson.version);
  assert.ok(versions.versions.some(({ version }) => version === versions.currentSchemaVersion));
});

test("rejects the removed telemetry commands and options", () => {
  for (const command of ["analytics", "codex-usage"]) {
    const result = invoke([command]);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.startsWith(`Unknown command: ${command}\n`));
    assert.equal(result.stdout, "");
  }

  for (const option of ["--format", "--format=json", "--session", "--session=old-session"]) {
    const result = invoke(["update", option]);
    assert.equal(result.status, 1);
    assert.equal(result.stderr.trim(), `Unknown option: ${option}`);
    assert.equal(result.stdout, "");
  }
});

test("retains argument validation for the supported commands", () => {
  for (const [args, error] of [
    [["update", "--cwd"], "Missing value for --cwd"],
    [["init", "update"], "Unexpected argument: update"],
    [["init", "--unknown"], "Unknown option: --unknown"]
  ]) {
    const result = invoke(args);
    assert.equal(result.status, 1);
    assert.equal(result.stderr.trim(), error);
  }
});

test("prints the init template with the shared contract and current schema version", () => {
  const output = run(["init"]);

  assert.equal(output, rendered("init").trimEnd() + "\n");
  assert.ok(output.includes(renderedContract()));
  assert.doesNotMatch(output, /\{\{[a-zA-Z]+\}\}/);
  assert.doesNotMatch(output, /Detected Local State|Simplest SDD Schema Versions/);
});

test("update delivers the same contract as init, after the detected state and history", (t) => {
  const output = run(["update", "--cwd", project(t, versions.currentSchemaVersion)]);
  const rules = rendered("update");

  assert.ok(output.endsWith(rules.slice(rules.indexOf("## Rules")).trimEnd() + "\n"));
  assert.ok(output.includes(renderedContract()));
  assert.ok(output.indexOf("## Detected Local State") < output.indexOf("## Simplest SDD Schema Versions"));
  assert.ok(output.indexOf("## Simplest SDD Schema Versions") < output.indexOf("## Rules"));
  assert.doesNotMatch(output, /\{\{[a-zA-Z]+\}\}/);
});

test("fresh installs and existing libraries receive the audience brief before an update can be treated as complete", (t) => {
  const init = run(["init", "--cwd", project(t)]);
  const brief = init.match(/^### Audience and Communication\n([\s\S]*?)(?=^### )/m)?.[1].trim();
  assert.ok(brief, "init must tell the agent how to set up the audience brief");
  assert.match(brief, /`AGENTS\.md`/);

  for (const version of ["0.20.1", versions.currentSchemaVersion]) {
    const output = run(["update", "--cwd", project(t, version)]);
    assert.ok(output.includes(brief), `update from ${version} must include the same guidance`);
    const inspection = output.indexOf("## Inspect The Installation");
    const stop = output.indexOf("validate and stop", inspection);
    assert.ok(inspection >= 0 && stop > inspection);
    assert.match(output.slice(inspection, stop), /communication guidance/i);
  }
});

test("consumer installation and migration reach optional Outtrue setup", (t) => {
  for (const [command, version] of [["init"], ["update", "0.23.0"], ["update", versions.currentSchemaVersion]]) {
    const output = run([command, "--cwd", project(t, version)]);
    const start = output.indexOf("## Rules");
    const stop = output.indexOf(command === "update" ? "validate and stop" : "## The Workflow Contract", start);
    assert.ok(stop > start);
    assert.match(output.slice(start, stop), /Design Lint Adoption/i,
      "the setup flow must reach the choice before it can declare a compliant installation");

    // Read the installer policy itself, separate from the lint template provided for later use.
    const policy = output.split("\n### Design Lint Adoption\n")[1]?.split(/\n#{2,3} /)[0];
    assert.ok(policy, "missing consumer adoption policy");
    assert.match(policy, /workflows\/design-lint\.md/);
    assert.match(policy, /Project practice/i);
    assert.match(policy, /React.*Tailwind v4/i);
    assert.match(policy, /offer[^\n]*Outtrue/i);
    assert.match(policy, /saved opt-out/i);
    assert.match(policy, /unattended|unanswered|no answer/i);
    assert.match(policy, /existing lint|established Outtrue/i);
  }
});

test("the resolver loads the implementation and recording procedures separately", () => {
  const contract = renderedContract();
  const skill = contract.match(/```markdown\n(---\n[\s\S]*?)\n```/)[1];
  const recording = contract.split("### `workflows/record.md`")[1].split("\n```\n")[0];

  assert.match(skill, /^---\nname: spec-library\ndescription: [^\n]*conversation[^\n]*\n---/);
  assert.ok(skill.includes(`<!-- simplest-sdd-schema-version: ${versions.currentSchemaVersion} -->`));
  assert.match(skill, /DECISIONS\.md/);
  assert.match(skill, /^## Project practice$/m);
  assert.match(skill, /\*\*Business\*\*/);
  assert.match(skill, /\*\*Design\*\*/);
  assert.match(skill, /\]\(workflows\/change\.md\)/);
  assert.match(skill, /\]\(workflows\/record\.md\)/);
  assert.match(skill, /\]\(workflows\/design-lint\.md\)/);
  assert.doesNotMatch(skill, /npx simplest-sdd|superseded|workflows\/(?:business|design|enforce)\.md/);
  for (const status of ["approved", "active"]) {
    assert.ok(recording.includes(`\`${status}\``), status);
  }
  for (const status of ["proposed", "superseded", "retired"]) {
    assert.ok(!recording.includes(status), status);
  }
});

test("installed instructions are written for agents, with no HTML or visual handoff", t => {
  for (const output of [run(["init", "--cwd", project(t)]), run(["update", "--cwd", project(t, "0.24.0")])]) {
    const contract = output.slice(output.indexOf("## The Workflow Contract"));
    assert.match(contract, /people consult a decision by asking the agent/i);
    assert.match(contract, /no HTML/);
    assert.match(contract, /Nothing else belongs in the library: no HTML, topic maps/);
    assert.doesNotMatch(contract, /visual example|Session handoff|Triggers|<a id|<details>|explicit HTML anchor/i);
  }
});

test("init and the installed workflow allow clear requests to proceed without a question quota", () => {
  for (const output of [run(["init"]), renderedContract()]) {
    assert.match(output, /no minimum/i);
    assert.match(output, /clear request can proceed immediately/i);
    assert.doesNotMatch(output, /at least (?:five|eight|\d+) questions|five-question|eight-question/i);
  }
});

test("install and update both supply reuse guidance and the opt-in modes", (t) => {
  for (const command of ["init", "update"]) {
    const output = run([command, "--cwd", project(t)]);
    const guidance = output.slice(output.indexOf("## Product decisions and reuse"), output.indexOf("### Library Layout"));
    assert.match(guidance, /Extend before you build/);
    assert.match(guidance, /existing users/);
    assert.match(output, /invocation policy/);
    for (const request of ["Grill me.", "Why does it work this way?", "Review reuse."]) {
      assert.ok(output.includes(`**"${request}"**`), request);
    }
  }
});

test("new and upgraded projects get focused checks without a prescribed test order", t => {
  for (const [command, version] of [["init"], ["update", "0.25.0"], ["update", versions.currentSchemaVersion]]) {
    const output = run([command, "--cwd", project(t, version)]);
    const change = output.split("### `workflows/change.md`")[1].split("\n```\n")[0];
    assert.match(change, /regression/i);
    assert.match(change, /existing (?:test|check)/i);
    assert.match(change, /observable (?:behavior|result)/i);
    assert.match(output, /intentional test-free/);
    assert.doesNotMatch(output, /\bTDD\b|test[- ]first|red.?green|agree (?:on )?(?:public )?seams|failing behavioral test/i);
    if (command === "update") {
      assert.match(output.slice(0, output.indexOf("validate and stop")), /workflows\/change\.md/);
    }
  }
});

test("review and improvement requests reach project-specific validation on install and upgrade", t => {
  for (const [command, version] of [["init"], ["update", "0.26.0"], ["update", versions.currentSchemaVersion]]) {
    const output = run([command, "--cwd", project(t, version)]);
    const start = output.indexOf("## Rules");
    const end = output.indexOf(command === "update" ? "validate and stop" : "## The Workflow Contract", start);
    assert.ok(end > start);
    assert.match(output.slice(start, end), /Project Practice/);
    const workflow = output.split("### `workflows/validation.md`")[1]?.split("\n```\n")[0];
    assert.ok(workflow);
    assert.match(workflow, /review is read-only/i);
    assert.match(workflow, /baseline and candidate/);
    assert.match(workflow, /empty selection/);
    assert.match(output, /\]\(workflows\/validation\.md\)/);
    assert.match(output, /intentional test-free/);
  }
});

test("fresh init is read-only and prescribes no legacy artifacts", (t) => {
  const cwd = project(t);
  const output = run(["init", "--cwd", cwd]);

  assert.doesNotMatch(output, /execution\.json|executions\.jsonl|How would you rate|legacy/);
  assert.match(output, /run `npx simplest-sdd@latest update` instead/);
  assert.deepEqual(fs.readdirSync(cwd), []);
});

test("prints the detected state of a legacy library without modifying it", (t) => {
  const cwd = project(t, "0.18.0");
  const skillDir = path.join(cwd, ".agents", "skills", "spec-library");
  fs.writeFileSync(path.join(cwd, "AGENTS.md"), "# Agent guide\n");
  fs.writeFileSync(path.join(cwd, "CLAUDE.md"), "@AGENTS.md\n");
  writeFiles(skillDir, [
    ["index.html", "<!doctype html><title>Spec Library</title>\n"],
    ["specs/index.html", "<!doctype html>\n"],
    ["specs/checkout/business.html", "<!doctype html>\n"],
    ["specs/checkout/technical.html", "<!doctype html>\n"],
    ["specs/checkout/plan.html", "<!doctype html>\n"],
    ["specs/refunds/business.html", "<!doctype html>\n"],
    ["decisions/index.html", "<!doctype html>\n"],
    ["decisions/design.html", "<!doctype html>\n"],
    ["decisions/architecture.html", "<!doctype html>\n"],
    ["references/discovery.md", "# Discovery\n"],
    ["references/execution.md", "# Execution\n"],
    ["templates/plan.html", "<!doctype html>\n"]
  ]);
  const before = snapshot(cwd);

  const output = run(["update", `--cwd=${cwd}`]);

  assert.match(output, /regular file importing @AGENTS\.md/);
  assert.match(output, /found \(0\.18\.0\)/);
  assert.match(output, /decision map \(`index\.html`\): file/);
  assert.match(output, /documents in `decisions\/`: 2/);
  assert.match(output, /legacy feature documents in `specs\/`: 2 business, 1 technical, 1 plan/);
  assert.match(output, /legacy indexes: `specs\/index\.html`, `decisions\/index\.html`/);
  assert.match(output, /legacy references: `references\/discovery\.md`, `references\/execution\.md`/);
  assert.match(output, /legacy templates: directory/);
  assert.deepEqual(snapshot(cwd), before);
});

test("inventories a physical Claude-only installation with unversioned Markdown sources", (t) => {
  const cwd = project(t);
  const library = path.join(cwd, ".claude", "skills", "spec-library");
  writeFiles(library, [
    ["SKILL.md", "---\nname: spec-library\ndescription: Project rules.\n---\n"],
    ["specs/INDEX.md", "# Features\n"],
    ["decisions/INDEX.md", "# Decisions\n"],
    ["decisions/001-exports.md", "# Exports keep visible order\n"],
    ["specs/saved/business.md", "Every export includes all matching items.\n"],
    ["specs/saved/technical.md", "Use a buffered writer.\n"],
    ["specs/saved/plan.md", "Update the exporter.\n"],
    ["specs/discovery/business.html", "<article>Export every result type.</article>"],
    ["archive/specs/retired/plan.md", "Already retired.\n"]
  ]);
  const before = snapshot(cwd);
  const output = run(["update", "--cwd", cwd]);

  assert.match(output, /\.claude\/skills\/spec-library\/SKILL\.md`: found \(unversioned\)/);
  assert.match(output, /documents in `decisions\/`: 1/);
  assert.match(output, /legacy feature documents in `specs\/`: 2 business, 1 technical, 1 plan/);
  assert.match(output, /legacy indexes: `specs\/INDEX\.md`, `decisions\/INDEX\.md`/);
  assert.deepEqual(snapshot(cwd), before);
});

test("update sees both sides of a partial 0.19 conversion and skips recovery copies", (t) => {
  const cwd = project(t, "0.19.0");
  const library = path.join(cwd, ".agents", "skills", "spec-library");
  writeFiles(library, [
    ["DECISIONS.md", "# Product decisions\n\n### DES-001\nExisting record.\n"],
    ["index.html", '<a href="decisions/lists.html#DES-001">Shared card</a>'],
    ["decisions/lists.html", '<article id="DES-001" data-status="active">Shared card</article>'],
    ["references/decisions.md", "# Decision records\n"],
    ["references/testing.md", "Use npm test.\n"],
    ["archive/decisions/old.html", "Historical only.\n"]
  ]);
  writeFiles(cwd, [[".agents/archive/simplest-sdd/decisions/other.html", "Another original.\n"]]);
  const before = snapshot(cwd);
  const output = run(["update", "--cwd", cwd]);
  assert.match(output, /decision file `DECISIONS\.md`: file/);
  assert.match(output, /legacy decision map \(`index\.html`\): file/);
  assert.match(output, /documents in `decisions\/`: 1/);
  assert.match(output, /legacy references: `references\/decisions\.md`, `references\/testing\.md`/);
  assert.deepEqual(migrationVersions(output), [versions.currentSchemaVersion]);
  assert.deepEqual(snapshot(cwd), before);
});

test("every older installation receives only the self-contained baseline migration", (t) => {
  const baselineIndex = versions.versions.findIndex(entry => entry.version === versions.migrationBaseline);
  assert.ok(baselineIndex >= 0);
  const expectedVersions = versions.versions.slice(0, baselineIndex + 1).map(entry => entry.version);
  const previousVersions = versions.versions.slice(baselineIndex + 1);
  assert.ok(previousVersions.some(entry => entry.version === "0.18.0"));
  for (const installedVersion of [undefined, "unversioned", ...previousVersions.map(entry => entry.version)]) {
    const cwd = project(t, installedVersion);
    writeFiles(path.join(cwd, ".agents", "skills", "spec-library"), [
      ["specs/checkout/business.html", '<!doctype html><section id="scope">Keep this exact text.</section>\n'],
      ["decisions/design.html", '<!doctype html><article id="DES-001">Approved decision</article>\n'],
      ["references/local-policy.md", "# Custom policy\nPreserve these instructions.\n"]
    ]);
    const before = snapshot(cwd);
    const output = run(["update", "--cwd", cwd]);

    assert.deepEqual(migrationVersions(output), expectedVersions, installedVersion ?? "missing");
    assert.match(output, /self-contained baseline/);
    assert.deepEqual(snapshot(cwd), before, `${installedVersion ?? "missing"} installation was modified`);
  }
});

test("the migration covers the original formats and protects decisions and uncommitted work", (t) => {
  const output = run(["update", "--cwd", project(t, "0.18.0")]);
  for (const source of ["business.html", "business.md", "technical.html", "plan.html", "archive/"]) {
    assert.ok(output.includes(source), source);
  }
  assert.match(output, /open questions, suggestions, proposals and rejected alternatives out of the decision set/i);
  assert.match(output, /Preserve existing IDs, reasons and scope/);
  assert.match(output, /Drop material kept for human reading/);
  assert.match(output, /Delete `superseded` and `retired` records/);
  assert.match(output, /Fold topic-map routes into the index/);
  assert.match(output, /remove everything in the library outside the layout: all HTML files/);
  assert.match(output, /dirty, staged, untracked or non-Git original/);
  assert.match(output, /Keep the Git index intact/);
  assert.ok(output.includes("DECISIONS.md#"));
  assert.ok(output.includes(".agents/archive/simplest-sdd/"));
});

test("omits migration history for a current installation", (t) => {
  const output = run(["update", "--cwd", project(t, versions.currentSchemaVersion)]);

  assert.match(output, /installed schema is current; no migration history is needed/);
  assert.match(output, /Do not rewrite compliant files/);
  assert.doesNotMatch(output, /codex-usage|execution\.json|executions\.jsonl/);
  assert.deepEqual(migrationVersions(output), []);
});

test("update recognizes a previously archived report without an active skill", (t) => {
  const cwd = project(t);
  writeFiles(cwd, [[".agents/archive/simplest-sdd/staged/data/executions.jsonl", "original, unread\n"]]);
  const before = snapshot(cwd);
  const output = run(["update", "--cwd", cwd]);
  assert.ok(output.includes("data/executions.jsonl"));
  assert.match(output, /leave the skill inactive/);
  assert.doesNotMatch(output, /original, unread/);
  assert.deepEqual(snapshot(cwd), before);
});

test("does not recommend downgrading a newer installation", (t) => {
  const output = run(["update", "--cwd", project(t, "99.0.0")]);

  assert.match(output, /Do not downgrade it/);
  assert.match(output, /stop and report the version/);
  assert.deepEqual(migrationVersions(output), []);
});

test("updates identify retired files even at the current marker without reading run data", (t) => {
  const cwd = project(t, versions.currentSchemaVersion);
  const skillDir = path.join(cwd, ".agents", "skills", "spec-library");
  const specsDir = path.join(skillDir, "specs");
  writeFiles(skillDir, [
    ["specs/first/execution.json", "old or incomplete record\n"],
    ["specs/group/second/execution.json", "{not valid json"],
    ["specs/first/business.html", "<!doctype html><title>Keep this spec</title>\n"],
    ["data/executions.jsonl", '{"legacy":true}\ninvalid old line\n'],
    ["data/unrelated.json", '{"keep":true}\n']
  ]);
  fs.symlinkSync(specsDir, path.join(specsDir, "loop"));
  const before = snapshot(cwd);

  for (const command of ["init", "update", "remove"]) {
    const output = run([command, "--cwd", cwd]);
    if (command === "update") {
      for (const legacy of ["specs/**/execution.json", "data/executions.jsonl", "templates/execution-template.json", "schema/execution.schema.json", "examples/execution-record.json"]) {
        assert.ok(output.includes(legacy), legacy);
      }
      assert.match(output, /Delete .*generated run reports/);
      assert.match(output, /including .*framework recovery copies/);
      assert.match(output, /Remove .*rating requests.*usage collection/);
      assert.doesNotMatch(output, /historical `data\/executions\.jsonl`.*to that recovery location/);
    } else {
      assert.doesNotMatch(output, /execution\.json|executions\.jsonl|legacy execution ledger|feature execution records/);
    }
    if (command !== "init") {
      assert.match(output, /legacy feature documents in `specs\/`: 1 business, 0 technical, 0 plan/);
    }
    assert.doesNotMatch(output, /old or incomplete record|not valid json|invalid old line/);
    assert.deepEqual(snapshot(cwd), before);
  }
});

test("reports an absent library without creating any project files", (t) => {
  const cwd = project(t);
  for (const command of ["update", "remove"]) {
    const output = run([command, "--cwd", cwd]);
    assert.match(output, /decision map \(`index\.html`\): missing/);
    assert.doesNotMatch(output, /legacy execution ledger|feature execution records|execution\.json|executions\.jsonl/);
    assert.deepEqual(fs.readdirSync(cwd), []);
  }
  assert.match(run(["update", "--cwd", cwd]), /If neither .* contains a library or its documents, direct the user to `npx simplest-sdd@latest init`/);
});

test("prints conservative removal instructions", () => {
  const output = run(["remove"]);

  assert.match(output, /Removal Instructions/);
  assert.match(output, /It does not delete the project's recorded decisions/);
  assert.match(output, /Delete one only after showing the exact files and receiving explicit confirmation/);
  assert.ok(output.includes("Preserve `DECISIONS.md`"));
  assert.ok(output.includes("Project practice"));
  assert.match(output, /## Product decisions and reuse`, or the older `## Spec-driven workflow`/);
  assert.doesNotMatch(output, /\{\{[a-zA-Z]+\}\}/);
});

test("ships the shared contract and none of the retired helpers", () => {
  assert.ok(packageJson.files.includes("prompts"));
  assert.ok(fs.existsSync(path.join(root, "prompts", "contract.md")));
  for (const relative of [
    "lib/execution-data.mjs",
    "lib/codex-usage.mjs",
    "schema/execution.schema.json",
    "examples/execution-record.json"
  ]) {
    assert.equal(fs.existsSync(path.join(root, relative)), false, relative);
  }
});

test("published instructions and release notes omit the retired reporting workflow", () => {
  const sources = [
    "README.md", "PROMPT.md", "schema/CHANGELOG.md", "schema/versions.json",
    "src/pages/about.astro", "src/pages/how.astro", "prompts/contract.md",
    ...["init", "update", "remove"].map(command => `prompts/${command}.md`)
  ];
  const oldWorkflow = /simplest-sdd(?:@latest)? analytics\b|codex-usage|humanEvaluations|execution\.json|executions\.jsonl|execution (?:rating|analytics)|analytics record/i;
  for (const source of sources) {
    assert.doesNotMatch(fs.readFileSync(path.join(root, source), "utf8"), oldWorkflow, source);
  }
});

function rendered(command) {
  return fs.readFileSync(path.join(root, "prompts", `${command}.md`), "utf8")
    .replace("{{contract}}", () => renderedContract())
    .replaceAll("{{schemaVersion}}", versions.currentSchemaVersion)
    .replaceAll("{{packageVersion}}", packageJson.version);
}

function renderedContract() {
  return assembleContract(
    fs.readFileSync(path.join(root, "prompts", "contract.md"), "utf8"),
    file => fs.readFileSync(path.join(root, "prompts", "spec-library", file), "utf8")
  ).trimEnd().replaceAll("{{schemaVersion}}", versions.currentSchemaVersion)
    .replaceAll("{{packageVersion}}", packageJson.version);
}

function writeFiles(directory, files) {
  for (const [relative, contents] of files) {
    const target = path.join(directory, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, contents);
  }
}

function project(t, installedVersion) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "simplest-sdd-test-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  if (installedVersion) {
    const skillDir = path.join(cwd, ".agents", "skills", "spec-library");
    fs.mkdirSync(skillDir, { recursive: true });
    const marker = installedVersion === "unversioned" ? "" : `<!-- simplest-sdd-schema-version: ${installedVersion} -->\n`;
    fs.writeFileSync(path.join(skillDir, "SKILL.md"),
      `---\nname: spec-library\ndescription: Test skill.\n---\n\n${marker}`);
  }
  return cwd;
}

function snapshot(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).map((entry) => {
    const target = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) return [entry.name, "symlink", fs.readlinkSync(target)];
    if (entry.isDirectory()) return [entry.name, "directory", snapshot(target)];
    return [entry.name, "file", fs.readFileSync(target)];
  });
}

function migrationVersions(output) {
  return [...output.matchAll(/^### (\d+\.\d+\.\d+) - /gm)].map((match) => match[1]);
}

function run(args) {
  return execFileSync(process.execPath, [cli, ...args], { cwd: root, encoding: "utf8" });
}

function invoke(args) {
  return spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: "utf8" });
}

const skillHome = ".agents/skills/spec-library";

// Materialize the templates that an agent actually receives from the local CLI.
function installGraph(t, command = "init") {
  const cwd = project(t, command === "update" ? "0.21.0" : undefined);
  const prompt = run([command, "--cwd", cwd]);
  write(cwd, "AGENTS.md", "");
  install(cwd, prompt);
  return cwd;
}

function addReadingListGraph(cwd) {
  includeDecisions(cwd);
  return path.join(cwd, skillHome);
}

test("changes link to integrity and record guidance, and lint setup reports by rule", t => {
  const library = path.join(installGraph(t), skillHome, "workflows");
  const workflow = name => fs.readFileSync(path.join(library, name + ".md"), "utf8");
  assert.match(workflow("change"), /\]\(validation\.md#protect-the-expectation\)/);
  assert.match(workflow("change"), /\]\(record\.md\)/);
  assert.match(workflow("record"), /lint-rule maintenance/);
  assert.match(workflow("record"), /`## Business`, `## Design`, or both/);
  assert.match(workflow("design-lint"), /by rule ID, including zero counts/);
  for (const name of ["record", "design-lint"]) {
    assert.doesNotMatch(workflow(name), /visual|Triggers|Passes|mockup|handoff/i, name);
  }
});

test("check follows the CLI's shipped routes on fresh install and on update", t => {
  const workflows = skillFiles.filter(file => file.startsWith("workflows/")).length;
  for (const command of ["init", "update"]) {
    const cwd = installGraph(t, command);
    const empty = snapshot(cwd);
    assert.ok(run(["check", "--cwd", cwd]).includes(`0 records, ${workflows} workflows`));
    assert.deepEqual(snapshot(cwd), empty);
    addReadingListGraph(cwd);
    assert.ok(run(["check", "--cwd", cwd]).includes(`2 records, ${workflows} workflows`));
    const before = snapshot(cwd);
    const inventory = run(["update", "--cwd", cwd]);
    assert.match(inventory, /decision records in `records\/`: 2/);
    assert.match(inventory, /retired topic maps in `topics\/`: 0/);
    assert.match(inventory, /HTML files in the library: 0/);
    assert.match(inventory, /retired workflows: none/);
    assert.match(inventory, /files outside the layout: none/);
    assert.deepEqual(snapshot(cwd), before);
  }
});

test("a 0.26 library can fill the missing validation route before advancing its marker", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  const workflow = path.join(library, "workflows/validation.md");
  const skill = path.join(library, "SKILL.md");
  const old = fs.readFileSync(skill, "utf8").replace(versions.currentSchemaVersion, "0.26.0")
    .replace(/^.*\]\(workflows\/validation\.md\).*\n/m, "") + "\nManual check: export two items and inspect the header.\n";
  fs.writeFileSync(skill, old);
  fs.unlinkSync(workflow);
  const before = snapshot(cwd);
  const update = run(["update", "--cwd", cwd]);
  assert.deepEqual(snapshot(cwd), before);
  assert.match(update, /missing workflows: `workflows\/validation\.md`/);
  assert.match(invoke(["check", "--cwd", cwd]).stderr, /Missing required skill file: workflows\/validation\.md/);

  const body = update.match(/^### `workflows\/validation\.md`\n\n```markdown\n([\s\S]*?)\n```$/m)[1];
  fs.writeFileSync(workflow, body + "\n");
  assert.match(invoke(["check", "--cwd", cwd]).stderr, /Unreachable workflow: .*validation\.md/);
  const route = update.match(/^.*\]\(workflows\/validation\.md\).*$/m)[0];
  fs.writeFileSync(skill, old.replace("## Project practice", () => route + "\n\n## Project practice"));
  assert.match(run(["check", "--cwd", cwd]), /2 records, 4 workflows/);
  assert.match(run(["update", "--cwd", cwd]), /missing workflows: none/);
});

test("the record template in the recording workflow passes the check", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  const recording = fs.readFileSync(path.join(library, "workflows/record.md"), "utf8");
  const template = recording.match(/^~~~markdown\n([\s\S]*?)\n~~~$/m)[1];
  const line = recording.match(/`(- \[EXP-014\]\(records\/EXP-014\.md\)[^`]*)`/)[1];
  writeFiles(library, [["records/EXP-014.md", template + "\n"]]);
  fs.writeFileSync(path.join(library, "DECISIONS.md"),
    fs.readFileSync(path.join(library, "DECISIONS.md"), "utf8").replace("## Design", `${line}\n\n## Design`));
  assert.match(run(["check", "--cwd", cwd]), /Decision graph OK: 3 records/);
});

test("a populated index needs both domain headings, even when only one has decisions", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  const index = path.join(library, "DECISIONS.md");
  const records = "[LST-001](records/LST-001.md) and [DES-001](records/DES-001.md)";
  for (const [present, missing] of [["Business", "Design"], ["Design", "Business"]]) {
    const contents = `# Index\n\n## ${present}\n\n### Lists\n\n${records}\n\n\`\`\`markdown\n## ${missing}\n\`\`\`\n<!--\n## ${missing}\n-->\n`;
    fs.writeFileSync(index, contents);
    const result = invoke(["check", "--cwd", cwd]);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(`missing the ## ${missing} section`));
    fs.appendFileSync(index, `\n## ${missing}\n`);
    assert.match(run(["check", "--cwd", cwd]), /Decision graph OK/);
  }
});

test("a link outside the Business and Design sections cannot establish a route", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  writeFiles(library, [
    ["DECISIONS.md", "# Index\n\n[DES-001](records/DES-001.md)\n\n## Business\n\n## Design\n\n## Notes\n\n[LST-001](records/LST-001.md)\n"]
  ]);
  const result = invoke(["check", "--cwd", cwd]);
  assert.equal(result.status, 1);
  for (const id of ["LST-001", "DES-001"]) {
    assert.ok(result.stderr.includes(`Unindexed record: ${skillHome}/records/${id}.md`));
  }
});

test("check rejects HTML, retired statuses, topic maps, retired workflows and other files in the library", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  writeFiles(library, [
    ["topics/lists.md", "# Lists\n\n- [DES-001](../records/DES-001.md)\n"],
    ["index.html", "<!doctype html><title>Map</title>\n"],
    ["source-history.md", "# Source history\n"],
    ["design-evidence/precedents.md", "# Precedents\n"],
    ["records/nested/EXP-001.md", "# EXP-001\n\n**active** Nested.\n"],
    ["workflows/enforce.md", "# Enforce a decision\n"],
    ["records/OLD-001.md", "# OLD-001\n\n**superseded** Replaced by DES-001.\n"]
  ]);
  const index = path.join(library, "DECISIONS.md");
  fs.writeFileSync(index, fs.readFileSync(index, "utf8")
    .replace("## Business\n", '## Business\n\n<a id="lst-001"></a>\n\n- [OLD-001](records/OLD-001.md) old rule\n'));
  fs.appendFileSync(path.join(library, "records/DES-001.md"),
    "\n<details><summary>History</summary>Approved 2026-07-15.</details>\n\nCode like `<a id=\"x\">` and `records/<ID>.md` is fine.\n");
  const before = snapshot(cwd);
  const result = invoke(["check", "--cwd", cwd]);
  assert.equal(result.status, 1);
  for (const diagnostic of [
    'DECISIONS.md: remove HTML <a id="lst-001">',
    "records/DES-001.md: remove HTML <details>",
    "records/OLD-001.md: status must be approved or active, not superseded",
    "Retired workflow: workflows/enforce.md",
    "Outside the library layout: topics/",
    "Outside the library layout: index.html",
    "Outside the library layout: source-history.md",
    "Outside the library layout: design-evidence/",
    "Outside the library layout: records/nested/"
  ]) assert.ok(result.stderr.includes(diagnostic), diagnostic);
  assert.doesNotMatch(result.stderr, /remove HTML <a id="x">|<ID>/);

  const inventory = run(["update", "--cwd", cwd]);
  assert.match(inventory, /retired topic maps in `topics\/`: 1/);
  assert.match(inventory, /HTML files in the library: 1/);
  assert.match(inventory, /retired workflows: `workflows\/enforce\.md`/);
  assert.match(inventory, /files outside the layout: `design-evidence\/`, `index\.html`, `records\/nested\/`, `source-history\.md`, `topics\/`/);
  assert.deepEqual(snapshot(cwd), before);
});

test("check reports broken links, duplicate IDs, invalid records, orphans and call cycles", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  writeFiles(library, [
    ["workflows/unused.md", "# Orphan procedure\n"],
    ["records/bad-copy.md", "# DES-001\n\n**approved** · Pending extension.\n"],
    ["records/no-status.md", "# PEN-003\n\nPending.\n"]
  ]);
  fs.appendFileSync(path.join(library, "records/DES-001.md"), "\n- See: [gone](no-file.md) and [earlier scope](LST-001.md#no-such-scope).\n");
  fs.appendFileSync(path.join(library, "workflows/record.md"), "\nRun [change](change.md).\n");
  const before = snapshot(cwd);
  const result = invoke(["check", "--cwd", cwd]);
  assert.equal(result.status, 1);
  for (const diagnostic of ["broken link no-file.md", "broken link LST-001.md#no-such-scope",
    "Duplicate ID DES-001", "no-status.md needs an ID heading", "Unindexed record",
    "Workflow call cycle", "Unreachable workflow"]) assert.ok(result.stderr.includes(diagnostic), diagnostic);
  assert.deepEqual(snapshot(cwd), before);
});

test("incomplete migrations cannot pass the graph check at a current marker", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  fs.appendFileSync(path.join(library, "DECISIONS.md"), "\n### EXP-014\n\n**approved** · Preserve column order.\n");
  assert.match(invoke(["check", "--cwd", cwd]).stderr, /flat decision bodies/);
  fs.unlinkSync(path.join(library, "DECISIONS.md"));
  assert.match(invoke(["check", "--cwd", cwd]).stderr, /Missing decision index/);
  fs.unlinkSync(path.join(library, "workflows/record.md"));
  assert.match(invoke(["check", "--cwd", cwd]).stderr, /Missing required skill file: workflows\/record.md/);
  fs.writeFileSync(path.join(cwd, "AGENTS.md"), "# Project\n");
  assert.match(invoke(["check", "--cwd", cwd]).stderr, /AGENTS.md must route/);
});

test("checks links to project evidence, allowing contextual links back to a procedure section", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  writeFiles(cwd, [["docs/reader feedback.md", "# Usability\n\n## Click targets\n"]]);
  fs.appendFileSync(path.join(library, "records/DES-001.md"), [
    "- See: the [usability note](<../../../../docs/reader feedback.md#click-targets>).",
    "- Check: example syntax `[unwritten](no-such-file.md)` is not a link.",
    ""
  ].join("\n"));
  fs.appendFileSync(path.join(library, "workflows/change.md"), "\nConsult [local tests](../SKILL.md#project-practice) for the check command.\n");
  assert.match(run(["check", "--cwd", cwd]), /Decision graph OK/);
  fs.writeFileSync(path.join(cwd, "docs/reader feedback.md"), "# Usability\n");
  const result = invoke(["check", "--cwd", cwd]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /reader feedback\.md#click-targets/);
});

test("migration inventories both physical copies and protects a newer marker in either one", t => {
  const cwd = project(t, versions.currentSchemaVersion);
  const claude = path.join(cwd, ".claude/skills/spec-library");
  const entrypoint = version => `---\nname: spec-library\ndescription: Rules\n---\n<!-- simplest-sdd-schema-version: ${version} -->\n`;
  writeFiles(claude, [
    ["SKILL.md", entrypoint("0.21.0")],
    ["DECISIONS.md", "# Sales\n\n### EXP-014\n\n**approved** · Keep column order.\n"]
  ]);
  const old = run(["update", "--cwd", cwd]);
  assert.ok(old.includes(`.agents/skills/spec-library/SKILL.md\`: found (${versions.currentSchemaVersion})`));
  assert.match(old, /\.claude\/skills\/spec-library\/SKILL\.md`: found \(0\.21\.0\)\n- decision file `DECISIONS\.md`: file/);
  assert.deepEqual(migrationVersions(old), [versions.currentSchemaVersion]);
  fs.writeFileSync(path.join(claude, "SKILL.md"), entrypoint("99.0.0"));
  const before = snapshot(cwd);
  const newer = run(["update", "--cwd", cwd]);
  assert.deepEqual(migrationVersions(newer), []);
  assert.match(newer, /Do not downgrade it/);
  assert.deepEqual(snapshot(cwd), before);
});

test("every upgrade inventories live records and audits coverage before skipping conversion", t => {
  for (const version of ["0.27.0", "0.28.0", versions.currentSchemaVersion]) {
    const cwd = project(t, version);
    const library = path.join(cwd, skillHome);
    writeFiles(library, [
      ["records/ZED-002.md", "# ZED-002\n\n**active** Unindexed.\n"],
      ["records/ABC-001.md", "# ABC-001\n\n**approved** Pending.\n"],
      ["archive/records/OLD-001.md", "Archived.\n"]
    ]);
    writeFiles(path.join(cwd, ".claude/skills/spec-library"), [
      ["SKILL.md", fs.readFileSync(path.join(library, "SKILL.md"))],
      ["records/ALT-001.md", "Physical copy.\n"]
    ]);
    fs.symlinkSync(library, path.join(library, "records/loop"));
    const before = snapshot(cwd);
    const output = run(["update", "--cwd", cwd]);
    assert.deepEqual(snapshot(cwd), before);
    assert.deepEqual(migrationVersions(output), version === versions.currentSchemaVersion ? [] : [versions.currentSchemaVersion]);
    const state = output.slice(0, output.indexOf("## Simplest SDD Schema Versions"));
    assert.match(state, /records\/`: 2\n  - `records\/ABC-001.md`\n  - `records\/ZED-002.md`/);
    assert.match(state, /records\/`: 1\n  - `records\/ALT-001.md`/);
    assert.doesNotMatch(state, /OLD-001/);
    const audit = output.slice(output.indexOf("## Audit Every Rule"), output.indexOf("validate and stop"));
    assert.match(audit, /unindexed records/);
    assert.match(audit, /add or extend focused checks/);
    assert.match(audit, /Only after proving full coverage/);
    assert.match(audit, /retain the uncovered rule/);
    assert.match(output.slice(output.lastIndexOf("## Validate")), /one row per original rule/);
  }
});

test("a retained record needs a real Gap line, even before the old marker advances", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  const skill = path.join(library, "SKILL.md");
  fs.writeFileSync(skill, fs.readFileSync(skill, "utf8").replace(versions.currentSchemaVersion, "0.27.0"));
  const file = path.join(library, "records/DES-001.md");
  const original = fs.readFileSync(file, "utf8");
  for (const replacement of ["", "- Gap:  ", "<!-- - Gap: hidden -->", "~~~md\n- Gap: example only\n~~~"]) {
    fs.writeFileSync(file, original.replace(/^- Gap:.*$/m, replacement));
    const result = invoke(["check", "--cwd", cwd]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /DES-001\.md: add "- Gap: ".*proving full enforcement/);
  }
  fs.writeFileSync(file, original);
  assert.match(run(["check", "--cwd", cwd]), /2 records/);
});

test("removing the last enforced rules requires cleaning up the index and skill link", t => {
  const cwd = installGraph(t);
  const library = addReadingListGraph(cwd);
  fs.rmSync(path.join(library, "records"), { recursive: true });
  assert.match(invoke(["check", "--cwd", cwd]).stderr, /must index separate records/);
  fs.unlinkSync(path.join(library, "DECISIONS.md"));
  assert.match(invoke(["check", "--cwd", cwd]).stderr, /broken link DECISIONS\.md/);
  const skill = path.join(library, "SKILL.md");
  fs.writeFileSync(skill, fs.readFileSync(skill, "utf8").replace("[decision index](DECISIONS.md)", "`DECISIONS.md`"));
  assert.match(run(["check", "--cwd", cwd]), /0 records/);
});

test("implementation and recording share proof and suggestion guidance on init and update", t => {
  for (const command of ["init", "update"]) {
    const workflows = path.join(installGraph(t, command), skillHome, "workflows");
    const read = name => fs.readFileSync(path.join(workflows, name + ".md"), "utf8");
    for (const name of ["change", "record"]) {
      assert.match(read(name), /\]\(validation\.md#enforce-a-decision\)/);
    }
    const guidance = read("validation").split("## Enforce a decision")[1].split("## Choose evidence")[0];
    assert.match(guidance, /existing CI job/);
    assert.match(guidance, /suggest the smallest improvement/i);
    assert.match(read("record"), /Create no record/);
    assert.match(read("record"), /remove the empty index/);
  }
});

test("repeat update audits actual files and broken decisions independently of the marker", t => {
  const cwd = project(t);
  readingList(cwd);
  const library = addReadingListGraph(cwd);
  const workflow = "workflows/validation.md";
  write(library, workflow, "# Outdated local instructions\n");
  write(library, "records/LST-001.md", "# LST-001\n\n**approved** Hide unknown duration.\n");
  write(cwd, ".github/workflows/integration.yml", "private content");
  write(cwd, "package.json", JSON.stringify({ scripts: { test: "touch SHOULD_NOT_RUN" } }));
  const before = snapshot(cwd);
  const audit = run(["update", "--cwd", cwd]).split("## Simplest SDD Schema Versions")[0];
  assert.match(audit, /Different or unreadable templates .*: `workflows\/validation.md`\n/);
  assert.match(audit, /broken link validation.md#protect-the-expectation/);
  assert.match(audit, /LST-001.md: add "- Gap:/);
  assert.match(audit, /unverified\): `package.json`, `.github\/workflows\/integration.yml`/);
  assert.doesNotMatch(audit, /SHOULD_NOT_RUN|private content|placeholder/);
  assert.deepEqual(snapshot(cwd), before);
});

test("0.28 upgrade supplies a complete replacement while allowing verification before marker advance", t => {
  const cwd = project(t);
  readingList(cwd);
  const library = addReadingListGraph(cwd);
  const current = read(library, "SKILL.md");
  const practice = current.slice(current.indexOf("## Project practice"));
  const withVersion = (body, version) => body.replace(versions.currentSchemaVersion, version);
  const prior = withVersion(current, "0.28.0");
  write(library, "SKILL.md", prior);
  write(library, "workflows/validation.md", "# Stale validation\n");
  const before = snapshot(cwd);
  const update = run(["update", "--cwd", cwd]);
  assert.deepEqual(snapshot(cwd), before);
  assert.deepEqual(migrationVersions(update), [versions.currentSchemaVersion]);
  assert.match(update, /Different or unreadable templates .*: `SKILL.md`, `workflows\/validation.md`/);

  // Apply the supplied files like an installer, retaining local policy and records.
  install(cwd, update);
  const template = read(library, "SKILL.md").split("## Project practice")[0];
  const merged = template.replace("`DECISIONS.md`", "[decision index](DECISIONS.md)") + practice;
  write(library, "SKILL.md", withVersion(merged, "0.28.0"));
  assert.match(run(["check", "--cwd", cwd]), /2 records, 4 workflows/);
  write(library, "SKILL.md", merged);
  assert.equal(read(library, "SKILL.md"), current);
  const after = snapshot(cwd);
  const repeat = run(["update", "--cwd", cwd]);
  assert.match(repeat, /Different or unreadable templates .*: none/);
  assert.match(repeat, /Canonical graph before migration: 0 issue/);
  assert.deepEqual(migrationVersions(repeat), []);
  assert.deepEqual(snapshot(cwd), after);
});

test("even an empty library gets an audit, with local frontmatter extensions and line endings ignored", t => {
  const cwd = project(t);
  readingList(cwd);
  const file = skillHome + "/SKILL.md";
  write(cwd, file, read(cwd, file).replace("name: spec-library", "name: spec-library\nuser-invocable: false").replaceAll("\n", "\r\n"));
  const update = run(["update", "--cwd", cwd]);
  assert.match(update, /Different or unreadable templates .*: none/);
  assert.match(update, /Canonical graph before migration: 0 issue/);
  assert.match(update, /unverified\): `package.json`/);
  assert.doesNotMatch(update.split("## Simplest SDD Schema Versions")[0], /still a placeholder/);
});

test("a reachable older workflow still needs the 0.29 review and integrity routes", t => {
  const cwd = installGraph(t);
  const library = path.join(cwd, skillHome);
  for (const [file, section] of [
    ["SKILL.md", "review-recent-regressions"],
    ["SKILL.md", "review-simplification-opportunities"],
    ["workflows/change.md", "protect-the-expectation"]
  ]) {
    const original = read(library, file);
    write(library, file, original.replace("#" + section, "#enforce-a-decision"));
    const result = invoke(["check", "--cwd", cwd]);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes("missing route to validation.md#" + section));
    write(library, file, original);
  }
  assert.match(run(["check", "--cwd", cwd]), /Decision graph OK/);
});
