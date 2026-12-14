# canvas-ai-assistant — Project Snapshot (stack=Node.js / TypeScript / Next.js, mode=sliced)

## Project Overview & Stack Summary

- **Repository:** `canvas-ai-assistant`
- **Detected Stack:** `Node.js / TypeScript / Next.js` (`node`)
- **Tracked/Text Files Scanned:** `294` files (1333.5 KB excluding build/cache/binary/secrets)
- **Top File Types:** `.md` (234), `.ts` (25), `.tsx` (8), `(no ext)` (5), `.mjs` (5), `.svg` (5), `.txt` (3), `.json` (3)

## Git Status, Recent Commits & Redacted Env
```

-- git log -n 8 --oneline --
f9da614c Addind db loggin automation
cd2a6f00 test gate
07921438 update
5c9130af automation
c73df28a Adding loging tools
383da720 adding free tier fallbacks
cca9eb87 AI release notes summary
9c51cace implementing live updates
```

## Project File Tree (Filtered)
```
  .cursorrules                                                     1786 bytes
  .env.example                                                     1319 bytes
  .gitignore                                                        807 bytes
  AGENTS.md                                                        2743 bytes
  CHANGELOG.md                                                     3532 bytes
  CLAUDE.md                                                        4015 bytes
  Caddyfile                                                         165 bytes
  Dockerfile                                                       1047 bytes
  README.md                                                        3448 bytes
  ROBO_dir_structure.txt                                          10974 bytes
  VERSION.txt                                                         6 bytes
  docker-compose.yml                                                698 bytes
  eslint.config.mjs                                                 465 bytes
  next.config.ts                                                    564 bytes
  package.json                                                     2132 bytes
  postcss.config.mjs                                                167 bytes
  prisma.config.ts                                                  656 bytes
  skills-lock.json                                                 2672 bytes
  tailwind.config.ts                                                294 bytes
  tsconfig.json                                                     670 bytes
  tsconfig.tsbuildinfo                                           139795 bytes
  .agents/skills/prisma-cli/SKILL.md                               7508 bytes
  .agents/skills/prisma-cli/references/agent-safety.md             1084 bytes
  .agents/skills/prisma-cli/references/complete.md                  652 bytes
  .agents/skills/prisma-cli/references/db-execute.md               1836 bytes
  .agents/skills/prisma-cli/references/db-pull.md                  3574 bytes
  .agents/skills/prisma-cli/references/db-push.md                  2990 bytes
  .agents/skills/prisma-cli/references/db-seed.md                  3323 bytes
  .agents/skills/prisma-cli/references/debug.md                    1062 bytes
  .agents/skills/prisma-cli/references/dev.md                      2662 bytes
  .agents/skills/prisma-cli/references/format.md                   1061 bytes
  .agents/skills/prisma-cli/references/generate.md                 3508 bytes
  .agents/skills/prisma-cli/references/init.md                     3245 bytes
  .agents/skills/prisma-cli/references/mcp.md                      1236 bytes
  .agents/skills/prisma-cli/references/migrate-deploy.md           2636 bytes
  .agents/skills/prisma-cli/references/migrate-dev.md              3136 bytes
  .agents/skills/prisma-cli/references/migrate-diff.md             2088 bytes
  .agents/skills/prisma-cli/references/migrate-reset.md            1732 bytes
  .agents/skills/prisma-cli/references/migrate-resolve.md          1671 bytes
  .agents/skills/prisma-cli/references/migrate-status.md           1520 bytes
  .agents/skills/prisma-cli/references/studio.md                   2668 bytes
  .agents/skills/prisma-cli/references/validate.md                  883 bytes
  .agents/skills/prisma-client-api/SKILL.md                        6346 bytes
  .agents/skills/prisma-client-api/references/client-methods.md     4027 bytes
  .agents/skills/prisma-client-api/references/constructor.md       4909 bytes
  .agents/skills/prisma-client-api/references/filters.md           3458 bytes
  .agents/skills/prisma-client-api/references/model-queries.md     4770 bytes
  .agents/skills/prisma-client-api/references/query-options.md     4047 bytes
  .agents/skills/prisma-client-api/references/raw-queries.md       4362 bytes
  .agents/skills/prisma-client-api/references/relations.md         4435 bytes
  .agents/skills/prisma-client-api/references/transactions.md      3824 bytes
  .agents/skills/prisma-compute/SKILL.md                          17409 bytes
  .agents/skills/prisma-compute/references/app-composer-setup.md     8273 bytes
  .agents/skills/prisma-compute/references/app-framework-builds.md     5002 bytes
  .agents/skills/prisma-compute/references/automation-create-prisma.md     4126 bytes
  .agents/skills/prisma-compute/references/automation-rest-api.md     5651 bytes
  .agents/skills/prisma-compute/references/cli-command-map.md      8222 bytes
  .agents/skills/prisma-compute/references/debug-deploy-failures.md     9507 bytes
  .agents/skills/prisma-compute/references/deploy-cli-and-ci.md     7004 bytes
  .agents/skills/prisma-compute/references/deploy-existing-app.md     7267 bytes
  .agents/skills/prisma-compute/references/deploy-on-push.md       4699 bytes
  .agents/skills/prisma-compute/references/ops-services-and-config.md     6743 bytes
  .agents/skills/prisma-compute/references/runtime-requirements.md     4947 bytes
  .agents/skills/prisma-database-setup/SKILL.md                     704 bytes
  .agents/skills/prisma-driver-adapter-implementation/SKILL.md    11399 bytes
  .agents/skills/prisma-mongodb-upgrade/SKILL.md                   5844 bytes
  .agents/skills/prisma-mongodb-upgrade/references/client-api-mapping.md     4161 bytes
  .agents/skills/prisma-mongodb-upgrade/references/decision-stay-or-migrate.md     4112 bytes
  .agents/skills/prisma-mongodb-upgrade/references/migrations-mapping.md     3628 bytes
  .agents/skills/prisma-mongodb-upgrade/references/schema-contract-mapping.md     4396 bytes
  .agents/skills/prisma-mongodb-upgrade/references/verify-cutover-checklist.md     3285 bytes
  .agents/skills/prisma-orm-setup/SKILL.md                         6948 bytes
  .agents/skills/prisma-orm-setup/references/v6-mongodb.md         2770 bytes
  .agents/skills/prisma-orm-setup/references/v7-client-setup.md     1632 bytes
  .agents/skills/prisma-orm-setup/references/v7-cockroachdb.md     2181 bytes
  .agents/skills/prisma-orm-setup/references/v7-mysql.md           3581 bytes
  .agents/skills/prisma-orm-setup/references/v7-postgresql.md      2182 bytes
  .agents/skills/prisma-orm-setup/references/v7-prisma-postgres.md     1564 bytes
  .agents/skills/prisma-orm-setup/references/v7-sqlite.md          2654 bytes
  .agents/skills/prisma-orm-setup/references/v7-sqlserver.md       2743 bytes
  .agents/skills/prisma-postgres/SKILL.md                           648 bytes
  .agents/skills/prisma-postgres-setup/SKILL.md                    4426 bytes
  .agents/skills/prisma-postgres-setup/references/operations.md     1759 bytes
  .agents/skills/prisma-postgres-setup/references/provisioning.md     4910 bytes
  .agents/skills/prisma-postgres-setup/references/vercel-marketplace.md    10530 bytes
  .agents/skills/prisma-postgres-upgrade/SKILL.md                  6577 bytes
  .agents/skills/prisma-postgres-upgrade/references/adopt-schema-and-migrations.md     3621 bytes
  .agents/skills/prisma-postgres-upgrade/references/client-api-mapping.md     4440 bytes
  .agents/skills/prisma-postgres-upgrade/references/verify-upgrade-checklist.md     2670 bytes
  .agents/skills/prisma-upgrade-v7/SKILL.md                        8072 bytes
  .agents/skills/prisma-upgrade-v7/references/accelerate-users.md     3475 bytes
  .agents/skills/prisma-upgrade-v7/references/driver-adapters.md     6104 bytes
  .agents/skills/prisma-upgrade-v7/references/env-variables.md     3392 bytes
  .agents/skills/prisma-upgrade-v7/references/esm-support.md       3212 bytes
  .agents/skills/prisma-upgrade-v7/references/prisma-config.md     3407 bytes
  .agents/skills/prisma-upgrade-v7/references/removed-features.md     4754 bytes
  .agents/skills/prisma-upgrade-v7/references/schema-changes.md     3640 bytes
  .claude/skills/prisma-cli/SKILL.md                               7508 bytes
  .claude/skills/prisma-cli/references/agent-safety.md             1084 bytes
  .claude/skills/prisma-cli/references/complete.md                  652 bytes
  .claude/skills/prisma-cli/references/db-execute.md               1836 bytes
  .claude/skills/prisma-cli/references/db-pull.md                  3574 bytes
  .claude/skills/prisma-cli/references/db-push.md                  2990 bytes
  .claude/skills/prisma-cli/references/db-seed.md                  3323 bytes
  .claude/skills/prisma-cli/references/debug.md                    1062 bytes
  .claude/skills/prisma-cli/references/dev.md                      2662 bytes
  .claude/skills/prisma-cli/references/format.md                   1061 bytes
  .claude/skills/prisma-cli/references/generate.md                 3508 bytes
  .claude/skills/prisma-cli/references/init.md                     3245 bytes
  .claude/skills/prisma-cli/references/mcp.md                      1236 bytes
  .claude/skills/prisma-cli/references/migrate-deploy.md           2636 bytes
  .claude/skills/prisma-cli/references/migrate-dev.md              3136 bytes
  .claude/skills/prisma-cli/references/migrate-diff.md             2088 bytes
  .claude/skills/prisma-cli/references/migrate-reset.md            1732 bytes
  .claude/skills/prisma-cli/references/migrate-resolve.md          1671 bytes
  .claude/skills/prisma-cli/references/migrate-status.md           1520 bytes
  .claude/skills/prisma-cli/references/studio.md                   2668 bytes
  .claude/skills/prisma-cli/references/validate.md                  883 bytes
  .claude/skills/prisma-client-api/SKILL.md                        6346 bytes
  .claude/skills/prisma-client-api/references/client-methods.md     4027 bytes
  .claude/skills/prisma-client-api/references/constructor.md       4909 bytes
  .claude/skills/prisma-client-api/references/filters.md           3458 bytes
  .claude/skills/prisma-client-api/references/model-queries.md     4770 bytes
  .claude/skills/prisma-client-api/references/query-options.md     4047 bytes
  .claude/skills/prisma-client-api/references/raw-queries.md       4362 bytes
  .claude/skills/prisma-client-api/references/relations.md         4435 bytes
  .claude/skills/prisma-client-api/references/transactions.md      3824 bytes
  .claude/skills/prisma-compute/SKILL.md                          17409 bytes
  .claude/skills/prisma-compute/references/app-composer-setup.md     8273 bytes
  .claude/skills/prisma-compute/references/app-framework-builds.md     5002 bytes
  .claude/skills/prisma-compute/references/automation-create-prisma.md     4126 bytes
  .claude/skills/prisma-compute/references/automation-rest-api.md     5651 bytes
  .claude/skills/prisma-compute/references/cli-command-map.md      8222 bytes
  .claude/skills/prisma-compute/references/debug-deploy-failures.md     9507 bytes
  .claude/skills/prisma-compute/references/deploy-cli-and-ci.md     7004 bytes
  .claude/skills/prisma-compute/references/deploy-existing-app.md     7267 bytes
  .claude/skills/prisma-compute/references/deploy-on-push.md       4699 bytes
  .claude/skills/prisma-compute/references/ops-services-and-config.md     6743 bytes
  .claude/skills/prisma-compute/references/runtime-requirements.md     4947 bytes
  .claude/skills/prisma-database-setup/SKILL.md                     704 bytes
  .claude/skills/prisma-driver-adapter-implementation/SKILL.md    11399 bytes
  .claude/skills/prisma-mongodb-upgrade/SKILL.md                   5844 bytes
  .claude/skills/prisma-mongodb-upgrade/references/client-api-mapping.md     4161 bytes
  .claude/skills/prisma-mongodb-upgrade/references/decision-stay-or-migrate.md     4112 bytes
  .claude/skills/prisma-mongodb-upgrade/references/migrations-mapping.md     3628 bytes
  .claude/skills/prisma-mongodb-upgrade/references/schema-contract-mapping.md     4396 bytes
  .claude/skills/prisma-mongodb-upgrade/references/verify-cutover-checklist.md     3285 bytes
  .claude/skills/prisma-orm-setup/SKILL.md                         6948 bytes
  .claude/skills/prisma-orm-setup/references/v6-mongodb.md         2770 bytes
  .claude/skills/prisma-orm-setup/references/v7-client-setup.md     1632 bytes
  .claude/skills/prisma-orm-setup/references/v7-cockroachdb.md     2181 bytes
  .claude/skills/prisma-orm-setup/references/v7-mysql.md           3581 bytes
  .claude/skills/prisma-orm-setup/references/v7-postgresql.md      2182 bytes
  .claude/skills/prisma-orm-setup/references/v7-prisma-postgres.md     1564 bytes
  .claude/skills/prisma-orm-setup/references/v7-sqlite.md          2654 bytes
  .claude/skills/prisma-orm-setup/references/v7-sqlserver.md       2743 bytes
  .claude/skills/prisma-postgres/SKILL.md                           648 bytes
  .claude/skills/prisma-postgres-setup/SKILL.md                    4426 bytes
  .claude/skills/prisma-postgres-setup/references/operations.md     1759 bytes
  .claude/skills/prisma-postgres-setup/references/provisioning.md     4910 bytes
  .claude/skills/prisma-postgres-setup/references/vercel-marketplace.md    10530 bytes
  .claude/skills/prisma-postgres-upgrade/SKILL.md                  6577 bytes
  .claude/skills/prisma-postgres-upgrade/references/adopt-schema-and-migrations.md     3621 bytes
  .claude/skills/prisma-postgres-upgrade/references/client-api-mapping.md     4440 bytes
  .claude/skills/prisma-postgres-upgrade/references/verify-upgrade-checklist.md     2670 bytes
  .claude/skills/prisma-upgrade-v7/SKILL.md                        8072 bytes
  .claude/skills/prisma-upgrade-v7/references/accelerate-users.md     3475 bytes
  .claude/skills/prisma-upgrade-v7/references/driver-adapters.md     6104 bytes
  .claude/skills/prisma-upgrade-v7/references/env-variables.md     3392 bytes
  .claude/skills/prisma-upgrade-v7/references/esm-support.md       3212 bytes
  .claude/skills/prisma-upgrade-v7/references/prisma-config.md     3407 bytes
  .claude/skills/prisma-upgrade-v7/references/removed-features.md     4754 bytes
  .claude/skills/prisma-upgrade-v7/references/schema-changes.md     3640 bytes
  .windsurf/skills/prisma-cli/SKILL.md                             7508 bytes
  .windsurf/skills/prisma-cli/references/agent-safety.md           1084 bytes
  .windsurf/skills/prisma-cli/references/complete.md                652 bytes
  .windsurf/skills/prisma-cli/references/db-execute.md             1836 bytes
  .windsurf/skills/prisma-cli/references/db-pull.md                3574 bytes
  .windsurf/skills/prisma-cli/references/db-push.md                2990 bytes
  .windsurf/skills/prisma-cli/references/db-seed.md                3323 bytes
  .windsurf/skills/prisma-cli/references/debug.md                  1062 bytes
  .windsurf/skills/prisma-cli/references/dev.md                    2662 bytes
  .windsurf/skills/prisma-cli/references/format.md                 1061 bytes
  .windsurf/skills/prisma-cli/references/generate.md               3508 bytes
  .windsurf/skills/prisma-cli/references/init.md                   3245 bytes
  .windsurf/skills/prisma-cli/references/mcp.md                    1236 bytes
  .windsurf/skills/prisma-cli/references/migrate-deploy.md         2636 bytes
  .windsurf/skills/prisma-cli/references/migrate-dev.md            3136 bytes
  .windsurf/skills/prisma-cli/references/migrate-diff.md           2088 bytes
  .windsurf/skills/prisma-cli/references/migrate-reset.md          1732 bytes
  .windsurf/skills/prisma-cli/references/migrate-resolve.md        1671 bytes
  .windsurf/skills/prisma-cli/references/migrate-status.md         1520 bytes
  .windsurf/skills/prisma-cli/references/studio.md                 2668 bytes
  .windsurf/skills/prisma-cli/references/validate.md                883 bytes
  .windsurf/skills/prisma-client-api/SKILL.md                      6346 bytes
  .windsurf/skills/prisma-client-api/references/client-methods.md     4027 bytes
  .windsurf/skills/prisma-client-api/references/constructor.md     4909 bytes
  .windsurf/skills/prisma-client-api/references/filters.md         3458 bytes
  .windsurf/skills/prisma-client-api/references/model-queries.md     4770 bytes
  .windsurf/skills/prisma-client-api/references/query-options.md     4047 bytes
  .windsurf/skills/prisma-client-api/references/raw-queries.md     4362 bytes
  .windsurf/skills/prisma-client-api/references/relations.md       4435 bytes
  .windsurf/skills/prisma-client-api/references/transactions.md     3824 bytes
  .windsurf/skills/prisma-compute/SKILL.md                        17409 bytes
  .windsurf/skills/prisma-compute/references/app-composer-setup.md     8273 bytes
  .windsurf/skills/prisma-compute/references/app-framework-builds.md     5002 bytes
  .windsurf/skills/prisma-compute/references/automation-create-prisma.md     4126 bytes
  .windsurf/skills/prisma-compute/references/automation-rest-api.md     5651 bytes
  .windsurf/skills/prisma-compute/references/cli-command-map.md     8222 bytes
  .windsurf/skills/prisma-compute/references/debug-deploy-failures.md     9507 bytes
  .windsurf/skills/prisma-compute/references/deploy-cli-and-ci.md     7004 bytes
  .windsurf/skills/prisma-compute/references/deploy-existing-app.md     7267 bytes
  .windsurf/skills/prisma-compute/references/deploy-on-push.md     4699 bytes
  .windsurf/skills/prisma-compute/references/ops-services-and-config.md     6743 bytes
  .windsurf/skills/prisma-compute/references/runtime-requirements.md     4947 bytes
  .windsurf/skills/prisma-database-setup/SKILL.md                   704 bytes
  .windsurf/skills/prisma-driver-adapter-implementation/SKILL.md    11399 bytes
  .windsurf/skills/prisma-mongodb-upgrade/SKILL.md                 5844 bytes
  .windsurf/skills/prisma-mongodb-upgrade/references/client-api-mapping.md     4161 bytes
  .windsurf/skills/prisma-mongodb-upgrade/references/decision-stay-or-migrate.md     4112 bytes
  .windsurf/skills/prisma-mongodb-upgrade/references/migrations-mapping.md     3628 bytes
  .windsurf/skills/prisma-mongodb-upgrade/references/schema-contract-mapping.md     4396 bytes
  .windsurf/skills/prisma-mongodb-upgrade/references/verify-cutover-checklist.md     3285 bytes
  .windsurf/skills/prisma-orm-setup/SKILL.md                       6948 bytes
  .windsurf/skills/prisma-orm-setup/references/v6-mongodb.md       2770 bytes
  .windsurf/skills/prisma-orm-setup/references/v7-client-setup.md     1632 bytes
  .windsurf/skills/prisma-orm-setup/references/v7-cockroachdb.md     2181 bytes
  .windsurf/skills/prisma-orm-setup/references/v7-mysql.md         3581 bytes
  .windsurf/skills/prisma-orm-setup/references/v7-postgresql.md     2182 bytes
  .windsurf/skills/prisma-orm-setup/references/v7-prisma-postgres.md     1564 bytes
  .windsurf/skills/prisma-orm-setup/references/v7-sqlite.md        2654 bytes
  .windsurf/skills/prisma-orm-setup/references/v7-sqlserver.md     2743 bytes
  .windsurf/skills/prisma-postgres/SKILL.md                         648 bytes
  .windsurf/skills/prisma-postgres-setup/SKILL.md                  4426 bytes
  .windsurf/skills/prisma-postgres-setup/references/operations.md     1759 bytes
  .windsurf/skills/prisma-postgres-setup/references/provisioning.md     4910 bytes
  .windsurf/skills/prisma-postgres-setup/references/vercel-marketplace.md    10530 bytes
  .windsurf/skills/prisma-postgres-upgrade/SKILL.md                6577 bytes
  .windsurf/skills/prisma-postgres-upgrade/references/adopt-schema-and-migrations.md     3621 bytes
  .windsurf/skills/prisma-postgres-upgrade/references/client-api-mapping.md     4440 bytes
  .windsurf/skills/prisma-postgres-upgrade/references/verify-upgrade-checklist.md     2670 bytes
  .windsurf/skills/prisma-upgrade-v7/SKILL.md                      8072 bytes
  .windsurf/skills/prisma-upgrade-v7/references/accelerate-users.md     3475 bytes
  .windsurf/skills/prisma-upgrade-v7/references/driver-adapters.md     6104 bytes
  .windsurf/skills/prisma-upgrade-v7/references/env-variables.md     3392 bytes
  .windsurf/skills/prisma-upgrade-v7/references/esm-support.md     3212 bytes
  .windsurf/skills/prisma-upgrade-v7/references/prisma-config.md     3407 bytes
  .windsurf/skills/prisma-upgrade-v7/references/removed-features.md     4754 bytes
  .windsurf/skills/prisma-upgrade-v7/references/schema-changes.md     3640 bytes
  docs/detailed_walkthrough_of_the_4_phases.md                    10076 bytes
  ... (44 additional files omitted from tree)
```

