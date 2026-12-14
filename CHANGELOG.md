# Canvas AI Assistant (Robo_Panda) — Changelog

## [1.0.5] — 2026-12-14
### Changed
- Automated pre-commit version bump covering `AI_SNAPSHOT.md`.

## [1.0.4] — 2026-12-11
### Changed
- Automated pre-commit version bump covering `README.md`, `scripts/db-snapshot.ts`, `scripts/robo_preflight`, `scripts/verify-robo-e2e.ts`.

## [1.0.3] — 2026-12-11
### Changed
- Automated pre-commit version bump covering `scripts/doctor.mjs`, `scripts/ensure-deps.mjs`, `scripts/verify-robo-e2e.ts`.

## [1.0.2] — 2026-12-11
### Changed
- Automated pre-commit version bump covering `.githooks/pre-commit`, `.gitignore`, `scripts/bump_version.py`, `scripts/doctor.mjs`, `scripts/verify-robo-e2e.ts`.

## [1.0.1] — 2026-12-10
### Added
- **Multi-Service Structured Logging (`logs/nodejs/`, `logs/prisma/`, `logs/chat/`, `logs/pendo/` & `src/lib/server/logger.ts`):** Added secret-redacted per-service logs covering Next.js runtime/API events, Prisma Studio & Prisma ORM `$on('query'|'warn'|'error')` SQL telemetry, Cloud Gemini 7-model failover & tool-call transcripts, and Pendo-Spec dirty-data governance audits.
- **Dual-Service Host Launcher (`~/Documents/robo_preflight`):** Automates starting and stopping `npm run dev` (`:3000`) alongside `npx prisma studio` (`:5555`) with zero VRAM side effects, archiving each service's logs into `logs/nodejs/` and `logs/prisma/`.
- **Starter-Blueprint Completeness (`VERSION.txt`, `ROBO_dir_structure.txt`, `CLAUDE.md`, `.env.example`, `/api/health`, `doctor.mjs`, `verify-robo-e2e.ts`, `replay-chat-log.ts`, `clean-legacy.mjs`):** Added canonical `1.0.1` version sync, root directory map, AI architectural invariants, health probe, zero-cost prerequisites doctor (`npm run doctor`), deterministic offline E2E verifier (`npm run verify`), offline chat tool-call replay (`npm run replay`), and unified `npm run check`.

### Fixed
- **Canonical Prisma v7 CLI Configuration (`prisma.config.ts`):** Replaced misnamed `prisma7.config.ts` with root `prisma.config.ts` loading `.env.local` and `.env` so `npx prisma studio`, `npx prisma db push`, and `npx prisma generate` run without manual `--config` flags.
- **AI SDK v7 Tool Schema & Localization Bugs (`src/lib/server/ai-tools.ts`, `src/lib/server/tavily.ts`):** Migrated tools from legacy `parameters:` to AI SDK v7 `inputSchema:`, removed escaped `\${userRole}` / `\${errorMessage}` template literals, restored the commented-out `else` URL-localization branch for non-`/en/` Instructure URLs, and lazy-initialized `@tavily/core` so offline builds/tests never fail when `TAVILY_API_KEY` is unset.
- **Repository Restructuring & Component Consolidation:** Removed the accidental nested `canvas_agent/` duplicate directory, consolidated `src/app/components/*` and `src/components/*` into `src/components/`, deduplicated `/api/scan-qr` onto `decodeQRCode()`, relocated `test-qr.png` to `docs/fixtures/test-qr.png`, and added `!.env.example` to `.gitignore`.

## [1.0.0] — 2026-11-10
### Added
- **Pendo-Spec 4-Phase Telemetry & Role-Targeted Guidance:** Added PostgreSQL/Prisma v7 models (`PendoAccount`, `PendoVisitor`, `PendoGuideEvent`, `PendoTrackEvent`), browser `window.pendo` SDK shim, `<PendoReleaseBar />` live Instructure release highlights, 90-visitor cohort seeder (`scripts/seed-pendo.ts`), CSV exporter (`/api/pendo/export`), and `/analytics` governance dashboard.
- **Cloud Gemini 7-Model Failover & Canvas Community Search:** Implemented sub-400ms SSE stream probing across 7 Gemini Flash/Lite models (`src/app/api/chat/route.ts`) with domain-locked `community.instructure.com` Tavily search and scannable documentation QR cards.
