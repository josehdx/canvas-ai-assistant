#!/usr/bin/env node
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const root = process.cwd();
let failures = 0;
let warnings = 0;

const pass = (m) => console.log(`  [OK]   ${m}`);
const info = (m) => console.log(`  [INFO] ${m}`);
const warn = (m) => {
  warnings++;
  console.log(`  [WARN] ${m}`);
};
const fail = (m) => {
  failures++;
  console.error(`  [FAIL] ${m}`);
};

function parseDotEnv(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  for (const raw of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const ln = raw.trim();
    if (!ln || ln.startsWith('#')) continue;
    const m = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(ln);
    if (!m) continue;
    const v = m[2].trim().replace(/^['"]|['"]$/g, '').trim();
    if (v) out[m[1]] = v;
  }
  return out;
}

async function probeUrl(url, timeoutMs = 1200) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return res.ok;
  } catch {
    return false;
  }
}

async function main() {
  const verPath = path.join(root, 'VERSION.txt');
  const pubVerPath = path.join(root, 'public', 'VERSION.txt');
  const pkgPath = path.join(root, 'package.json');
  const ver = fs.existsSync(verPath) ? fs.readFileSync(verPath, 'utf8').trim() : 'missing';

  console.log('============================================================');
  console.log(`[Robo_Panda / Canvas AI Assistant Doctor — v${ver}] (Cloud AI, 0 API Cost)`);
  console.log('============================================================');

  // 1. Node.js 20+
  const major = Number(process.versions.node.split('.')[0] || 0);
  if (major >= 20) {
    pass(`Node.js runtime: v${process.versions.node} (>= 20 required)`);
  } else {
    fail(`Node.js v${process.versions.node} detected; Node.js 20+ required`);
  }

  // 2. Version Sync (VERSION.txt == public/VERSION.txt == package.json == package-lock.json) & Hook
  const lockPath = path.join(root, 'package-lock.json');
  if (fs.existsSync(pkgPath) && fs.existsSync(pubVerPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const pubVer = fs.readFileSync(pubVerPath, 'utf8').trim();
    const lockOk =
      !fs.existsSync(lockPath) ||
      (() => {
        const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
        return lock.version === ver && lock.packages?.['']?.version === ver;
      })();
    if (pkg.version === ver && pubVer === ver && lockOk) {
      pass(`Version sync verified: VERSION.txt == public/VERSION.txt == package.json == package-lock.json (${ver})`);
    } else {
      fail(`Version mismatch: VERSION.txt=${ver}, public/VERSION.txt=${pubVer}, package.json=${pkg.version}`);
    }
  } else {
    fail('Missing package.json or public/VERSION.txt');
  }

  const bumpScriptPath = path.join(root, 'scripts', 'bump_version.py');
  const preCommitPath = path.join(root, '.githooks', 'pre-commit');
  if (fs.existsSync(bumpScriptPath) && fs.existsSync(preCommitPath)) {
    if (fs.existsSync(path.join(root, '.git'))) {
      try {
        const hooksPath = execFileSync('git', ['-C', root, 'config', '--get', 'core.hooksPath'], {
          encoding: 'utf8',
        }).trim();
        if (hooksPath === '.githooks') {
          pass('Auto-version pre-commit hook active (core.hooksPath=.githooks)');
        } else {
          warn('Git pre-commit hook not active yet (run: npm run bump:hook)');
        }
      } catch {
        warn('Git pre-commit hook not active yet (run: npm run bump:hook)');
      }
    } else {
      pass('Auto-version scripts present (scripts/bump_version.py, .githooks/pre-commit)');
    }
  } else {
    warn('Missing scripts/bump_version.py or .githooks/pre-commit');
  }

  const ensureDepsPath = path.join(root, 'scripts', 'ensure-deps.mjs');
  if (fs.existsSync(ensureDepsPath)) {
    try {
      execFileSync(process.execPath, [ensureDepsPath, '--check'], { cwd: root, stdio: 'pipe' });
      pass('Required dependencies & Prisma client verified (scripts/ensure-deps.mjs)');
    } catch {
      fail('Dependencies or Prisma client missing/out of sync (run: npm run deps:sync)');
    }
  } else {
    warn('Missing scripts/ensure-deps.mjs');
  }

  // 3. Required Root Blueprint & Prisma v7 Files
  for (const reqFile of [
    'ROBO_dir_structure.txt',
    'CHANGELOG.md',
    'CLAUDE.md',
    'README.md',
    '.env.example',
    'prisma.config.ts',
    path.join('prisma', 'schema.prisma'),
  ]) {
    if (fs.existsSync(path.join(root, reqFile))) {
      pass(`Required file present: ${reqFile}`);
    } else {
      fail(`Missing required file: ${reqFile}`);
    }
  }

  for (const legacy of ['canvas_agent', 'prisma7.config.ts', path.join('src', 'app', 'components')]) {
    if (fs.existsSync(path.join(root, legacy))) {
      warn(`Legacy path still on disk: ${legacy} (run 'npm run clean:legacy' to remove)`);
    }
  }

  // 4. Multi-Service Log Folders (`logs/{nodejs,prisma,chat,pendo}`)
  for (const domain of ['nodejs', 'prisma', 'chat', 'pendo']) {
    const dir = path.join(root, 'logs', domain, 'runs');
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.W_OK);
      pass(`Service log directory writable: logs/${domain}/`);
    } catch (err) {
      fail(`Cannot write to logs/${domain}/: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 5. Cloud AI & Database Environment Keys (Masked)
  const mergedEnv = {
    ...parseDotEnv(path.join(root, '.env')),
    ...parseDotEnv(path.join(root, '.env.local')),
    ...process.env,
  };
  for (const [label, key, required] of [
    ['Google Gemini Cloud AI', 'GOOGLE_GENERATIVE_AI_API_KEY', true],
    ['Tavily Canvas Search', 'TAVILY_API_KEY', true],
    ['PostgreSQL / Neon (Prisma)', 'DATABASE_URL', true],
    ['RevenueCat Webhook', 'REVENUECAT_API_KEY', false],
  ]) {
    const present = Boolean((mergedEnv[key] || '').trim());
    if (present) {
      pass(`Configured key detected: ${key} (${label})`);
    } else if (required) {
      warn(`Missing ${key} in .env.local / .env (required at runtime for ${label})`);
    } else {
      info(`Optional key unset: ${key} (${label})`);
    }
  }

  // 6. Live Local Service Port Probes (:3000 Next.js & :5555 Prisma Studio)
  if (await probeUrl('http://127.0.0.1:3000/api/health')) {
    pass('Next.js service reachable on http://localhost:3000 (/api/health OK)');
  } else {
    info('Next.js (:3000) is not currently running');
  }
  if (await probeUrl('http://127.0.0.1:5555')) {
    pass('Prisma Studio service reachable on http://localhost:5555');
  } else {
    info('Prisma Studio (:5555) is not currently running');
  }

  console.log('------------------------------------------------------------');
  if (failures > 0) {
    console.error(`[DOCTOR RESULT] FAILED (${failures} critical issue(s), ${warnings} warning(s)).`);
    process.exit(1);
  }
  console.log(`[DOCTOR RESULT] READY (0 critical issues, ${warnings} warning(s)).`);
  console.log('============================================================');
}

main();
