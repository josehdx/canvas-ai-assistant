import fs from 'fs';
import path from 'path';
import { config as loadDotenv } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Load .env.local first (Next.js convention), then fall back to .env
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(process.cwd(), envFile);
  if (fs.existsSync(fullPath)) {
    loadDotenv({ path: fullPath, override: false });
  }
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'npx tsx --conditions=react-server scripts/seed-pendo.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? '',
  },
});