## Source & Config Snapshot (15/51 files, mode=sliced)
### `package.json` (2132 bytes, 64 lines)
```json
    1: {
    2:   "name": "canvas-ai-assistant",
    3:   "version": "1.0.4",
    4:   "private": true,
    5:   "scripts": {
    6:     "dev": "next dev",
    7:     "build": "next build",
    8:     "start": "next start",
    9:     "lint": "eslint",
   10:     "typecheck": "tsc --noEmit",
   11:     "studio": "prisma studio --port 5555",
   12:     "db:generate": "prisma generate",
   13:     "db:push": "prisma db push",
   14:     "db:seed": "npx tsx --conditions=react-server scripts/seed-pendo.ts",
   15:     "db:snapshot": "npx tsx --conditions=react-server scripts/db-snapshot.ts",
   16:     "doctor": "node scripts/doctor.mjs",
   17:     "verify": "npx tsx --conditions=react-server scripts/verify-robo-e2e.ts",
   18:     "replay": "npx tsx --conditions=react-server scripts/replay-chat-log.ts",
   19:     "clean:legacy": "node scripts/clean-legacy.mjs",
   20:     "deps:check": "node scripts/ensure-deps.mjs --check",
   21:     "deps:sync": "node scripts/ensure-deps.mjs",
   22:     "bump": "python3 scripts/bump_version.py",
   23:     "bump:hook": "python3 scripts/bump_version.py --install-hook",
   24:     "check": "npm run deps:check && npm run typecheck && npm run verify && npm run replay -- --self-test && npm run db:snapshot -- --self-test"
   25:   },
   26:   "dependencies": {
   27:     "@ai-sdk/google": "^4.0.114",
   28:     "@ai-sdk/openai": "^4.0.111",
   29:     "@ai-sdk/react": "^4.0.170",
   30:     "@prisma/adapter-pg": "^7.10.1",
   31:     "@prisma/client": "^7.10.1",
   32:     "@tavily/core": "^1.0.0",
   33:     "@teispace/next-themes": "^3.1.0",
   34:     "ai": "^7.0.166",
   35:     "dotenv": "^18.0.10",
   36:     "html5-qrcode": "^2.3.8",
   37:     "jsqr": "^1.4.0",
   38:     "lucide-react": "^1.70.0",
   39:     "next": "16.4.5",
   40:     "pg": "^8.23.1",
   41:     "qrcode": "^1.5.4",
   42:     "react": "19.3.0",
   43:     "react-dom": "19.3.0",
   44:     "server-only": "^0.0.1",
   45:     "sharp": "^0.35.5",
   46:     "zod": "^4.6.7"
   47:   },
   48:   "devDependencies": {
   49:     "@tailwindcss/postcss": "^4.3.5",
   50:     "@tailwindcss/turbopack": "^4",
   51:     "@types/node": "^20",
   52:     "@types/pg": "^8.23.1",
   53:     "@types/qrcode": "^1.5.6",
   54:     "@types/react": "^19",
   55:     "@types/react-dom": "^19",
   56:     "autoprefixer": "^10.6.2",
   57:     "eslint": "^9",
   58:     "eslint-config-next": "16.4.5",
   59:     "postcss": "^8.5.32",
   60:     "prisma": "^7.10.1",
   61:     "tailwindcss": "^4.3.5",
   62:     "typescript": "^5"
   63:   }
   64: }
```

