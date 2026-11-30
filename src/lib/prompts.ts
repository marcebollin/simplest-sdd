import contractRaw from "../../prompts/contract.md?raw";
import initRaw from "../../prompts/init.md?raw";
import removeRaw from "../../prompts/remove.md?raw";
import updateRaw from "../../prompts/update.md?raw";
import { assembleContract, renderPrompt } from "../../prompts/render.mjs";
import schema from "../../schema/versions.json";
import packageInfo from "../../package.json";

const skillSources = import.meta.glob<string>("../../prompts/spec-library/**/*.md", {
  query: "?raw", import: "default", eager: true
});
const contract = assembleContract(contractRaw, (file: string) => skillSources[`../../prompts/spec-library/${file}`]);

// The static site has no target repository from which to gather an inventory.
const values = {
  schemaVersion: schema.currentSchemaVersion,
  packageVersion: packageInfo.version,
  detectedState: "Inspect the installed files in the target repository.",
  versionHistory: "Earlier and unversioned installations can migrate directly under the instructions below."
};

export const prompts = {
  init: renderPrompt(initRaw, contract, values),
  update: renderPrompt(updateRaw, contract, {
    ...values,
    detectedState: "Run `npx simplest-sdd@latest update` in the target repository for its file inventory and cleanup instructions."
  }),
  remove: renderPrompt(removeRaw, "", values)
};

export function promptResponse(prompt: string) {
  return new Response(prompt, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8"
    }
  });
}
