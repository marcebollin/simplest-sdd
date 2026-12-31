#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assembleContract, renderPrompt, skillFiles } from "../prompts/render.mjs";
import { checkGraph, outsideLayout } from "./check-graph.mjs";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packageJson = readJson(path.join(packageRoot, "package.json"));
const versions = readJson(path.join(packageRoot, "schema", "versions.json"));
const skillSource = file => readText(path.join(packageRoot, "prompts", "spec-library", file));

const commands = new Set(["init", "update", "remove", "check"]);
const retiredReportPaths = [
  "specs/**/execution.json", "data/executions.jsonl", "templates/execution-template.json",
  "schema/execution.schema.json", "examples/execution-record.json", "lib/execution-data.mjs", "lib/codex-usage.mjs"
];
const retiredReportNames = new Set(retiredReportPaths.map(file => path.posix.basename(file)));

main();

function main() {
  const parsed = parseArgs(process.argv.slice(2));

  if (parsed.help) {
    print(helpText());
    return;
  }

  if (parsed.version) {
    print(packageJson.version);
    return;
  }

  if (!parsed.command) {
    print(helpText());
    return;
  }

  if (!commands.has(parsed.command)) {
    fail(`Unknown command: ${parsed.command}\n\n${helpText()}`);
  }

  const cwd = path.resolve(parsed.cwd || process.cwd());
  if (parsed.command === "check") {
    try {
      const { errors, records, workflows } = checkGraph(cwd);
      if (errors.length) fail(errors.join("\n"));
      const counts = [[records, "record"], [workflows, "workflow"]]
        .map(([count, label]) => `${count} ${label}${count === 1 ? "" : "s"}`);
      print(`Decision graph OK: ${counts.join(", ")}.`);
    } catch (error) {
      fail(`Could not check the decision graph: ${error.message}`);
    }
    return;
  }

  const template = readText(path.join(packageRoot, "prompts", `${parsed.command}.md`));
  const contract = parsed.command === "remove" ? "" : assembleContract(
    readText(path.join(packageRoot, "prompts", "contract.md")),
    skillSource
  );
  const values = {
    packageVersion: packageJson.version,
    schemaVersion: versions.currentSchemaVersion
  };
  if (parsed.command !== "init") {
    const state = detectState(cwd, parsed.command);
    values.detectedState = formatDetectedState(state);
    if (parsed.command === "update") {
      values.detectedState += auditInstallation(state, values, contract);
      values.versionHistory = formatVersionHistory(versions, state.skillVersion);
    }
  }

  print(renderPrompt(template, contract, values).trimEnd());
}

function parseArgs(args) {
  const parsed = {
    command: null,
    cwd: null,
    help: false,
    version: false
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "--help" || arg === "-h") {
      parsed.help = true;
      continue;
    }

    if (arg === "--version" || arg === "-v") {
      parsed.version = true;
      continue;
    }

    if (arg === "--cwd") {
      const next = args[index + 1];
      if (!next) {
        fail("Missing value for --cwd");
      }
      parsed.cwd = next;
      index += 1;
      continue;
    }

    if (arg.startsWith("--cwd=")) {
      parsed.cwd = arg.slice("--cwd=".length);
      continue;
    }

    if (arg.startsWith("-")) {
      fail(`Unknown option: ${arg}`);
    }

    if (parsed.command) {
      fail(`Unexpected argument: ${arg}`);
    }

    parsed.command = arg;
  }

  return parsed;
}

function detectState(cwd, command) {
  const canonical = ".agents/skills/spec-library";
  const claudeSkill = ".claude/skills/spec-library";
  const physicalClaude = safeLstat(path.join(cwd, claudeSkill))?.isDirectory();
  const sources = [];
  if (!physicalClaude || safeLstat(path.join(cwd, canonical))) sources.push(canonical);
  if (physicalClaude) sources.push(claudeSkill);
  const libraries = sources.map(source => inspectLibrary(cwd, source));
  const markers = libraries.map(library => library.skillVersion);
  const newer = markers.find(marker => marker && marker !== "unversioned" &&
    compareVersions(marker, versions.currentSchemaVersion) > 0);
  // A newer physical copy blocks migration. Otherwise include the baseline needed by the oldest.
  const oldest = markers.every(marker => marker && marker !== "unversioned") ? markers.sort(compareVersions)[0] : null;
  return {
    cwd,
    agents: describePath(path.join(cwd, "AGENTS.md")),
    claude: describeClaude(path.join(cwd, "CLAUDE.md")),
    claudeSkill: describePath(path.join(cwd, claudeSkill)),
    libraries,
    skillVersion: newer ?? oldest,
    hasRetiredReports: command === "update" && (
      libraries.some(library => library.hasReportingInstructions) ||
      [...sources, ".agents/archive/simplest-sdd"].some(relative => containsRetiredReport(path.join(cwd, relative)))
    )
  };
}

