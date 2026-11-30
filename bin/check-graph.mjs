import fs from "node:fs";
import path from "node:path";
import { skillFiles } from "../prompts/render.mjs";

const isFile = file => fs.statSync(file, { throwIfNoEntry: false })?.isFile();
const recordHeading = /^(#{1,6})[ \t]+(\S[^\n]*)\n(?:[ \t]*\n)*\*\*(?:proposed|approved|active|superseded|retired)\*\*[ \t]+\S/gm;

function decodeLink(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    // Markdown also permits literal percent signs in filenames.
    return part;
  }
}

// Graph routes use inline relative Markdown links. Examples in code are not routes.
function readMarkdown(file) {
  const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  let fence = "";
  const prose = source.split("\n").filter(line => {
    const delimiter = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (delimiter?.[1].startsWith(fence) && !delimiter[2].trim()) fence = "";
      return false;
    }
    if (!delimiter) return true;
    fence = delimiter[1];
    return false;
  }).join("\n").replace(/(`+)[^\n]*?\1|<!--[\s\S]*?(?:-->|$)/g, (match, ticks) => ticks ? match : "");

  return { prose, links: markdownLinks(prose, file), anchors: anchors(prose) };
}

function markdownLinks(prose, file) {
  const links = [];
  const inlineLink = /\[[^\]\n]*\]\(\s*(?:<([^>\n]+)>|((?:[^()\s]|\([^()\s]*\))+))(?:\s+["'][^\n]*?["'])?\s*\)/g;
  for (const match of prose.replace(/(`+)([^\n]*?)\1/g, "").matchAll(inlineLink)) {
    const href = match[1] ?? match[2];
    if (/^(?:[a-z][\w+.-]*:|\/)/i.test(href)) continue;
    const [destination, fragment = ""] = href.split("#", 2);
    const [pathname] = destination.split("?", 1);
    const target = pathname ? path.resolve(path.dirname(file), decodeLink(pathname)) : file;
    links.push({ target, fragment: decodeLink(fragment), href });
  }
  return links;
}

// Only routes under a domain heading can be discovered by a domain-specific lookup.
function indexRoutes(prose, file, errors) {
  const domains = new Set();
  const routes = new Set();
  for (const section of prose.split(/^(?= {0,3}#{1,2}(?:[ \t]|$))/m)) {
    const heading = /^ {0,3}##[ \t]+(Business|Design)(?:[ \t]+#+)?[ \t]*$/m.exec(section);
    if (!heading) continue;
    domains.add(heading[1]);
    for (const { target } of markdownLinks(section, file)) routes.add(target);
  }
  for (const domain of ["Business", "Design"]) {
    if (!domains.has(domain)) errors.push(`DECISIONS.md is missing the ## ${domain} section`);
  }
  return routes;
}

function anchors(prose) {
  const ids = new Set();
  for (const [, name] of prose.matchAll(/^ {0,3}#{1,6}[ \t]+([^\n]+)/gm)) {
    const title = name.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/<[^>]+>/g, "").replace(/\s+#+\s*$/, "");
    const slug = title.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, "").replace(/ /g, "-");
    let id = slug;
    for (let suffix = 1; ids.has(id); suffix++) id = `${slug}-${suffix}`;
    ids.add(id);
  }
  for (const [, id] of prose.matchAll(/<[a-z][\w:-]*\b[^>]*?\s(?:id|name)\s*=\s*["']([^"']+)["']/gi)) ids.add(id);
  return ids;
}

function markdownFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...markdownFiles(file));
    else if (/\.md$/i.test(entry.name) && (entry.isFile() || entry.isSymbolicLink())) files.push(file);
  }
  return files;
}