### `tsconfig.json` (670 bytes, 34 lines)
```json
    1: {
    2:   "compilerOptions": {
    3:     "target": "ES2017",
    4:     "lib": ["dom", "dom.iterable", "esnext"],
    5:     "allowJs": true,
    6:     "skipLibCheck": true,
    7:     "strict": true,
    8:     "noEmit": true,
    9:     "esModuleInterop": true,
   10:     "module": "esnext",
   11:     "moduleResolution": "bundler",
   12:     "resolveJsonModule": true,
   13:     "isolatedModules": true,
   14:     "jsx": "react-jsx",
   15:     "incremental": true,
   16:     "plugins": [
   17:       {
   18:         "name": "next"
   19:       }
   20:     ],
   21:     "paths": {
   22:       "@/*": ["./src/*"]
   23:     }
   24:   },
   25:   "include": [
   26:     "next-env.d.ts",
   27:     "**/*.ts",
   28:     "**/*.tsx",
   29:     ".next/types/**/*.ts",
   30:     ".next/dev/types/**/*.ts",
   31:     "**/*.mts"
   32:   ],
   33:   "exclude": ["node_modules"]
   34: }
```

### `next.config.ts` (564 bytes, 24 lines)
```ts
    1: import fs from 'fs';
    2: import path from 'path';
    3: import type { NextConfig } from 'next';
    4: 
    5: function resolveReleaseVersion(): string {
    6:   for (const candidate of ['VERSION.txt', path.join('public', 'VERSION.txt')]) {
    7:     try {
    8:       const raw = fs.readFileSync(path.join(process.cwd(), candidate), 'utf8').trim();
    9:       if (raw) return raw;
   10:     } catch {
   11:       // try next candidate
   12:     }
   13:   }
   14:   return '1.0.1';
   15: }
   16: 
   17: const nextConfig: NextConfig = {
   18:   output: 'standalone',
   19:   env: {
   20:     NEXT_PUBLIC_APP_VERSION: resolveReleaseVersion(),
   21:   },
   22: };
   23: 
   24: export default nextConfig;
```

