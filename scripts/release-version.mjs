import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const packageInfo = JSON.parse(readFileSync("package.json", "utf8"));
const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const previousTag = git("tag", "--merged", "HEAD", "--sort=-version:refname", "--list", "v*")
  .split("\n").find(tag => stableVersion.test(tag.slice(1)));

if (!previousTag || !stableVersion.test(packageInfo.version)) {
  throw new Error("Releasing requires a stable Git tag and package.json version.");
}

if (git("rev-list", "-n", "1", previousTag) === git("rev-parse", "HEAD")) {
  // Rerun the same commit with the version reserved by the first attempt.
  console.log(previousTag);
} else if (git("diff", "--name-only", previousTag, "HEAD", "--", "package.json", ...packageInfo.files)) {
  const previous = previousTag.slice(1).split(".").map(Number);
  const requested = packageInfo.version.split(".").map(Number);
  const difference = requested.map((part, index) => part - previous[index]).find(part => part !== 0) ?? 0;
  const version = difference > 0 ? packageInfo.version : `${previous[0]}.${previous[1]}.${previous[2] + 1}`;
  console.log(`v${version}`);
  console.log(previousTag);
} else if (process.env.GITHUB_EVENT_NAME === "workflow_dispatch") {
  // A manual retry can use repaired release tooling with unchanged package files.
  console.log(previousTag);
}
