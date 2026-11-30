export const skillFiles = ["SKILL.md", "workflows/business.md", "workflows/design.md", "workflows/design-lint.md", "workflows/enforce.md", "workflows/change.md", "workflows/record.md"];

// Both the CLI and the static prompts deliver the complete, offline-readable templates.
export function assembleContract(contract, readSkillFile) {
  const sections = skillFiles.map(file =>
    `### \`${file}\`\n\n\`\`\`markdown\n${readSkillFile(file).trimEnd()}\n\`\`\``
  );
  return contract.replace("{{skillFiles}}", () => sections.join("\n\n"));
}

export function renderPrompt(template, contract, values) {
  return template
    .replace("{{contract}}", () => contract.trimEnd())
    .replace(/\{\{(\w+)\}\}/g, (_match, key) => values[key] ?? "");
}