### `prisma/schema.prisma` (2063 bytes, 63 lines)
```prisma
    1: generator client {
    2:   provider = "prisma-client-js"
    3: }
    4: 
    5: datasource db {
    6:   provider = "postgresql"
    7: }
    8: 
    9: model User {
   10:   id                 String   @id @default(cuid())
   11:   email              String   @unique
   12:   subscriptionStatus String   @default("free")
   13:   tokensRemaining    Int      @default(10)
   14:   createdAt          DateTime @default(now())
   15:   updatedAt          DateTime @updatedAt
   16: 
   17:   @@index([email])
   18: }
   19: 
   20: model PendoAccount {
   21:   id         String         @id // e.g., "acct_elte_hu"
   22:   name       String
   23:   planLevel  String         // "Canvas_Core" | "Canvas_Plus" | "Canvas_Next"
   24:   createdAt  DateTime       @default(now())
   25:   visitors   PendoVisitor[]
   26: }
   27: 
   28: model PendoVisitor {
   29:   id          String            @id // e.g., "vis_inst_042"
   30:   role        String            // "Admin" | "Instructor" | "Student"
   31:   language    String            @default("en")
   32:   accountId   String
   33:   account     PendoAccount      @relation(fields: [accountId], references: [id])
   34:   firstVisit  DateTime          @default(now())
   35:   lastVisit   DateTime          @default(now())
   36:   guideEvents PendoGuideEvent[]
   37:   trackEvents PendoTrackEvent[]
   38: }
   39: 
   40: model PendoGuideEvent {
   41:   id            String       @id @default(cuid())
   42:   guideId       String       // e.g., "guide_rubric_v1_modal" | "guide_rubric_v2_chips"
   43:   visitorId     String
   44:   visitor       PendoVisitor @relation(fields: [visitorId], references: [id])
   45:   accountId     String
   46:   status        String       // Pendo statuses: Displayed, Advanced, Action_Taken, Completed, Close_Button_Clicked, Snoozed
   47:   stepNumber    Int          @default(1)
   48:   timeOnGuideMs Int?
   49:   pollResponse  String?
   50:   timestamp     DateTime     @default(now())
   51: }
   52: 
   53: model PendoTrackEvent {
   54:   id             String       @id @default(cuid())
   55:   eventName      String       // e.g., "starter_prompt_clicked"
   56:   visitorId      String
   57:   visitor        PendoVisitor @relation(fields: [visitorId], references: [id])
   58:   accountId      String
   59:   properties     Json
   60:   isDirtyData    Boolean      @default(false)
   61:   validationNote String?
   62:   timestamp      DateTime     @default(now())
   63: }
```

