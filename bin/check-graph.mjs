import fs from "node:fs";
import path from "node:path";
import { skillFiles } from "../prompts/render.mjs";

const isFile = file => fs.statSync(file, { throwIfNoEntry: false })?.isFile();
const statuses = new Set(["approved", "active"]);
const retiredWorkflows = ["workflows/business.md", "workflows/design.md", "workflows/enforce.md"];
// A record starts with its ID heading, then a bold status and the rule.
const recordStart = /^#[ \t]+(\S[^\n]*)\n(?:[ \t]*\n)*\*\*([a-z]+)\*\*[ \t]+\S/;
const recordBody = /^#{1,6}[ \t]+\S[^\n]*\n(?:[ \t]*\n)*\*\*[a-z]+\*\*[ \t]+\S/gm;
// Flat 0.20-0.21 files kept each decision body under its heading in the index.
const flatBody = /^#{1,6}[ \t]+\S[^\n]*\n(?:[ \t]*\n)*\*\*(?:proposed|approved|active|superseded|retired)\*\*[ \t]+\S/gm;
const htmlTag = new RegExp(`<\\/?(?:${[
  "a", "abbr", "article", "aside", "b", "blockquote", "br", "button", "center", "cite", "code", "dd", "del",
  "details", "div", "dl", "dt", "em", "figcaption", "figure", "font", "footer", "form", "h[1-6]", "header",
  "hr", "i", "iframe", "img", "input", "ins", "kbd", "label", "li", "main", "mark", "nav", "ol", "p",
  "picture", "pre", "q", "s", "script", "section", "select", "small", "source", "span", "strong", "style",
  "sub", "summary", "sup", "svg", "table", "tbody", "td", "textarea", "th", "thead", "tr", "u", "ul", "video"
].join("|")})(?=[\\s/>])[^<>]*>`, "i");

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

// Records are read by agents, so the library holds Markdown only.
function findHtml(prose) {
  const text = prose.replace(/(`+)[^\n]*?\1/g, "").replace(/\]\(\s*<[^>\n]*>/g, "](");
  return htmlTag.exec(text)?.[0];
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
    if (/\.md$/i.test(entry.name) && (entry.isFile() || entry.isSymbolicLink())) files.push(file);
  }
  return files;
}

// The library is SKILL.md, DECISIONS.md, workflows/*.md and records/*.md. Dotfiles are ignored.
export function outsideLayout(library) {
  const extra = [];
  const allowed = (relative, isDirectory) => isDirectory
    ? ["workflows", "records"].includes(relative)
    : ["SKILL.md", "DECISIONS.md"].includes(relative) || /^(?:workflows|records)\/[^/]+\.md$/i.test(relative);
  function walk(directory) {
    if (!fs.lstatSync(directory, { throwIfNoEntry: false })?.isDirectory()) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const file = path.join(directory, entry.name);
      const relative = path.relative(library, file).split(path.sep).join("/");
      if (entry.isDirectory() && allowed(relative, true)) walk(file);
      else if (!allowed(relative, entry.isDirectory())) extra.push(relative + (entry.isDirectory() ? "/" : ""));
    }
  }
  walk(library);
  return extra.sort();
}

export function checkGraph(project) {
  const library = path.join(project, ".agents/skills/spec-library");
  const skill = path.join(library, "SKILL.md");
  const index = path.join(library, "DECISIONS.md");
  const guide = path.join(project, "AGENTS.md");
  const workflows = markdownFiles(path.join(library, "workflows"));
  const records = markdownFiles(path.join(library, "records"));
  const files = new Set([skill, ...workflows, ...records]);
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
  for (const name of retiredWorkflows) {
    if (fs.lstatSync(path.join(library, name), { throwIfNoEntry: false })) errors.push(`Retired workflow: ${name}`);
  }
  for (const relative of outsideLayout(library)) {
    errors.push(`Outside the library layout: ${relative}`);
  }
  for (const [file, document] of documents) {
    const tag = findHtml(document.prose);
    if (tag) errors.push(`${local(file)}: remove HTML ${tag}`);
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

  // An older graph may be internally consistent while omitting the new
  // reviews. Check their routes before an update can advance its marker.
  const validation = path.join(library, "workflows/validation.md");
  for (const [from, section] of [
    [skill, "review-recent-regressions"],
    [skill, "review-simplification-opportunities"],
    [path.join(library, "workflows/change.md"), "protect-the-expectation"]
  ]) {
    const links = documents.get(from)?.links;
    if (links && !links.some(link => link.target === validation && link.fragment === section)) {
      errors.push(`${local(from)}: missing route to validation.md#${section}`);
    }
  }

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

  const routes = documents.has(index) ? indexRoutes(documents.get(index).prose, index, errors) : new Set();
  if (documents.has(index)) {
    if (!(documents.get(skill)?.links ?? []).some(link => link.target === index)) {
      errors.push("SKILL.md must link to the decision index");
    }
    if (!records.length || [...documents.get(index).prose.matchAll(flatBody)].length) {
      errors.push("DECISIONS.md must index separate records. Migrate any flat decision bodies.");
    }
  } else if (records.length) {
    errors.push("Missing decision index: DECISIONS.md");
  }
  const owners = new Map();
  for (const file of records) {
    if (!routes.has(file)) errors.push(`Unindexed record: ${local(file)}`);
    const prose = documents.get(file)?.prose.trimStart() ?? "";
    const record = recordStart.exec(prose);
    if (!record || [...prose.matchAll(recordBody)].length !== 1) {
      errors.push(`${local(file)} needs an ID heading, status and rule`);
      continue;
    }
    if (!statuses.has(record[2])) {
      errors.push(`${local(file)}: status must be approved or active, not ${record[2]}`);
    }
    if (!/^- Gap:[ \t]+\S/m.test(prose)) {
      errors.push(`${local(file)}: add "- Gap: " explaining what validation misses, or remove the record after proving full enforcement`);
    }
    const id = record[1].trim().toLowerCase();
    if (owners.has(id)) errors.push(`Duplicate ID ${record[1].trim()}: ${local(owners.get(id))} and ${local(file)}`);
    owners.set(id, file);
  }
  return { errors, records: records.length, workflows: workflows.length };
}
