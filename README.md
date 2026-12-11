# Canvas AI Assistant (`Robo_Panda`)

A Cloud-AI **Instructure Canvas LMS** documentation assistant and **Pendo-Spec** in-app guidance & telemetry analytics platform built with **Next.js 16 (App Router)**, **Vercel AI SDK v7 (Google Gemini 7-model failover)**, **Tavily (`community.instructure.com`)**, and **Prisma ORM v7 + PostgreSQL (Neon)**.

## Key Capabilities
- **7-Model Cloud Gemini Failover (`/api/chat`, `/api/releases`):** Sub-400ms stream probing across `gemini-3.1-flash-lite`, `gemini-3.5-flash-lite`, `gemini-2.5-flash-lite`, `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3-flash`, and `gemini-4-hydrogen`.
- **Role-Aware Canvas Grounding & Localized QR Cards:** Confirms `Student` / `Teacher` / `Admin` persona before querying official `community.instructure.com` guides, localizes article links across 8 languages, and renders downloadable QR cards.
- **Pendo-Spec In-App Guidance & Governance (`/analytics`, `/api/pendo`):** Live Instructure Release Notes role banner (`<PendoReleaseBar />`), V1 modal vs. V2 prompt-chip experiment analytics, automated dirty-data schema auditing, and CSV exports.
- **Separated Multi-Service Logs (`logs/`):**
  - `logs/nodejs/` — `next_server_latest.log` + `api_events_latest.jsonl`
  - `logs/prisma/` — `prisma_studio_latest.log` + `prisma_queries_latest.jsonl` + `db_snapshot_latest.{json,md}` + CLI migration/seed logs
  - `logs/chat/` — `chat_latest.json` + timestamped Gemini failover & tool-call transcripts (keys redacted)
  - `logs/pendo/` — `pendo_events_latest.jsonl` + `pendo_snapshot_latest.{json,md}` + daily governance streams

## Quick Start

1. **Configure environment variables:**
   ```bash
   cd ~/Documents/Git/canvas-ai-assistant
   cp .env.example .env.local
   # Add GOOGLE_GENERATIVE_AI_API_KEY, TAVILY_API_KEY, and DATABASE_URL in .env.local
   ```

2. **Install dependencies, verify environment, and run offline self-tests:**
   ```bash
   npm install
   npm run clean:legacy
   npm run doctor
   npm run check
   ```

3. **Launch both Next.js (`:3000`) and Prisma Studio (`:5555`) with automated service logging:**
   ```bash
   ~/Documents/robo_preflight
   ```
   - Chat UI: [http://localhost:3000](http://localhost:3000)
   - Pendo Analytics & Dirty-Data Audit: [http://localhost:3000/analytics](http://localhost:3000/analytics)
   - Prisma Studio Database GUI: [http://localhost:5555](http://localhost:5555)

## Scripts (`package.json` & `~/Documents/robo_preflight`)
- `~/Documents/robo_preflight` *(or `start --bg` / `stop` / `status` / `logs [node|prisma|queries|chat|pendo]`)* — Dual-service supervisor for `npm run dev` + `npx prisma studio`
- `npm run doctor` — Read-only environment, Prisma v7 config, masked `.env`, port, and log-folder check (`0` API cost)
- `npm run verify` — Offline 6-section E2E suite (version/structure sync, QR roundtrip, 8-language URL localization, Pendo governance, secret redaction)
- `npm run replay` — Offline sub-second replay of `logs/chat/chat_latest.json` (or `-- --self-test`)
- `npm run check` — Full verification gate (`tsc --noEmit` + `npm run verify` + `npm run replay -- --self-test`)
- `npm run db:push` / `npm run db:seed` — Push `prisma/schema.prisma` and seed 90 Canvas visitors + V1/V2 experiment cohorts
- `npm run db:snapshot` *(or `~/Documents/robo_preflight db-snapshot`)* — Print all 5 Prisma Studio tables and archive JSON/Markdown snapshots into `logs/prisma/` and `logs/pendo/`