### `prisma.config.ts` (656 bytes, 23 lines)
```ts
    1: import fs from 'fs';
    2: import path from 'path';
    3: import { config as loadDotenv } from 'dotenv';
    4: import { defineConfig } from 'prisma/config';
    5: 
    6: // Load .env.local first (Next.js convention), then fall back to .env
    7: for (const envFile of ['.env.local', '.env']) {
    8:   const fullPath = path.join(process.cwd(), envFile);
    9:   if (fs.existsSync(fullPath)) {
   10:     loadDotenv({ path: fullPath, override: false });
   11:   }
   12: }
   13: 
   14: export default defineConfig({
   15:   schema: 'prisma/schema.prisma',
   16:   migrations: {
   17:     path: 'prisma/migrations',
   18:     seed: 'npx tsx --conditions=react-server scripts/seed-pendo.ts',
   19:   },
   20:   datasource: {
   21:     url: process.env.DATABASE_URL ?? '',
   22:   },
   23: });
```

### `.env.example` (1319 bytes, 27 lines)
```
    1: # ==============================================================================
    2: # Canvas AI Assistant (Robo_Panda) — Environment Configuration Template (v1.0.4)
    3: # Copy to `.env.local` or `.env` (`cp .env.example .env.local`).
    4: # Never commit real API keys or database credentials.
    5: # ==============================================================================
    6: 
    7: # --- 1. Cloud AI Provider (Required for /api/chat & /api/releases AI summaries) ---
    8: # Google AI Studio / Gemini API key (`@ai-sdk/google` 7-model failover chain)
    9: GOOGLE_GENERATIVE_AI_API_KEY=
   10: 
   11: # --- 2. Canvas Documentation Search (Required for `search_canvas` tool) ---
   12: # Tavily API key (hard-scoped to `community.instructure.com`)
   13: TAVILY_API_KEY=
   14: 
   15: # --- 3. PostgreSQL / Neon Database (Required for Prisma Studio, /api/pendo, & /analytics) ---
   16: # PostgreSQL connection URI (Neon pooled or local PostgreSQL)
   17: DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/neondb?sslmode=require"
   18: 
   19: # --- 4. Optional Webhooks & Service Logging Controls ---
   20: # Optional RevenueCat webhook verification / API key
   21: # REVENUECAT_API_KEY=
   22: 
   23: # Enable/disable structured disk logs under `logs/{nodejs,prisma,chat,pendo}/` (1=on, 0=off)
   24: ROBO_DEBUG_LOGS=1
   25: 
   26: # Enable/disable SQL query event logging to `logs/prisma/prisma_queries_latest.jsonl` (1=on, 0=off)
   27: ROBO_PRISMA_QUERY_LOGS=1
```

### `VERSION.txt` (6 bytes, 1 lines)
```
    1: 1.0.4
```