function inspectLibrary(cwd, source) {
  const library = path.join(cwd, source);
  const skillText = safeRead(path.join(library, "SKILL.md"));
  const skillVersion = skillText
    ? skillText.match(/simplest-sdd-schema-version:\s*([0-9]+\.[0-9]+\.[0-9]+)/)?.[1] || "unversioned"
    : null;
  return {
    source,
    skillVersion,
    skill: skillText ? `found (${skillVersion})` : describePath(path.join(library, "SKILL.md")),
    hasReportingInstructions: /codex-usage|simplest-sdd(?:@[\w.-]+)? analytics|humanEvaluations|executions?\.jsonl?\b/i.test(skillText ?? ""),
    decisions: describePath(path.join(library, "DECISIONS.md")),
    records: [...filesUnder(path.join(library, "records"), "records/")].filter(file => /\.md$/i.test(file)).sort(),
    topics: countDocuments(path.join(library, "topics"), /\.md$/i),
    html: countDocuments(library, /\.html?$/i),
    missingWorkflows: skillFiles.filter(file => file.startsWith("workflows/") && !safeLstat(path.join(library, file))),
    retiredWorkflows: existing(library, ["workflows/business.md", "workflows/design.md", "workflows/enforce.md"]),
    outsideLayout: outsideLayout(library),
    legacy: {
      map: describePath(path.join(library, "index.html")),
      decisionDocuments: countDocuments(path.join(library, "decisions"), /^(?!index\.(?:html|md)$).*\.(?:html|md)$/i),
      ...countFeatureDocuments(path.join(library, "specs")),
      indexes: existing(library, ["specs/index.html", "specs/INDEX.md", "decisions/index.html", "decisions/INDEX.md"]),
      references: existing(library, [
        "references/decisions.md", "references/testing.md",
        "references/discovery.md", "references/authoring.md", "references/execution.md"
      ]),
      templates: describePath(path.join(library, "templates"))
    }
  };
}

// Compare the shipped instructions, excluding the project-owned section, the
// optional index link and frontmatter extensions. A difference is a review
// candidate, never permission to overwrite local instructions.
function comparable(file, text) {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (file !== "SKILL.md") return normalized;
  return normalized.split(/^## Project practice\s*$/m, 1)[0]
    .replace(/^---\n([\s\S]*?)\n---\n/, (_, fields) =>
      fields.split("\n").filter(line => /^(name|description):/.test(line)).join("\n") + "\n")
    .replace(/\[[^\]\n]+\]\((?:\.\/)?DECISIONS\.md\)/g, "`DECISIONS.md`")
    .trimEnd();
}

