#!/usr/bin/env node
import { execFileSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const args = new Set(process.argv.slice(2));
const checkOnly = args.has('--check');
const forceInstall = args.has('--force');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function inspectDeps() {
  const npmIssues = [];
  const prismaIssues = [];
  const pkgPath = path.join(root, 'package.json');
  const lockPath = path.join(root, 'package-lock.json');
  const nmDir = path.join(root, 'node_modules');
  const schemaPath = path.join(root, 'prisma', 'schema.prisma');
  const stampPath = path.join(nmDir, '.prisma-schema.sha256');

  if (!fs.existsSync(pkgPath)) {
    return { ok: false, npmIssues: ['Missing package.json'], prismaIssues: [], checkedCount: 0 };
  }
  const pkg = readJson(pkgPath);
  const lock = fs.existsSync(lockPath) ? readJson(lockPath) : null;
  const declared = {
    ...(pkg.dependencies || {}),
    ...(pkg.devDependencies || {}),
  };
  const pkgNames = Object.keys(declared);

  if (!fs.existsSync(nmDir)) {
    return { ok: false, npmIssues: ['node_modules/ directory is missing'], prismaIssues: ['Prisma client not generated'], checkedCount: pkgNames.length };
  }

  for (const binName of ['tsc', 'next', 'prisma']) {
    const binPath = path.join(nmDir, '.bin', binName);
    if (!fs.existsSync(binPath)) {
      npmIssues.push(`Missing CLI binary: node_modules/.bin/${binName}`);
    }
  }

  const lockPackages = lock && typeof lock.packages === 'object' ? lock.packages : null;
  for (const name of pkgNames) {
    const installedPkgPath = path.join(nmDir, ...name.split('/'), 'package.json');
    if (!fs.existsSync(installedPkgPath)) {
      npmIssues.push(`Missing package: ${name}`);
      continue;
    }
    if (lockPackages) {
      const lockedEntry = lockPackages[`node_modules/${name}`];
      if (lockedEntry && typeof lockedEntry.version === 'string') {
        const installed = readJson(installedPkgPath);
        if (installed.version !== lockedEntry.version) {
          npmIssues.push(`Version drift for ${name}: installed=${installed.version}, locked=${lockedEntry.version}`);
        }
      }
    }
  }

  const prismaGenerated =
    fs.existsSync(path.join(nmDir, '.prisma', 'client', 'index.d.ts')) ||
    fs.existsSync(path.join(nmDir, '.prisma', 'client', 'default.d.ts')) ||
    fs.existsSync(path.join(nmDir, '@prisma', 'client', 'index.d.ts'));
  if (!prismaGenerated) {
    prismaIssues.push('Generated Prisma Client missing (run: npx prisma generate)');
  } else if (fs.existsSync(schemaPath) && fs.existsSync(stampPath)) {
    const expectedHash = sha256File(schemaPath);
    const savedHash = fs.readFileSync(stampPath, 'utf8').trim();
    if (expectedHash !== savedHash) {
      prismaIssues.push('prisma/schema.prisma changed since last Prisma Client generation');
    }
  }

  return {
    ok: npmIssues.length === 0 && prismaIssues.length === 0,
    npmIssues,
    prismaIssues,
    checkedCount: pkgNames.length,
  };
}

function main() {
  const schemaPath = path.join(root, 'prisma', 'schema.prisma');
  const stampPath = path.join(root, 'node_modules', '.prisma-schema.sha256');
  const initial = inspectDeps();

  if (initial.ok && !forceInstall) {
    console.log(`[OK] canvas-ai-assistant dependencies & Prisma Client verified (${initial.checkedCount} packages synced with package-lock.json).`);
    return;
  }

  if (checkOnly) {
    console.error('[FAIL] canvas-ai-assistant dependency check failed:');
    for (const issue of [...initial.npmIssues, ...initial.prismaIssues]) {
      console.error(`  - ${issue}`);
    }
    console.error('  Fix: npm run deps:sync');
    process.exit(1);
  }

  let ranNpm = false;
  if (initial.npmIssues.length > 0 || forceInstall) {
    const hasLock = fs.existsSync(path.join(root, 'package-lock.json'));
    const npmCmd = hasLock ? ['ci'] : ['install'];
    console.log(`[SYNC] Running npm ${npmCmd.join(' ')} in canvas-ai-assistant...`);
    execFileSync('npm', npmCmd, { cwd: root, stdio: 'inherit' });
    ranNpm = true;
  }

  if (ranNpm || initial.prismaIssues.length > 0 || forceInstall || !fs.existsSync(stampPath)) {
    console.log('[SYNC] Running npx prisma generate in canvas-ai-assistant...');
    execFileSync('npx', ['prisma', 'generate'], { cwd: root, stdio: 'inherit' });
    if (fs.existsSync(schemaPath) && fs.existsSync(path.join(root, 'node_modules'))) {
      fs.writeFileSync(stampPath, sha256File(schemaPath) + '\n', 'utf8');
    }
  }

  const after = inspectDeps();
  if (!after.ok) {
    console.error('[FAIL] Dependencies or Prisma Client still invalid after sync:');
    for (const issue of [...after.npmIssues, ...after.prismaIssues]) {
      console.error(`  - ${issue}`);
    }
    process.exit(1);
  }
  console.log(`[OK] canvas-ai-assistant dependencies & Prisma Client installed & verified (${after.checkedCount} packages).`);
}

main();
