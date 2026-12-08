# Configure Outtrue

Use when the project opts into Outtrue during init, update or later. Work in the UI package with its package manager. Outtrue checks React components and Tailwind v4 classes. Without either, keep the project's own checks and report that Outtrue does not apply. See the [setup guide](https://jakub.kr/outtrue.md) and [rule options](https://github.com/jakubkrehel/outtrue/blob/main/OPTIONS.md).

1. Reuse installed `oxlint` and `outtrue` versions. Add missing ones as dev dependencies and respect the lockfile.
2. Extend `./node_modules/outtrue/configs/recommended.json` once in the effective Oxlint config, creating `.oxlintrc.json` if there is none. Keep existing presets, overrides, ignores and rules, and any intentionally customized Outtrue setup. Set `settings["design-system"].primitives` to the real component directory, plus `alias` when it differs from `@/` to `src/`.
3. Run Oxlint on the source without fixes, for example `pnpm exec oxlint --format json app`. Report findings by rule ID, including zero counts. Distinguish a failed run from findings. Leave existing violations for a separate fix.
4. Save the choice, command and scope in Project practice. If setup is partial, record the opt-in and the missing prerequisite so update can resume.