function auditInstallation({ cwd, libraries }, values, contract) {
  const lines = ["", "", "## Update audit", "",
    "Compare differences before merging. Project practice and local policies belong to the project.", ""];
  const guide = path.join(cwd, "AGENTS.md");
  if (safeLstat(guide)?.isFile()) {
    const route = contract.match(/```markdown\n(## Product decisions and reuse[\s\S]*?)\n```/)?.[1];
    if (!route || !safeRead(guide)?.replace(/\r\n/g, "\n").includes(route)) {
      lines.push("- Review the missing or customized `AGENTS.md` route.");
    }
  }
  for (const { source, skill, missingWorkflows } of libraries) {
    if (skill === "missing" && missingWorkflows.length === skillFiles.length - 1) continue;
    const changed = [];
    for (const file of skillFiles) {
      const target = path.join(cwd, source, file);
      const stat = safeLstat(target);
      if (!stat) continue;
      const installed = stat.isFile() ? safeRead(target) : null;
      const expected = renderPrompt(skillSource(file), "", values);
      if (installed === null || comparable(file, installed) !== comparable(file, expected)) changed.push(file);
      if (file === "SKILL.md" && installed !== null) {
        const practice = text => text.replace(/\r\n/g, "\n").split(/^## Project practice\s*$/m)[1]?.trim();
        if (!practice(installed) || practice(installed) === practice(expected)) {
          lines.push(`- \`${source}/SKILL.md\`: Project practice missing or still a placeholder`);
        }
      }
    }
    lines.push(`- Different or unreadable templates in \`${source}\`: ${listOrNone(changed)}`);
  }

  if (safeLstat(path.join(cwd, ".agents/skills/spec-library"))?.isDirectory()) {
    try {
      const { errors } = checkGraph(cwd);
      lines.push(`- Canonical graph before migration: ${errors.length} issue(s)`,
        ...errors.slice(0, 20).map(error => "  - " + error));
      if (errors.length > 20) lines.push("  - Run check for the full list.");
    } catch (error) {
      lines.push(`- Canonical graph unavailable: ${error.message}`);
    }
  }

  // Surface starting points without executing the target's code or treating
  // the presence of a manifest as evidence that a check actually runs.
  const candidates = existing(cwd, [
    "package.json", "Makefile", "pyproject.toml", "Cargo.toml", "go.mod", "pom.xml", "build.gradle",
    "scripts/check.sh", ".gitlab-ci.yml", ".circleci/config.yml", "Jenkinsfile", "azure-pipelines.yml"
  ]);
  const jobs = [...filesUnder(path.join(cwd, ".github/workflows"), ".github/workflows/")]
    .filter(file => /\.ya?ml$/i.test(file)).sort();
  lines.push(`- Possible validation sources (unverified): ${listOrNone([...candidates, ...jobs])}`,
    "", "The CLI ran no project commands. Audit the implementation and actual check selection even if nothing above differs.");
  return lines.join("\n");
}

function describeClaude(filePath) {
  const stat = safeLstat(filePath);

  if (!stat) {
    return "missing";
  }

  if (stat.isSymbolicLink()) {
    return `symlink -> ${safeReadlink(filePath)}`;
  }

  if (stat.isFile()) {
    const text = safeRead(filePath) || "";
    return text.includes("@AGENTS.md") ? "regular file importing @AGENTS.md" : "regular file without @AGENTS.md import";
  }

  return "exists but is not a regular file";
}

function describePath(filePath) {
  const stat = safeLstat(filePath);

  if (!stat) {
    return "missing";
  }

  if (stat.isSymbolicLink()) {
    return `symlink -> ${safeReadlink(filePath)}`;
  }

  if (stat.isDirectory()) {
    return "directory";
  }

  if (stat.isFile()) {
    return "file";
  }

  return "exists";
}

function formatDetectedState(state) {
  const lines = [
    "## Detected Local State",
    "",
    "The CLI inspected this installation without changing files.",
    "",
    `- Working directory: \`${state.cwd}\``,
    `- \`AGENTS.md\`: ${state.agents}`,
    `- \`CLAUDE.md\`: ${state.claude}`,
    `- \`.claude/skills/spec-library\`: ${state.claudeSkill}`
  ];
  for (const library of state.libraries) {
    const { legacy } = library;
    lines.push(
      "",
      `- \`${library.source}/SKILL.md\`: ${library.skill}`,
      `- decision file \`DECISIONS.md\`: ${library.decisions}`,
      `- decision records in \`records/\`: ${library.records.length}`,
      ...library.records.map(file => `  - \`${file}\``),
      `- retired topic maps in \`topics/\`: ${library.topics}`,
      `- HTML files in the library: ${library.html}`,
      `- missing workflows: ${listOrNone(library.missingWorkflows)}`,
      `- retired workflows: ${listOrNone(library.retiredWorkflows)}`,
      `- files outside the layout: ${listOrNone(library.outsideLayout.slice(0, 20))}${
        library.outsideLayout.length > 20 ? ` and ${library.outsideLayout.length - 20} more` : ""}`,
      `- legacy decision map (\`index.html\`): ${legacy.map}`,
      `- legacy documents in \`decisions/\`: ${legacy.decisionDocuments}`,
      `- legacy feature documents in \`specs/\`: ${legacy.business} business, ${legacy.technical} technical, ${legacy.plan} plan`,
      `- legacy indexes: ${listOrNone(legacy.indexes)}`,
      `- legacy references: ${listOrNone(legacy.references)}`,
      `- legacy templates: ${legacy.templates}`
    );
  }
  if (state.hasRetiredReports) {
    lines.push(
      "",
      `Old Simplest SDD reporting files used these library-relative paths: ${listOrNone(retiredReportPaths)}. Use the original paths to recognize framework recovery copies as well.`,
      "Remove framework rating requests, model or token usage collection and references to the retired `analytics` and `codex-usage` commands. Check generated guides, exports, index columns and links. Keep any project-owned product reporting and verification instructions."
    );
  }
  return lines.join("\n");
}

function containsRetiredReport(directory) {
  for (const file of filesUnder(directory)) {
    const name = path.posix.basename(file);
    // Recovery copies may have a numeric suffix before or after the extension.
    if (retiredReportNames.has(name.replace(/\.\d+(?=\.jsonl?$|$)/, ""))) return true;
  }
  return false;
}

function existing(root, relativePaths) {
  return relativePaths.filter((relative) => safeLstat(path.join(root, relative)));
}

function listOrNone(items) {
  return items.length ? items.map((item) => `\`${item}\``).join(", ") : "none";
}

function countDocuments(directory, pattern) {
  let count = 0;
  for (const file of filesUnder(directory)) {
    const name = path.posix.basename(file);
    if (pattern.test(name)) count += 1;
  }
  return count;
}

function countFeatureDocuments(directory) {
  const counts = { business: 0, technical: 0, plan: 0 };
  for (const file of filesUnder(directory)) {
    const name = path.posix.basename(file);
    const featureDocument = /^(business|technical|plan)\.(?:html|md)$/.exec(name);
    if (featureDocument) counts[featureDocument[1]] += 1;
  }
  return counts;
}

function formatVersionHistory(data, installedVersion) {
  const relevantVersions = data.versions.filter(({ version }) =>
    compareVersions(version, data.migrationBaseline) >= 0 &&
    (!installedVersion || installedVersion === "unversioned" || compareVersions(version, installedVersion) > 0)
  );
  const lines = [
    "## Simplest SDD Schema Versions",
    "",
    `Latest schema version: \`${data.currentSchemaVersion}\``
  ];

  if (relevantVersions.length === 0) {
    lines.push(
      "",
      installedVersion === data.currentSchemaVersion
        ? "The installed schema is current; no migration history is needed."
        : `The installed schema \`${installedVersion}\` is newer than or equal to the packaged migration history. Do not downgrade it.`
    );
  }

  for (const version of relevantVersions) {
    lines.push("", `### ${version.version} - ${version.date}`, "", version.summary, "", "Changes:");
    for (const change of version.changes) {
      lines.push(`- ${change}`);
    }

    if (version.migrations?.length) {
      lines.push("", "Migration guidance:");
      for (const migration of version.migrations) {
        lines.push(`- From \`${migration.from}\`:`);
        for (const step of migration.steps) {
          lines.push(`  - ${step}`);
        }
      }
    }
  }

  return lines.join("\n");
}

function compareVersions(left, right) {
  const leftParts = parseVersion(left);
  const rightParts = parseVersion(right);

  if (!leftParts || !rightParts) {
    return left.localeCompare(right, undefined, { numeric: true });
  }

  for (let index = 0; index < 3; index += 1) {
    if (leftParts[index] !== rightParts[index]) {
      return leftParts[index] - rightParts[index];
    }
  }

  return 0;
}

function parseVersion(version) {
  const match = version.match(/^(\d+)\.(\d+)\.(\d+)$/);
  return match ? match.slice(1).map(Number) : null;
}

function* filesUnder(root, prefix = "") {
  if (!safeLstat(root)?.isDirectory()) return;
  let entries;
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch (error) {
    if (["ENOENT", "ENOTDIR", "EACCES", "EPERM"].includes(error.code)) return;
    throw error;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) yield* filesUnder(path.join(root, entry.name), `${prefix}${entry.name}/`);
    else if (entry.isFile()) yield prefix + entry.name;
  }
}

