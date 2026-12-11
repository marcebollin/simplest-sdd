# Record a decision

Records are read by agents. Keep one record per lasting rule, terse and current. Keep the installed schema marker intact.

1. Amend the existing record when its rule changes. Allocate a new stable ID only for a distinct rule. If the intended policy is unclear, ask about the difference that matters.
2. Write `records/<ID>.md` in this format and nothing more:

~~~markdown
# EXP-014

**active** Partner CSV exports keep their column order.

- Why: partner spreadsheets read columns by position.
- Scope: `exportPartnerCsv` and the partner download. Not the admin export.
- Check: `pnpm test src/export.test.ts`
- See: [LST-001](LST-001.md) when changing labels.
~~~

   The status is `approved` until the behavior ships, then `active`. Each bullet is optional. A Design record names the canonical token or component and its consumers in Scope. Leave out dates, approvals, transcripts, verification logs, history, HTML and images. Git keeps the history. When a rule ends, delete its record, its index line and links to it.
3. List the record in `DECISIONS.md` on one line under `## Business`, `## Design`, or both. Use terms an agent will search for, including the affected surface or code symbol where useful. For example, `- [EXP-014](records/EXP-014.md) exportPartnerCsv column order`. The first record creates the index with both headings. Link it from the lookup step in `SKILL.md`. Nothing else goes in the index.
4. If Project practice authorizes lint-rule maintenance for the domain, add or update the rule's check in this session. Otherwise write the intended check in `Check` and mark it unverified.
5. From the project root, run `npx simplest-sdd@{{packageVersion}} check`. Fix reported problems and rerun. Cite the record ID in the reply.