### `README.md` (3448 bytes, 47 lines)
```markdown
    1: # Canvas AI Assistant (`Robo_Panda`)
    2: 
    3: A Cloud-AI **Instructure Canvas LMS** documentation assistant and **Pendo-Spec** in-app guidance & telemetry analytics platform built with **Next.js 16 (App Router)**, **Vercel AI SDK v7 (Google Gemini 7-model failover)**, **Tavily (`community.instructure.com`)**, and **Prisma ORM v7 + PostgreSQL (Neon)**.
    4: 
    5: ## Key Capabilities
    6: - **7-Model Cloud Gemini Failover (`/api/chat`, `/api/releases`):** Sub-400ms stream probing across `gemini-3.1-flash-lite`, `gemini-3.5-flash-lite`, `gemini-2.5-flash-lite`, `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3-flash`, and `gemini-4-hydrogen`.
    7: - **Role-Aware Canvas Grounding & Localized QR Cards:** Confirms `Student` / `Teacher` / `Admin` persona before querying official `community.instructure.com` guides, localizes article links across 8 languages, and renders downloadable QR cards.
    8: - **Pendo-Spec In-App Guidance & Governance (`/analytics`, `/api/pendo`):** Live Instructure Release Notes role banner (`<PendoReleaseBar />`), V1 modal vs. V2 prompt-chip experiment analytics, automated dirty-data schema auditing, and CSV exports.
    9: - **Separated Multi-Service Logs (`logs/`):**
   10:   - `logs/nodejs/` — `next_server_latest.log` + `api_events_latest.jsonl`
   11:   - `logs/prisma/` — `prisma_studio_latest.log` + `prisma_queries_latest.jsonl` + `db_snapshot_latest.{json,md}` + CLI migration/seed logs
   12:   - `logs/chat/` — `chat_latest.json` + timestamped Gemini failover & tool-call transcripts (keys redacted)
   13:   - `logs/pendo/` — `pendo_events_latest.jsonl` + `pendo_snapshot_latest.{json,md}` + daily governance streams
   14: 
   15: ## Quick Start
   16: 
   17: 1. **Configure environment variables:**
   18:    ```bash
   19:    cd ~/Documents/Git/canvas-ai-assistant
   20:    cp .env.example .env.local
   21:    # Add GOOGLE_GENERATIVE_AI_API_KEY, TAVILY_API_KEY, and DATABASE_URL in .env.local
   22:    ```
   23: 
   24: 2. **Install dependencies, verify environment, and run offline self-tests:**
   25:    ```bash
   26:    npm install
   27:    npm run clean:legacy
   28:    npm run doctor
   29:    npm run check
   30:    ```
   31: 
   32: 3. **Launch both Next.js (`:3000`) and Prisma Studio (`:5555`) with automated service logging:**
   33:    ```bash
   34:    ~/Documents/robo_preflight
   35:    ```
   36:    - Chat UI: [http://localhost:3000](http://localhost:3000)
   37:    - Pendo Analytics & Dirty-Data Audit: [http://localhost:3000/analytics](http://localhost:3000/analytics)
   38:    - Prisma Studio Database GUI: [http://localhost:5555](http://localhost:5555)
   39: 
   40: ## Scripts (`package.json` & `~/Documents/robo_preflight`)
   41: - `~/Documents/robo_preflight` *(or `start --bg` / `stop` / `status` / `logs [node|prisma|queries|chat|pendo]`)* — Dual-service supervisor for `npm run dev` + `npx prisma studio`
   42: - `npm run doctor` — Read-only environment, Prisma v7 config, masked `.env`, port, and log-folder check (`0` API cost)
   43: - `npm run verify` — Offline 6-section E2E suite (version/structure sync, QR roundtrip, 8-language URL localization, Pendo governance, secret redaction)
   44: - `npm run replay` — Offline sub-second replay of `logs/chat/chat_latest.json` (or `-- --self-test`)
   45: - `npm run check` — Full verification gate (`tsc --noEmit` + `npm run verify` + `npm run replay -- --self-test`)
   46: - `npm run db:push` / `npm run db:seed` — Push `prisma/schema.prisma` and seed 90 Canvas visitors + V1/V2 experiment cohorts
   47: - `npm run db:snapshot` *(or `~/Documents/robo_preflight db-snapshot`)* — Print all 5 Prisma Studio tables and archive JSON/Markdown snapshots into `logs/prisma/` and `logs/pendo/`
```

### `AGENTS.md` (2743 bytes, 35 lines)
```markdown
    1: <!-- BEGIN:nextjs-agent-rules -->
    2: 
    3: ## This is NOT the Next.js you know
    4: 
    5: This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.
    6: 
    7: This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.
    8: 
    9: <!-- END:nextjs-agent-rules -->
   10: 
   11: # AGENTS.md — Canvas AI Assistant (`Robo_Panda`)
   12: 
   13: ## Incremental Edit & Minimal-Context Contract
   14: - **Incremental Edits Only**: Apply surgical edits to existing TypeScript, React, Prisma, and script files. Never output or rewrite full files, and never repeat untouched functions or imports.
   15: - **`SEARCH / REPLACE` Output Format**: When proposing code edits in chat or CLI responses, use exact `SEARCH / REPLACE` blocks with 2-3 unchanged anchor lines above and below:
   16:   ```text
   17:   File: src/path/to/file.ts
   18:   <<<<<<< SEARCH
   19:   [exact existing lines with 2-3 unchanged anchor lines]
   20:   =======
   21:   [exact replacement lines — complete, zero placeholders]
   22:   >>>>>>> REPLACE
   23:   ```
   24: - **Zero Placeholders**: Never emit `// ... existing code ...`, `/* unchanged */`, or truncated blocks inside `SEARCH` or `REPLACE`.
   25: - **Minimal Input Context (Keep Prompts Small)**:
   26:   - Compiler or runtime error at line `N`: `nl -ba src/path/to/file.ts | sed -n '45,85p'` + error output
   27:   - Bug in a specific function: `grep -n -C 12 "functionName" src/path/to/file.ts`
   28:   - Reviewing recent edits: `git diff` (or `git diff -U5`)
   29:   - Multi-turn session on 1-2 files: share the target file once on Turn 1, then exchange `SEARCH / REPLACE` blocks only
   30: - **Verification Command**: End every code change by running (or instructing to run) `npm run check`.
   31: 
   32: ## Project Reference & Verification Gates
   33: - Preserve the `<!-- BEGIN:nextjs-agent-rules --> ... <!-- END:nextjs-agent-rules -->` block above so `next dev` does not recreate uncommitted diffs.
   34: - Follow `CLAUDE.md` for all hard invariants: Role-First Canvas Search Gate, `community.instructure.com` Tavily domain lock, Vercel AI SDK v7 (`inputSchema`, `stopWhen: isStepCount(5)`, `convertToModelMessages`), Prisma ORM v7 (`prisma.config.ts` + `PrismaPg`), Pendo governance (`auditEventProperties`), and redacted 4-domain logging (`logs/{nodejs,prisma,chat,pendo}/`).
   35: - Keep `ROBO_dir_structure.txt` synced whenever files are added or removed, never commit `.env.local` or runtime log payloads, and validate changes with `npm run check`.