function helpText() {
  return `simplest-sdd ${packageJson.version}

Usage:
  npx simplest-sdd@latest init [--cwd <path>]
  npx simplest-sdd@latest update [--cwd <path>]
  npx simplest-sdd@latest remove [--cwd <path>]
  npx simplest-sdd@latest check [--cwd <path>]

Commands:
  init     Print agent instructions for installing the simplest-sdd decision library.
  update   Audit installed files and print instructions to verify implementation and migrate rules.
  remove   Print agent instructions for conservatively removing simplest-sdd configuration.
  check    Validate decision links, IDs, enforcement gaps and graph reachability.

Options:
  --cwd <path>   Inspect a project directory before printing instructions. Defaults to the current directory.
  --version      Print the CLI package version.
  --help         Show this help.

Init, update, and remove print instructions for an AI coding agent. This CLI does not edit project files directly.`;
}

function readJson(filePath) {
  return JSON.parse(readText(filePath));
}

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function safeRead(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return null;
  }
}

function safeLstat(filePath) {
  try {
    return fs.lstatSync(filePath);
  } catch {
    return null;
  }
}

function safeReadlink(filePath) {
  try {
    return fs.readlinkSync(filePath);
  } catch {
    return "unreadable";
  }
}

function print(message) {
  process.stdout.write(`${message}\n`);
}

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}
