#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const quiet = process.argv.includes('--quiet');

const legacyTargets = [
  'canvas_agent',
  'prisma7.config.ts',
  'test-qr.png',
  path.join('src', 'app', 'components'),
];

let removed = 0;
for (const rel of legacyTargets) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) continue;
  fs.rmSync(full, { recursive: true, force: true });
  removed++;
  if (!quiet) {
    console.log(`  [CLEANED] Removed superseded legacy path: ${rel}`);
  }
}

if (!quiet && removed === 0) {
  console.log('  [OK] Workspace already clean (no legacy paths present).');
}
