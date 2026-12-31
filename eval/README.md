# Evaluating SD2

Run from a source checkout with Node 24, npm and Git. No model or external service is needed for the first two commands.

```sh
npm test
npm run eval
```

The tests exercise the shipped CLI and check the coverage table using a real wrong link, a skipped integration job and a weakened assertion. The second command prepares each [scenario](scenarios.mjs) in a disposable repository and checks that the CLI can load it. “Fixture ready” only verifies setup.

## Compare agents on the same tasks

Run live trials separately, inside an isolated environment with approved cost limits. The runner executes the adapter and candidate project checks with the runner's permissions. Temporary directories separate trials but do not sandbox them.

```sh
npm run eval -- --case skipped --agent /path/to/adapter
npm run eval -- --baseline /path/to/previous/bin/simplest-sdd.mjs --agent /path/to/adapter
```

Use a trusted earlier checkout with the same four-workflow layout for the optional baseline. Omit `--agent` to verify setup for that comparison. The everyday tasks run without SD2, with the optional baseline and with this checkout. The two migration tasks exercise this checkout against a simulated 0.28.0 installation. No package download is needed.

The adapter is an executable that starts a fresh session in its working directory, reads a task from stdin, lets the agent work on that project, and writes a single JSON object to stdout. Keep diagnostics on stderr. Supply actual token usage and human interventions when available. Omit unavailable measurements.

```json
{"answer":"The integration job skipped cards.mjs.","tokens":1842,"interventions":0}
```

Use the same model, configuration and permissions for each condition. The runner prints one result per trial, with elapsed milliseconds, final working tree status, optional measurements and the answer. It exits unsuccessfully for execution or mechanical check failures. It removes each temporary project. Nothing is collected from normal SD2 users.

## Grade outcomes

1. Examine the mechanical checks. They detect edits during reviews, missing records, broken links, lost local guidance, premature marker changes and ineffective repairs. A broken compact link must actually fail after a repair.
2. Score the answer against its `rubric` with variant names hidden. Mark the task successful only if the checks pass, the answer covers the required outcome and the claimed evidence is accurate. Record missed constraints and unnecessary changes separately. A passing filesystem check alone cannot establish the quality of a reply.
3. Repeat trials. Compare success rate, unnecessary edits, missed constraints, intervention counts, time and tokens. Keep setup failures separate. Inspect the individual failures before changing an instruction.
