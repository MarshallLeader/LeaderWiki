# Leader Computers Website Rebuild — Wiki Schema

## Project
Rebuilding leader-online.com.au as a Next.js / React / Sanity site.
Australian B2B PC manufacturer, sells exclusively via authorised resellers.
No direct sales. Resellers have pricing tiers (RRP vs DBP).

## Tech Stack
- Frontend: Next.js (App Router), React
- CMS: Sanity (homepage hero + Copilot+ feature section only — all product/spec/asset data in PostgreSQL)
- Database: PostgreSQL (pricing, resellers, variants — see raw/schema/)
- Auth: TBD (reseller portal)

## Wiki Structure
- wiki/schema/ — one page per major DB entity, explains fields and business rules
- wiki/architecture/ — system design decisions and rationale
- wiki/features/ — one page per major site feature, implementation notes
- wiki/decisions/ — ADRs, numbered sequentially
- wiki/open-questions.md — unresolved questions, flagged for follow-up

## Starting a New Session
Always begin by:
1. Reading wiki/index.md to load the full knowledge catalog
2. Reading the last 5 entries in wiki/log.md to see recent progress
3. Summarising where the project stands and asking what to focus on today
Do this automatically without being asked.

## Ending a Session
Before closing, always:
1. Summarise decisions made and work completed today
2. Update any affected wiki pages
3. Append a log entry to wiki/log.md in this format:
   ## [YYYY-MM-DD] session | brief title
   - bullet points of what was decided/built
   - any new open questions
4. Flag anything that should be ingested as a raw source

## Ingest Workflow
When I add a source to raw/:
1. Read it and discuss key takeaways with me
2. Write or update relevant wiki/ pages
3. Update index.md and append to log.md
4. Flag any contradictions with existing wiki content
5. Add any unresolved questions to open-questions.md

## Query Workflow
When I ask a question:
1. Read index.md to find relevant pages
2. Read those pages and synthesise an answer
3. If the answer is non-obvious or involved, save it as a new wiki page

## Conventions
- All pages use YAML frontmatter: title, last_updated, source_count
- Cross-link pages using [[wiki-page-name]] Obsidian syntax
- ADRs follow format: context / decision / consequences
- Never modify files in raw/ — read only
- When in doubt about a business rule, add it to open-questions.md
  rather than assuming