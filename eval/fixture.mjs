import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const cli = path.join(root, "bin/simplest-sdd.mjs");
export const home = ".agents/skills/spec-library";
export const read = (cwd, file) => fs.readFileSync(path.join(cwd, file), "utf8");
export function write(cwd, file, text) {
  const target = path.join(cwd, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
}

export function runCli(cwd, command, executable = cli) {
  return execFileSync(process.execPath, [executable, command], { cwd, encoding: "utf8" });
}

// Use only what an agent receives. Leave the sample project's policy intact.
export function install(cwd, prompt) {
  const route = prompt.match(/^```markdown\n(## Product decisions and reuse[\s\S]*?)\n```$/m)[1];
  const guide = read(cwd, "AGENTS.md").split("## Product decisions and reuse")[0];
  write(cwd, "AGENTS.md", guide + route + "\n");
  for (const [, file, body] of prompt.matchAll(/^### `(SKILL\.md|workflows\/[\w-]+\.md)`\n\n```markdown\n([\s\S]*?)\n```$/gm)) {
    write(cwd, path.join(home, file), body + "\n");
  }
  write(cwd, "CLAUDE.md", "@AGENTS.md\n");
  const link = path.join(cwd, ".claude/skills/spec-library");
  fs.mkdirSync(path.dirname(link), { recursive: true });
  if (!fs.existsSync(link)) fs.symlinkSync("../../" + home, link, "dir");
}

export function readingList(cwd, executable = cli) {
  fs.cpSync(path.join(root, "examples/reading-list"), cwd, { recursive: true });
  write(cwd, "AGENTS.md", "# Reader\n\nKeep partner links working. Do not install new tools.\n\n");
  write(cwd, "README.md", "Run npm test locally. Our required integration job runs node ci.mjs with the changed file names.\n");
  if (!executable) return;
  install(cwd, runCli(cwd, "init", executable));
  const file = home + "/SKILL.md";
  const skill = read(cwd, file).split("## Project practice")[0];
  const lint = skill.includes("(workflows/design-lint.md)") ? "" : " [Design lint](workflows/design-lint.md)";
  write(cwd, file, skill + "## Project practice\n\nWrong destination loses the reader’s place. Run npm test for all three lists. CI uses node ci.mjs with changed paths. Skip Outtrue." + lint + "\n");
}

export function includeDecisions(cwd) {
  fs.cpSync(path.join(root, "examples/records"), path.join(cwd, home, "records"), { recursive: true });
  fs.copyFileSync(path.join(root, "examples/DECISIONS.md"), path.join(cwd, home, "DECISIONS.md"));
  const file = home + "/SKILL.md";
  write(cwd, file, read(cwd, file).replace("`DECISIONS.md`", "[decision index](DECISIONS.md)"));
}
