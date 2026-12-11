# Canvas AI Assistant (`Robo_Panda`) — AI Engineering Guide & Invariants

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

## Project Identity & Execution Model
- **Canonical Path:** `/Users/jose/Documents/Git/canvas-ai-assistant`
- **Host Launcher:** `~/Documents/robo_preflight` (launches `npm run dev` on `:3000` and `npx prisma studio` on `:5555`)
- **Inference Mode:** **100% Cloud AI** (`@ai-sdk/google` 7-model Gemini quota/failover chain). This project NEVER uses local LLMs (Ollama / LM Studio) and NEVER modifies macOS wired GPU VRAM.

## Hard Architectural Invariants (Never Regress)
1. **Role-First Canvas Search Gate (`src/app/api/chat/route.ts`):** The assistant MUST confirm whether the user is a `student`, `teacher`, or `admin` before calling `search_canvas`, and must never leak Admin/Teacher steps to Students.
2. **Hard Domain Guardrail (`src/lib/server/tavily.ts`):** `tavilySearch()` MUST remain restricted to `includeDomains: ['community.instructure.com']` and lazy-initialized so builds and offline verification succeed without live API keys.
3. **Vercel AI SDK v7 Contracts (`src/lib/server/ai-tools.ts`, `src/app/api/chat/route.ts`):**
   - Tools MUST use `inputSchema: z.object(...)` (never legacy `parameters:`), `stopWhen: isStepCount(5)` (never `maxSteps`), and `await convertToModelMessages(messages)` before `streamText()`.
   - `generate_doc_link` localizes URLs across `['en', 'es', 'pt', 'fr', 'de', 'it', 'zh', 'no']` via `localizeCanvasDocUrl()` and returns a PNG QR Data URL.
4. **Prisma ORM v7 + PostgreSQL Driver Adapter (`prisma.config.ts`, `prisma/schema.prisma`, `src/lib/server/db.ts`):**
   - `prisma/schema.prisma` omits `url = env(...)` (Prisma v7 requirement); CLI connection config lives in root `prisma.config.ts` (loading `.env.local` then `.env`), and runtime queries use `@prisma/adapter-pg` (`PrismaPg`).
   - Scripts importing `src/lib/server/db.ts` (`server-only`) run via `npx tsx --conditions=react-server ...`.
5. **Pendo-Spec Governance (`src/lib/pendo-governance.ts`, `src/app/api/pendo/route.ts`):** Incoming `track` event property keys must be audited against `PENDO_PROP_REGEX` (`/^[a-zA-Z_][a-zA-Z0-9_]{0,31}$/`), flagging reserved `"error"` keys and `__` prefixes/suffixes as `isDirtyData: true`.
6. **Multi-Service Structured Logging & Release Hygiene (`src/lib/server/logger.ts`, `ROBO_dir_structure.txt`, `VERSION.txt`):**
   - Node.js logs belong in `logs/nodejs/`, Prisma Studio & SQL query logs in `logs/prisma/`, Cloud AI chat transcripts in `logs/chat/`, and Pendo governance logs in `logs/pendo/` — all passed through `redactSecrets()`.
   - Keep `VERSION.txt`, `public/VERSION.txt`, `package.json`, `CHANGELOG.md`, and `ROBO_dir_structure.txt` synchronized on every release, and verify with `npm run check`.