export function checkGraph(project) {
  const library = path.join(project, ".agents/skills/spec-library");
  const skill = path.join(library, "SKILL.md");
  const index = path.join(library, "DECISIONS.md");
  const guide = path.join(project, "AGENTS.md");
  const workflows = markdownFiles(path.join(library, "workflows"));
  const topics = markdownFiles(path.join(library, "topics"));
  const records = markdownFiles(path.join(library, "records"));
  const files = new Set([skill, ...workflows, ...topics, ...records]);
  if (fs.lstatSync(index, { throwIfNoEntry: false })) files.add(index);

  const errors = [];
  const local = file => path.relative(project, file);
  const documents = new Map();
  for (const file of files) {
    if (isFile(file)) documents.set(file, readMarkdown(file));
    else if (file !== skill) errors.push(`Expected a Markdown file at ${local(file)}`);
  }
  for (const name of skillFiles) {
    if (!documents.has(path.join(library, name))) errors.push(`Missing required skill file: ${name}`);
  }
  const entryCalls = (documents.get(skill)?.links ?? []).filter(link => !link.fragment).map(link => link.target);
  for (const name of ["workflows/business.md", "workflows/design.md"]) {
    if (!entryCalls.includes(path.join(library, name))) errors.push(`SKILL.md must route directly to ${name}`);
  }
  const entryLinks = isFile(guide) ? readMarkdown(guide).links.filter(link => link.target === skill) : [];
  if (!entryLinks.length) {
    errors.push(`AGENTS.md must route to ${local(skill)}`);
  }
  // Check fragments in linked project evidence without traversing that project's own links.
  const destinations = new Map(documents);
  function checkLinks(file, links) {
    for (const { target, fragment, href } of links) {
      if (!fs.existsSync(target)) {
        errors.push(`${local(file)}: broken link ${href}`);
      } else if (fragment && /\.md$/i.test(target) && isFile(target)) {
        if (!destinations.has(target)) destinations.set(target, readMarkdown(target));
        if (!destinations.get(target).anchors.has(fragment)) errors.push(`${local(file)}: broken link ${href}`);
      }
    }
  }
  checkLinks(guide, entryLinks);
  for (const [file, document] of documents) checkLinks(file, document.links);

  // Whole-procedure links are calls. A section link just consults guidance.
  const procedures = new Set([skill, ...workflows]);
  const visited = new Set();
  const active = new Set();
  function visit(file) {
    if (active.has(file)) {
      errors.push(`Workflow call cycle at ${local(file)}`);
      return;
    }
    if (visited.has(file)) return;
    visited.add(file);
    active.add(file);
    for (const { target, fragment } of documents.get(file)?.links ?? []) {
      if (procedures.has(target) && !fragment) visit(target);
    }
    active.delete(file);
  }
  visit(skill);
  for (const file of workflows) {
    if (!visited.has(file)) errors.push(`Unreachable workflow: ${local(file)}`);
  }

  const targets = file => (documents.get(file)?.links ?? []).map(link => link.target);
  const routes = documents.has(index) ? indexRoutes(documents.get(index).prose, index, errors) : new Set();
  if (documents.has(index)) {
    if (!targets(skill).includes(index)) errors.push("SKILL.md must link to the decision index");
    if (!records.length || [...documents.get(index).prose.matchAll(recordHeading)].length) {
      errors.push("DECISIONS.md must index separate records. Migrate any flat decision bodies.");
    }
  } else if (records.length || topics.length) {
    errors.push("Missing decision index: DECISIONS.md");
  }
  const indexed = new Set(routes);
  for (const file of topics) {
    if (!routes.has(file)) errors.push(`Unreachable topic: ${local(file)}`);
    else for (const target of targets(file)) indexed.add(target);
  }
  const owners = new Map();
  for (const file of records) {
    if (!indexed.has(file)) errors.push(`Unindexed record: ${local(file)}`);
    const matches = [...(documents.get(file)?.prose.trimStart() ?? "").matchAll(recordHeading)];
    const [record] = matches;
    if (matches.length !== 1 || record.index !== 0 || record[1] !== "#") {
      errors.push(`${local(file)} needs an ID heading, status and rule`);
      continue;
    }
    const id = record[2].trim().toLowerCase();
    if (owners.has(id)) errors.push(`Duplicate ID ${record[2]}: ${local(owners.get(id))} and ${local(file)}`);
    owners.set(id, file);
  }
  return { errors, records: records.length, topics: topics.length, workflows: workflows.length };
}