```

### `CHANGELOG.md` (3532 bytes, 29 lines)
```markdown
    1: # Canvas AI Assistant (Robo_Panda) — Changelog
    2: 
    3: ## [1.0.4] — 2026-12-11
    4: ### Changed
    5: - Automated pre-commit version bump covering `README.md`, `scripts/db-snapshot.ts`, `scripts/robo_preflight`, `scripts/verify-robo-e2e.ts`.
    6: 
    7: ## [1.0.3] — 2026-12-11
    8: ### Changed
    9: - Automated pre-commit version bump covering `scripts/doctor.mjs`, `scripts/ensure-deps.mjs`, `scripts/verify-robo-e2e.ts`.
   10: 
   11: ## [1.0.2] — 2026-12-11
   12: ### Changed
   13: - Automated pre-commit version bump covering `.githooks/pre-commit`, `.gitignore`, `scripts/bump_version.py`, `scripts/doctor.mjs`, `scripts/verify-robo-e2e.ts`.
   14: 
   15: ## [1.0.1] — 2026-12-10
   16: ### Added
   17: - **Multi-Service Structured Logging (`logs/nodejs/`, `logs/prisma/`, `logs/chat/`, `logs/pendo/` & `src/lib/server/logger.ts`):** Added secret-redacted per-service logs covering Next.js runtime/API events, Prisma Studio & Prisma ORM `$on('query'|'warn'|'error')` SQL telemetry, Cloud Gemini 7-model failover & tool-call transcripts, and Pendo-Spec dirty-data governance audits.
   18: - **Dual-Service Host Launcher (`~/Documents/robo_preflight`):** Automates starting and stopping `npm run dev` (`:3000`) alongside `npx prisma studio` (`:5555`) with zero VRAM side effects, archiving each service's logs into `logs/nodejs/` and `logs/prisma/`.
   19: - **Starter-Blueprint Completeness (`VERSION.txt`, `ROBO_dir_structure.txt`, `CLAUDE.md`, `.env.example`, `/api/health`, `doctor.mjs`, `verify-robo-e2e.ts`, `replay-chat-log.ts`, `clean-legacy.mjs`):** Added canonical `1.0.1` version sync, root directory map, AI architectural invariants, health probe, zero-cost prerequisites doctor (`npm run doctor`), deterministic offline E2E verifier (`npm run verify`), offline chat tool-call replay (`npm run replay`), and unified `npm run check`.
   20: 
   21: ### Fixed
   22: - **Canonical Prisma v7 CLI Configuration (`prisma.config.ts`):** Replaced misnamed `prisma7.config.ts` with root `prisma.config.ts` loading `.env.local` and `.env` so `npx prisma studio`, `npx prisma db push`, and `npx prisma generate` run without manual `--config` flags.
   23: - **AI SDK v7 Tool Schema & Localization Bugs (`src/lib/server/ai-tools.ts`, `src/lib/server/tavily.ts`):** Migrated tools from legacy `parameters:` to AI SDK v7 `inputSchema:`, removed escaped `\${userRole}` / `\${errorMessage}` template literals, restored the commented-out `else` URL-localization branch for non-`/en/` Instructure URLs, and lazy-initialized `@tavily/core` so offline builds/tests never fail when `TAVILY_API_KEY` is unset.
   24: - **Repository Restructuring & Component Consolidation:** Removed the accidental nested `canvas_agent/` duplicate directory, consolidated `src/app/components/*` and `src/components/*` into `src/components/`, deduplicated `/api/scan-qr` onto `decodeQRCode()`, relocated `test-qr.png` to `docs/fixtures/test-qr.png`, and added `!.env.example` to `.gitignore`.
   25: 
   26: ## [1.0.0] — 2026-11-10
   27: ### Added
   28: - **Pendo-Spec 4-Phase Telemetry & Role-Targeted Guidance:** Added PostgreSQL/Prisma v7 models (`PendoAccount`, `PendoVisitor`, `PendoGuideEvent`, `PendoTrackEvent`), browser `window.pendo` SDK shim, `<PendoReleaseBar />` live Instructure release highlights, 90-visitor cohort seeder (`scripts/seed-pendo.ts`), CSV exporter (`/api/pendo/export`), and `/analytics` governance dashboard.
   29: - **Cloud Gemini 7-Model Failover & Canvas Community Search:** Implemented sub-400ms SSE stream probing across 7 Gemini Flash/Lite models (`src/app/api/chat/route.ts`) with domain-locked `community.instructure.com` Tavily search and scannable documentation QR cards.
```

### `CLAUDE.md` (4015 bytes, 39 lines)
```markdown
    1: # Canvas AI Assistant (`Robo_Panda`) — AI Engineering Guide & Invariants
    2: 
    3: ## Incremental Edit & Minimal-Context Contract
    4: - **Incremental Edits Only**: Apply surgical edits to existing TypeScript, React, Prisma, and script files. Never output or rewrite full files, and never repeat untouched functions or imports.
    5: - **`SEARCH / REPLACE` Output Format**: When proposing code edits in chat or CLI responses, use exact `SEARCH / REPLACE` blocks with 2-3 unchanged anchor lines above and below:
    6:   ```text
    7:   File: src/path/to/file.ts
    8:   <<<<<<< SEARCH
    9:   [exact existing lines with 2-3 unchanged anchor lines]
   10:   =======
   11:   [exact replacement lines — complete, zero placeholders]
   12:   >>>>>>> REPLACE
   13:   ```
   14: - **Zero Placeholders**: Never emit `// ... existing code ...`, `/* unchanged */`, or truncated blocks inside `SEARCH` or `REPLACE`.
   15: - **Minimal Input Context (Keep Prompts Small)**:
   16:   - Compiler or runtime error at line `N`: `nl -ba src/path/to/file.ts | sed -n '45,85p'` + error output
   17:   - Bug in a specific function: `grep -n -C 12 "functionName" src/path/to/file.ts`
   18:   - Reviewing recent edits: `git diff` (or `git diff -U5`)
   19:   - Multi-turn session on 1-2 files: share the target file once on Turn 1, then exchange `SEARCH / REPLACE` blocks only
   20: - **Verification Command**: End every code change by running (or instructing to run) `npm run check`.
   21: 
   22: ## Project Identity & Execution Model
   23: - **Canonical Path:** `/Users/jose/Documents/Git/canvas-ai-assistant`
   24: - **Host Launcher:** `~/Documents/robo_preflight` (launches `npm run dev` on `:3000` and `npx prisma studio` on `:5555`)
   25: - **Inference Mode:** **100% Cloud AI** (`@ai-sdk/google` 7-model Gemini quota/failover chain). This project NEVER uses local LLMs (Ollama / LM Studio) and NEVER modifies macOS wired GPU VRAM.
   26: 
   27: ## Hard Architectural Invariants (Never Regress)
   28: 1. **Role-First Canvas Search Gate (`src/app/api/chat/route.ts`):** The assistant MUST confirm whether the user is a `student`, `teacher`, or `admin` before calling `search_canvas`, and must never leak Admin/Teacher steps to Students.
   29: 2. **Hard Domain Guardrail (`src/lib/server/tavily.ts`):** `tavilySearch()` MUST remain restricted to `includeDomains: ['community.instructure.com']` and lazy-initialized so builds and offline verification succeed without live API keys.
   30: 3. **Vercel AI SDK v7 Contracts (`src/lib/server/ai-tools.ts`, `src/app/api/chat/route.ts`):**
   31:    - Tools MUST use `inputSchema: z.object(...)` (never legacy `parameters:`), `stopWhen: isStepCount(5)` (never `maxSteps`), and `await convertToModelMessages(messages)` before `streamText()`.
   32:    - `generate_doc_link` localizes URLs across `['en', 'es', 'pt', 'fr', 'de', 'it', 'zh', 'no']` via `localizeCanvasDocUrl()` and returns a PNG QR Data URL.
   33: 4. **Prisma ORM v7 + PostgreSQL Driver Adapter (`prisma.config.ts`, `prisma/schema.prisma`, `src/lib/server/db.ts`):**
   34:    - `prisma/schema.prisma` omits `url = env(...)` (Prisma v7 requirement); CLI connection config lives in root `prisma.config.ts` (loading `.env.local` then `.env`), and runtime queries use `@prisma/adapter-pg` (`PrismaPg`).
   35:    - Scripts importing `src/lib/server/db.ts` (`server-only`) run via `npx tsx --conditions=react-server ...`.
   36: 5. **Pendo-Spec Governance (`src/lib/pendo-governance.ts`, `src/app/api/pendo/route.ts`):** Incoming `track` event property keys must be audited against `PENDO_PROP_REGEX` (`/^[a-zA-Z_][a-zA-Z0-9_]{0,31}$/`), flagging reserved `"error"` keys and `__` prefixes/suffixes as `isDirtyData: true`.
   37: 6. **Multi-Service Structured Logging & Release Hygiene (`src/lib/server/logger.ts`, `ROBO_dir_structure.txt`, `VERSION.txt`):**
   38:    - Node.js logs belong in `logs/nodejs/`, Prisma Studio & SQL query logs in `logs/prisma/`, Cloud AI chat transcripts in `logs/chat/`, and Pendo governance logs in `logs/pendo/` — all passed through `redactSecrets()`.
   39:    - Keep `VERSION.txt`, `public/VERSION.txt`, `package.json`, `CHANGELOG.md`, and `ROBO_dir_structure.txt` synchronized on every release, and verify with `npm run check`.
