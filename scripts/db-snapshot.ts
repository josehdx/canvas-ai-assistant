import fs from 'fs';
import os from 'os';
import path from 'path';
import { config as loadDotenv } from 'dotenv';
import { readAppReleaseVersion, redactSecrets } from '../src/lib/server/logger';

interface SnapshotCounts {
  users: number;
  pendoAccounts: number;
  pendoVisitors: number;
  pendoGuideEvents: number;
  pendoTrackEvents: number;
  dirtyTrackEvents: number;
}

interface PrismaSnapshotPayload {
  version: string;
  timestamp: string;
  databaseTarget: string;
  rowLimitPerTable: number;
  counts: SnapshotCounts;
  tables: {
    User: Array<Record<string, unknown>>;
    PendoAccount: Array<Record<string, unknown>>;
    PendoVisitor: Array<Record<string, unknown>>;
    PendoGuideEvent: Array<Record<string, unknown>>;
    PendoTrackEvent: Array<Record<string, unknown>>;
  };
}

interface PendoSnapshotPayload {
  version: string;
  timestamp: string;
  counts: {
    pendoAccounts: number;
    pendoVisitors: number;
    pendoGuideEvents: number;
    pendoTrackEvents: number;
    dirtyTrackEvents: number;
  };
  guideBreakdown: Record<string, Record<string, number>>;
  tables: {
    PendoAccount: Array<Record<string, unknown>>;
    PendoVisitor: Array<Record<string, unknown>>;
    PendoGuideEvent: Array<Record<string, unknown>>;
    PendoTrackEvent: Array<Record<string, unknown>>;
    DirtyTrackEvents: Array<Record<string, unknown>>;
  };
}

function loadEnvFiles(root: string): void {
  for (const envFile of ['.env.local', '.env']) {
    const fullPath = path.join(root, envFile);
    if (fs.existsSync(fullPath)) {
      loadDotenv({ path: fullPath, override: false });
    }
  }
}

function formatCompactTimestamp(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_` +
    `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  );
}

