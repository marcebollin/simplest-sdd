// Simulated CI entry point. Pass the paths changed by a pull request.
const changed = process.argv.slice(2);
if (changed.some(file => ["cards.mjs", "verify.mjs", "ci.mjs"].includes(file))) {
  await import("./verify.mjs");
}