```

### `eslint.config.mjs` (465 bytes, 18 lines)
```js
    1: import { defineConfig, globalIgnores } from "eslint/config";
    2: import nextVitals from "eslint-config-next/core-web-vitals";
    3: import nextTs from "eslint-config-next/typescript";
    4: 
    5: const eslintConfig = defineConfig([
    6:   ...nextVitals,
    7:   ...nextTs,
    8:   // Override default ignores of eslint-config-next.
    9:   globalIgnores([
   10:     // Default ignores of eslint-config-next:
   11:     ".next/**",
   12:     "out/**",
   13:     "build/**",
   14:     "next-env.d.ts",
   15:   ]),
   16: ]);
   17: 
   18: export default eslintConfig;
```

### `postcss.config.mjs` (167 bytes, 9 lines)
```js
    1: /** @type {import('postcss-load-config').Config} */
    2: const config = {
    3:   plugins: {
    4:     "@tailwindcss/postcss": {},
    5:     autoprefixer: {},
    6:   },
    7: };
    8: 
    9: export default config;
```

### `skills-lock.json` (2672 bytes, 71 lines)
```json
    1: {
    2:   "version": 1,
    3:   "skills": {
    4:     "prisma-cli": {
    5:       "source": "prisma/skills",
    6:       "sourceType": "github",
    7:       "skillPath": "prisma-cli/SKILL.md",
    8:       "computedHash": "aaec1e0169bb8ae74b0e3c4b39a4ed00cef79741df42fb9c93771736fccf378f"
    9:     },
   10:     "prisma-client-api": {
   11:       "source": "prisma/skills",
   12:       "sourceType": "github",
   13:       "skillPath": "prisma-client-api/SKILL.md",
   14:       "computedHash": "cbbabff961c8e16b2d59f8c1ffb4e7e20be52154e778ab95121e0211d6d09969"
   15:     },
   16:     "prisma-compute": {
   17:       "source": "prisma/skills",
   18:       "sourceType": "github",
   19:       "skillPath": "prisma-compute/SKILL.md",
   20:       "computedHash": "cabeeb82b7e1287f34eaceb36e5a33aef09519e7958d77998e736774704c978b"
   21:     },
   22:     "prisma-database-setup": {
   23:       "source": "prisma/skills",
   24:       "sourceType": "github",
   25:       "skillPath": "prisma-database-setup/SKILL.md",
   26:       "computedHash": "0e11bb75ddfba8c6ee3dd776742699f7fe993d530497273232f1ffac80025e15"
   27:     },
   28:     "prisma-driver-adapter-implementation": {
   29:       "source": "prisma/skills",
   30:       "sourceType": "github",
   31:       "skillPath": "prisma-driver-adapter-implementation/SKILL.md",
   32:       "computedHash": "cc487f1bf36f616ddb3a9478b3527d288dd706d77a9e5dbee9af52dca1eee8e4"
   33:     },
   34:     "prisma-mongodb-upgrade": {
   35:       "source": "prisma/skills",
   36:       "sourceType": "github",
   37:       "skillPath": "prisma-mongodb-upgrade/SKILL.md",
   38:       "computedHash": "7496b8a66a2ed10cf5a530c838edeadf299f1ba16baa7513910bdc7264b4648f"
   39:     },
   40:     "prisma-orm-setup": {
   41:       "source": "prisma/skills",
   42:       "sourceType": "github",
   43:       "skillPath": "prisma-orm-setup/SKILL.md",
   44:       "computedHash": "643210c92e79d080e8edb7fb7c13d939faa016f346c52bb54ee41796894d5e9e"
   45:     },
   46:     "prisma-postgres": {
   47:       "source": "prisma/skills",
   48:       "sourceType": "github",
   49:       "skillPath": "prisma-postgres/SKILL.md",
   50:       "computedHash": "d1622693b450df943ad90194efd2e95637d73aec0edf7e03b1ad17648d29c93b"
   51:     },
   52:     "prisma-postgres-setup": {
   53:       "source": "prisma/skills",
   54:       "sourceType": "github",
   55:       "skillPath": "prisma-postgres-setup/SKILL.md",
   56:       "computedHash": "4adedf139eb72d6b5b3667024c50a10e1815cda4b6a6e475e3c5633bdf2694f1"
   57:     },
   58:     "prisma-postgres-upgrade": {
   59:       "source": "prisma/skills",
   60:       "sourceType": "github",
   61:       "skillPath": "prisma-postgres-upgrade/SKILL.md",
   62:       "computedHash": "c96f63fb78ee8580c041543ec37e78043a942d6d6f1a28627326faaab3c11ed3"
   63:     },
   64:     "prisma-upgrade-v7": {
   65:       "source": "prisma/skills",
   66:       "sourceType": "github",
   67:       "skillPath": "prisma-upgrade-v7/SKILL.md",
   68:       "computedHash": "9a65f02d4ae2f3d1e81efb6be888f33a083b1c06d866ff5f762cc30786e4c8ce"
   69:     }
   70:   }
   71: }
```

### `tailwind.config.ts` (294 bytes, 14 lines)
```ts
    1: import type { Config } from "tailwindcss";
    2: 
    3: const config: Config = {
    4:   content: [
    5:     "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    6:     "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    7:     "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    8:   ],
    9:   theme: {
   10:     extend: {},
   11:   },
   12:   plugins: [],
   13: };
   14: export default config;
```