function sanitizeDatabaseTarget(rawUrl: string | undefined): string {
  if (!rawUrl || !rawUrl.trim()) return 'unconfigured';
  try {
    const parsed = new URL(rawUrl.trim());
    const dbName = parsed.pathname.replace(/^\//, '') || 'default';
    const portPart = parsed.port ? `:${parsed.port}` : '';
    return `${parsed.protocol}//${parsed.hostname}${portPart}/${dbName}`;
  } catch {
    return String(redactSecrets(rawUrl.trim()));
  }
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const raw =
    value instanceof Date
      ? value.toISOString()
      : typeof value === 'object'
        ? JSON.stringify(value)
        : String(value);
  const compact = raw.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');
  return compact.length > 90 ? `${compact.slice(0, 87)}~` : compact;
}

function renderMarkdownTable(
  title: string,
  rows: Array<Record<string, unknown>>,
  totalCount: number,
  columns: string[],
  limit: number
): string {
  const shown = rows.slice(0, limit);
  const lines: string[] = [`## ${title} (${shown.length} shown of ${totalCount} total)`, ''];
  if (shown.length === 0) {
    lines.push('_No rows stored._', '');
    return lines.join('\n');
  }
  lines.push(`| ${columns.join(' | ')} |`);
  lines.push(`| ${columns.map(() => ':---').join(' | ')} |`);
  for (const row of shown) {
    lines.push(`| ${columns.map((col) => formatCell(row[col])).join(' | ')} |`);
  }
  lines.push('');
  return lines.join('\n');
}

function buildGuideBreakdown(
  guideEvents: Array<Record<string, unknown>>
): Record<string, Record<string, number>> {
  const out: Record<string, Record<string, number>> = {};
  for (const ev of guideEvents) {
    const gid = String(ev.guideId ?? 'unknown');
    const status = String(ev.status ?? 'unknown');
    if (!out[gid]) out[gid] = {};
    out[gid][status] = (out[gid][status] ?? 0) + 1;
  }
  return out;
}

function renderPrismaMarkdown(snap: PrismaSnapshotPayload, limit: number): string {
  const lines: string[] = [
    `# Prisma Database Snapshot (v${snap.version})`,
    '',
    `- **Captured:** ${snap.timestamp}`,
    `- **Database Target:** \`${snap.databaseTarget}\``,
    `- **Row Counts:** User=${snap.counts.users}, PendoAccount=${snap.counts.pendoAccounts}, PendoVisitor=${snap.counts.pendoVisitors}, PendoGuideEvent=${snap.counts.pendoGuideEvents}, PendoTrackEvent=${snap.counts.pendoTrackEvents} (Dirty=${snap.counts.dirtyTrackEvents})`,
    '',
    renderMarkdownTable('User', snap.tables.User, snap.counts.users, ['id', 'email', 'subscriptionStatus', 'tokensRemaining', 'createdAt'], limit),
    renderMarkdownTable('PendoAccount', snap.tables.PendoAccount, snap.counts.pendoAccounts, ['id', 'name', 'planLevel', 'createdAt'], limit),
    renderMarkdownTable('PendoVisitor', snap.tables.PendoVisitor, snap.counts.pendoVisitors, ['id', 'role', 'language', 'accountId', 'lastVisit'], limit),
    renderMarkdownTable('PendoGuideEvent', snap.tables.PendoGuideEvent, snap.counts.pendoGuideEvents, ['id', 'guideId', 'visitorId', 'accountId', 'status', 'stepNumber', 'timeOnGuideMs', 'pollResponse', 'timestamp'], limit),
    renderMarkdownTable('PendoTrackEvent', snap.tables.PendoTrackEvent, snap.counts.pendoTrackEvents, ['id', 'eventName', 'visitorId', 'accountId', 'isDirtyData', 'validationNote', 'properties', 'timestamp'], limit),
  ];
  return lines.join('\n').trimEnd() + '\n';
}

function renderPendoMarkdown(snap: PendoSnapshotPayload, limit: number): string {
  const lines: string[] = [
    `# Pendo Telemetry & Governance Snapshot (v${snap.version})`,
    '',
    `- **Captured:** ${snap.timestamp}`,
    `- **Counts:** Accounts=${snap.counts.pendoAccounts}, Visitors=${snap.counts.pendoVisitors}, GuideEvents=${snap.counts.pendoGuideEvents}, TrackEvents=${snap.counts.pendoTrackEvents}, DirtyEvents=${snap.counts.dirtyTrackEvents}`,
    '',
    '## Guide Status Breakdown',
    '',
  ];
  const guideEntries = Object.entries(snap.guideBreakdown);
  if (guideEntries.length === 0) {
    lines.push('_No guide events recorded._', '');
  } else {
    lines.push('| Guide ID | Status Breakdown |');
    lines.push('| :--- | :--- |');
    for (const [gid, statuses] of guideEntries) {
      const summary = Object.entries(statuses)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ');
      lines.push(`| ${formatCell(gid)} | ${formatCell(summary)} |`);
    }
    lines.push('');
  }
  lines.push(
    renderMarkdownTable('Dirty Data Governance Audit', snap.tables.DirtyTrackEvents, snap.counts.dirtyTrackEvents, ['id', 'eventName', 'visitorId', 'accountId', 'validationNote', 'properties', 'timestamp'], limit),
    renderMarkdownTable('PendoAccount', snap.tables.PendoAccount, snap.counts.pendoAccounts, ['id', 'name', 'planLevel', 'createdAt'], limit),
    renderMarkdownTable('PendoVisitor', snap.tables.PendoVisitor, snap.counts.pendoVisitors, ['id', 'role', 'language', 'accountId', 'lastVisit'], limit),
    renderMarkdownTable('PendoGuideEvent', snap.tables.PendoGuideEvent, snap.counts.pendoGuideEvents, ['id', 'guideId', 'visitorId', 'accountId', 'status', 'timeOnGuideMs', 'pollResponse', 'timestamp'], limit),
    renderMarkdownTable('PendoTrackEvent', snap.tables.PendoTrackEvent, snap.counts.pendoTrackEvents, ['id', 'eventName', 'visitorId', 'accountId', 'isDirtyData', 'validationNote', 'timestamp'], limit)
  );
  return lines.join('\n').trimEnd() + '\n';
}

function writeSnapshotsToDisk(
  baseDir: string,
  prismaSnap: PrismaSnapshotPayload,
  pendoSnap: PendoSnapshotPayload,
  limit: number,
  now = new Date()
): {
  prismaLatestJson: string;
  prismaLatestMd: string;
  prismaRunJson: string;
  prismaRunMd: string;
  pendoLatestJson: string;
  pendoLatestMd: string;
  pendoRunJson: string;
  pendoRunMd: string;
  prismaMd: string;
} {
  const ts = formatCompactTimestamp(now);
  const prismaDir = path.join(baseDir, 'logs', 'prisma');
  const prismaRunsDir = path.join(prismaDir, 'runs');
  const pendoDir = path.join(baseDir, 'logs', 'pendo');
  const pendoRunsDir = path.join(pendoDir, 'runs');
  fs.mkdirSync(prismaRunsDir, { recursive: true });
  fs.mkdirSync(pendoRunsDir, { recursive: true });

  const safePrisma = redactSecrets(prismaSnap) as PrismaSnapshotPayload;
  const safePendo = redactSecrets(pendoSnap) as PendoSnapshotPayload;
  const prismaJson = JSON.stringify(safePrisma, null, 2) + '\n';
  const pendoJson = JSON.stringify(safePendo, null, 2) + '\n';
  const prismaMd = renderPrismaMarkdown(safePrisma, limit);
  const pendoMd = renderPendoMarkdown(safePendo, limit);

  const prismaLatestJson = path.join(prismaDir, 'db_snapshot_latest.json');
  const prismaLatestMd = path.join(prismaDir, 'db_snapshot_latest.md');
  const prismaRunJson = path.join(prismaRunsDir, `db_snapshot_${ts}.json`);
  const prismaRunMd = path.join(prismaRunsDir, `db_snapshot_${ts}.md`);

  const pendoLatestJson = path.join(pendoDir, 'pendo_snapshot_latest.json');
  const pendoLatestMd = path.join(pendoDir, 'pendo_snapshot_latest.md');
  const pendoRunJson = path.join(pendoRunsDir, `pendo_snapshot_${ts}.json`);
  const pendoRunMd = path.join(pendoRunsDir, `pendo_snapshot_${ts}.md`);

  fs.writeFileSync(prismaLatestJson, prismaJson, 'utf8');
  fs.writeFileSync(prismaLatestMd, prismaMd, 'utf8');
  fs.writeFileSync(prismaRunJson, prismaJson, 'utf8');
  fs.writeFileSync(prismaRunMd, prismaMd, 'utf8');

  fs.writeFileSync(pendoLatestJson, pendoJson, 'utf8');
  fs.writeFileSync(pendoLatestMd, pendoMd, 'utf8');
  fs.writeFileSync(pendoRunJson, pendoJson, 'utf8');
  fs.writeFileSync(pendoRunMd, pendoMd, 'utf8');

  return {
    prismaLatestJson,
    prismaLatestMd,
    prismaRunJson,
    prismaRunMd,
    pendoLatestJson,
    pendoLatestMd,
    pendoRunJson,
    pendoRunMd,
    prismaMd,
  };
}

function runSelfTest(): void {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'robo_db_snapshot_selftest_'));
  try {
    const now = new Date('2026-12-11T12:00:00.000Z');
    const sanitized = sanitizeDatabaseTarget(
      'postgresql://neondb_owner:SuperSecretPass@ep-test.aws.neon.tech:5432/neondb?sslmode=require'
    );
    if (sanitized.includes('SuperSecretPass') || !sanitized.includes('ep-test.aws.neon.tech:5432/neondb')) {
      throw new Error(`Unexpected sanitized target: ${sanitized}`);
    }
    const guideRows: Array<Record<string, unknown>> = [
      {
        id: 'ge_1',
        guideId: 'guide_rubric_v2_chips',
        visitorId: 'vis_instructor_1',
        accountId: 'acct_uni_leeds',
        status: 'Action_Taken',
        stepNumber: 1,
        timeOnGuideMs: 5900,
        pollResponse: 'Resolved: Yes',
        timestamp: now.toISOString(),
      },
    ];
    const dirtyRows: Array<Record<string, unknown>> = [
      {
        id: 'te_1',
        eventName: 'PandaBotClick',
        visitorId: 'vis_instructor_20',
        accountId: 'acct_uni_leeds',
        properties: { '1st_query': 'rubric', apiKey: 'should-redact' },
        isDirtyData: true,
        validationNote: 'Invalid schema format',
        timestamp: now.toISOString(),
      },
    ];
    const prismaSnap: PrismaSnapshotPayload = {
      version: readAppReleaseVersion(),
      timestamp: now.toISOString(),
      databaseTarget: sanitized,
      rowLimitPerTable: 5000,
      counts: {
        users: 1,
        pendoAccounts: 1,
        pendoVisitors: 1,
        pendoGuideEvents: 1,
        pendoTrackEvents: 1,
        dirtyTrackEvents: 1,
      },
      tables: {
        User: [{ id: 'u_1', email: 'test@example.edu', subscriptionStatus: 'pro', tokensRemaining: 50, createdAt: now.toISOString() }],
        PendoAccount: [{ id: 'acct_uni_leeds', name: 'University of Leeds', planLevel: 'Canvas_Next', createdAt: now.toISOString() }],
        PendoVisitor: [{ id: 'vis_instructor_1', role: 'Instructor', language: 'en', accountId: 'acct_uni_leeds', lastVisit: now.toISOString() }],
        PendoGuideEvent: guideRows,
        PendoTrackEvent: dirtyRows,
      },
    };
    const pendoSnap: PendoSnapshotPayload = {
      version: prismaSnap.version,
      timestamp: prismaSnap.timestamp,
      counts: {
        pendoAccounts: 1,
        pendoVisitors: 1,
        pendoGuideEvents: 1,
        pendoTrackEvents: 1,
        dirtyTrackEvents: 1,
      },
      guideBreakdown: buildGuideBreakdown(guideRows),
      tables: {
        PendoAccount: prismaSnap.tables.PendoAccount,
        PendoVisitor: prismaSnap.tables.PendoVisitor,
        PendoGuideEvent: guideRows,
        PendoTrackEvent: dirtyRows,
        DirtyTrackEvents: dirtyRows,
      },
    };
    const saved = writeSnapshotsToDisk(tmpDir, prismaSnap, pendoSnap, 25, now);
    for (const p of [
      saved.prismaLatestJson,
      saved.prismaLatestMd,
      saved.prismaRunJson,
      saved.prismaRunMd,
      saved.pendoLatestJson,
      saved.pendoLatestMd,
      saved.pendoRunJson,
      saved.pendoRunMd,
    ]) {
      if (!fs.existsSync(p)) throw new Error(`Missing snapshot output: ${p}`);
    }
    const rawPendoJson = fs.readFileSync(saved.pendoLatestJson, 'utf8');
    if (rawPendoJson.includes('should-redact') || !rawPendoJson.includes('[REDACTED]')) {
      throw new Error('Expected secret redaction in pendo_snapshot_latest.json');
    }
    console.log('[PASS] scripts/db-snapshot.ts offline self-test passed (logs/prisma/ & logs/pendo/ outputs + redaction verified)');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function parsePositiveIntArg(args: string[], flag: string, fallback: number): number {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return fallback;
  const parsed = Number.parseInt(args[idx + 1], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) {
    runSelfTest();
    return;
  }

  const root = process.cwd();
  loadEnvFiles(root);
  const dbUrl = (process.env.DATABASE_URL || '').trim();
  if (!dbUrl) {
    console.error('[ERROR] DATABASE_URL is not configured in .env.local or .env.');
    process.exit(1);
  }

  const limit = parsePositiveIntArg(args, '--limit', 25);
  const maxRows = parsePositiveIntArg(args, '--max-rows', 5000);
  const printJson = args.includes('--json');

  const { db } = await import('../src/lib/server/db');
  try {
    const [
      userCount,
      accountCount,
      visitorCount,
      guideEventCount,
      trackEventCount,
      dirtyTrackEventCount,
      users,
      pendoAccounts,
      pendoVisitors,
      pendoGuideEvents,
      pendoTrackEvents,
      dirtyTrackEvents,
    ] = await Promise.all([
      db.user.count(),
      db.pendoAccount.count(),
      db.pendoVisitor.count(),
      db.pendoGuideEvent.count(),
      db.pendoTrackEvent.count(),
      db.pendoTrackEvent.count({ where: { isDirtyData: true } }),
      db.user.findMany({ orderBy: { createdAt: 'desc' }, take: maxRows }),
      db.pendoAccount.findMany({ orderBy: { createdAt: 'desc' }, take: maxRows }),
      db.pendoVisitor.findMany({ orderBy: { lastVisit: 'desc' }, take: maxRows }),
      db.pendoGuideEvent.findMany({ orderBy: { timestamp: 'desc' }, take: maxRows }),
      db.pendoTrackEvent.findMany({ orderBy: { timestamp: 'desc' }, take: maxRows }),
      db.pendoTrackEvent.findMany({ where: { isDirtyData: true }, orderBy: { timestamp: 'desc' }, take: maxRows }),
    ]);

    const now = new Date();
    const version = readAppReleaseVersion();
    const prismaSnap: PrismaSnapshotPayload = {
      version,
      timestamp: now.toISOString(),
      databaseTarget: sanitizeDatabaseTarget(dbUrl),
      rowLimitPerTable: maxRows,
      counts: {
        users: userCount,
        pendoAccounts: accountCount,
        pendoVisitors: visitorCount,
        pendoGuideEvents: guideEventCount,
        pendoTrackEvents: trackEventCount,
        dirtyTrackEvents: dirtyTrackEventCount,
      },
      tables: {
        User: users as unknown as Array<Record<string, unknown>>,
        PendoAccount: pendoAccounts as unknown as Array<Record<string, unknown>>,
        PendoVisitor: pendoVisitors as unknown as Array<Record<string, unknown>>,
        PendoGuideEvent: pendoGuideEvents as unknown as Array<Record<string, unknown>>,
        PendoTrackEvent: pendoTrackEvents as unknown as Array<Record<string, unknown>>,
      },
    };

    const pendoSnap: PendoSnapshotPayload = {
      version,
      timestamp: now.toISOString(),
      counts: {
        pendoAccounts: accountCount,
        pendoVisitors: visitorCount,
        pendoGuideEvents: guideEventCount,
        pendoTrackEvents: trackEventCount,
        dirtyTrackEvents: dirtyTrackEventCount,
      },
      guideBreakdown: buildGuideBreakdown(pendoGuideEvents as unknown as Array<Record<string, unknown>>),
      tables: {
        PendoAccount: pendoAccounts as unknown as Array<Record<string, unknown>>,
        PendoVisitor: pendoVisitors as unknown as Array<Record<string, unknown>>,
        PendoGuideEvent: pendoGuideEvents as unknown as Array<Record<string, unknown>>,
        PendoTrackEvent: pendoTrackEvents as unknown as Array<Record<string, unknown>>,
        DirtyTrackEvents: dirtyTrackEvents as unknown as Array<Record<string, unknown>>,
      },
    };

    const saved = writeSnapshotsToDisk(root, prismaSnap, pendoSnap, limit, now);
    if (printJson) {
      console.log(JSON.stringify(redactSecrets(prismaSnap), null, 2));
    } else {
      console.log(saved.prismaMd);
    }
    console.log('[SAVED] Prisma snapshot (JSON):', path.relative(root, saved.prismaLatestJson));
    console.log('[SAVED] Prisma snapshot (MD):  ', path.relative(root, saved.prismaLatestMd));
    console.log('[SAVED] Prisma archive:        ', path.relative(root, saved.prismaRunJson));
    console.log('[SAVED] Pendo snapshot (JSON): ', path.relative(root, saved.pendoLatestJson));
    console.log('[SAVED] Pendo snapshot (MD):   ', path.relative(root, saved.pendoLatestMd));
    console.log('[SAVED] Pendo archive:         ', path.relative(root, saved.pendoRunJson));
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
