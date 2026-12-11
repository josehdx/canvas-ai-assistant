<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md — Canvas AI Assistant (`Robo_Panda`)

## Incremental Edit & Minimal-Context Contract
- **Incremental Edits Only**: Apply surgical edits to existing TypeScript, React, Prisma, and script files. Never output or rewrite full files, and never repeat untouched functions or imports.
- **`SEARCH / REPLACE` Output Format**: When proposing code edits in chat or CLI responses, use exact `SEARCH / REPLACE` blocks with 2-3 unchanged anchor lines above and below:
  ```text
  File: src/path/to/file.ts
  <<<<<<< SEARCH
  [exact existing lines with 2-3 unchanged anchor lines]
  =======
  [exact replacement lines — complete, zero placeholders]
  >>>>>>> REPLACE
  ```
- **Zero Placeholders**: Never emit `// ... existing code ...`, `/* unchanged */`, or truncated blocks inside `SEARCH` or `REPLACE`.
- **Minimal Input Context (Keep Prompts Small)**:
  - Compiler or runtime error at line `N`: `nl -ba src/path/to/file.ts | sed -n '45,85p'` + error output
  - Bug in a specific function: `grep -n -C 12 "functionName" src/path/to/file.ts`
  - Reviewing recent edits: `git diff` (or `git diff -U5`)
  - Multi-turn session on 1-2 files: share the target file once on Turn 1, then exchange `SEARCH / REPLACE` blocks only
- **Verification Command**: End every code change by running (or instructing to run) `npm run check`.

## Project Reference & Verification Gates
- Preserve the `<!-- BEGIN:nextjs-agent-rules --> ... <!-- END:nextjs-agent-rules -->` block above so `next dev` does not recreate uncommitted diffs.
- Follow `CLAUDE.md` for all hard invariants: Role-First Canvas Search Gate, `community.instructure.com` Tavily domain lock, Vercel AI SDK v7 (`inputSchema`, `stopWhen: isStepCount(5)`, `convertToModelMessages`), Prisma ORM v7 (`prisma.config.ts` + `PrismaPg`), Pendo governance (`auditEventProperties`), and redacted 4-domain logging (`logs/{nodejs,prisma,chat,pendo}/`).
- Keep `ROBO_dir_structure.txt` synced whenever files are added or removed, never commit `.env.local` or runtime log payloads, and validate changes with `npm run check`.
