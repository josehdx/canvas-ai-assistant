import fs from 'fs';
import path from 'path';
import { auditEventProperties } from '../src/lib/pendo-governance';
import {
  createCanvasTools,
  executeGenerateDocLink,
  localizeCanvasDocUrl,
} from '../src/lib/server/ai-tools';
import { redactSecrets } from '../src/lib/server/logger';
import { decodeQRCode } from '../src/lib/server/qr-decoder';
import { generateQRDataURL, generateQRSVG } from '../src/lib/server/qr-encoder';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

async function main() {
  const root = process.cwd();

  // 1. Version & Root Directory Structure Sync
  const ver = fs.readFileSync(path.join(root, 'VERSION.txt'), 'utf8').trim();
  const pubVer = fs.readFileSync(path.join(root, 'public', 'VERSION.txt'), 'utf8').trim();
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as {
    version: string;
  };
  assert(
    ver === pubVer && ver === pkg.version,
    `Version mismatch: VERSION.txt=${ver}, public/VERSION.txt=${pubVer}, package.json=${pkg.version}`
  );

  const dirStruct = fs.readFileSync(path.join(root, 'ROBO_dir_structure.txt'), 'utf8');
  for (const requiredToken of [
    `v${ver}`,
    'VERSION.txt',
    'ROBO_dir_structure.txt',
    'CHANGELOG.md',
    'CLAUDE.md',
    'prisma.config.ts',
    'logs/',
    'nodejs/',
    'prisma/',
    'chat/',
    'pendo/',
    'logger.ts',
    'pendo-governance.ts',
    'doctor.mjs',
    'ensure-deps.mjs',
    'bump_version.py',
    'pre-commit',
    'verify-robo-e2e.ts',
    'replay-chat-log.ts',
    'db-snapshot.ts',
  ]) {
    assert(
      dirStruct.includes(requiredToken),
      `Expected ROBO_dir_structure.txt to document "${requiredToken}"`
    );
  }

  const changelog = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
  assert(
    changelog.includes(`## [${ver}]`),
    `Expected CHANGELOG.md to contain section ## [${ver}]`
  );
  console.log(`[PASS] 1/6 Version (${ver}), CHANGELOG.md, & ROBO_dir_structure.txt sync`);

  // 2. Multi-Service Log Placeholders & `.gitignore` Hygiene
  const gitignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
  assert(
    gitignore.includes('!.env.example') &&
      gitignore.includes('!logs/nodejs/.gitkeep') &&
      gitignore.includes('!logs/prisma/.gitkeep'),
    'Expected .gitignore to keep .env.example and logs/{nodejs,prisma,chat,pendo}/.gitkeep tracked'
  );
  for (const sub of ['nodejs', 'prisma', 'chat', 'pendo']) {
    assert(
      fs.existsSync(path.join(root, 'logs', sub, '.gitkeep')),
      `Missing logs/${sub}/.gitkeep`
    );
  }
  console.log('[PASS] 2/6 Multi-service log structure (nodejs, prisma, chat, pendo) & .gitignore');

  // 3. QR Encoder -> Decoder Roundtrip + Bundled Fixture Verification
  const sampleUrl =
    'https://community.instructure.com/en/kb/articles/660728-how-do-i-add-a-rubric-to-an-assignment';
  const qrDataUrl = await generateQRDataURL(sampleUrl);
  assert(qrDataUrl.startsWith('data:image/png;base64,'), 'Expected PNG Data URL prefix');
  const pngBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');
  const roundtripDecoded = await decodeQRCode(pngBuffer);
  assert(
    roundtripDecoded === sampleUrl,
    `QR roundtrip mismatch: expected "${sampleUrl}", got "${roundtripDecoded}"`
  );

  const svg = await generateQRSVG(sampleUrl);
  assert(svg.includes('<svg'), 'Expected generateQRSVG to output valid SVG markup');

  const fixtureQrPath = path.join(root, 'docs', 'fixtures', 'test-qr.png');
  assert(fs.existsSync(fixtureQrPath), 'Missing docs/fixtures/test-qr.png');
  const fixtureDecoded = await decodeQRCode(fs.readFileSync(fixtureQrPath));
  assert(
    typeof fixtureDecoded === 'string' && fixtureDecoded.length > 0,
    'Expected docs/fixtures/test-qr.png to decode cleanly'
  );
  console.log('[PASS] 3/6 QR PNG/SVG encoder, sharp+jsqr decoder roundtrip, & fixture QR decode');

  // 4. AI SDK v7 Canvas Tool Contracts & 8-Language URL Localization Regression Check
  assert(
    localizeCanvasDocUrl('https://community.instructure.com/en/kb/articles/123', 'es') ===
      'https://community.instructure.com/es/kb/articles/123',
    'Expected /en/ URL to localize to /es/'
  );
  assert(
    localizeCanvasDocUrl('https://community.instructure.com/kb/articles/123', 'fr') ===
      'https://community.instructure.com/fr/kb/articles/123',
    'Expected locale-less .com/ URL to inject /fr/ (regression check for commented-out else branch)'
  );

  const traces: string[] = [];
  const tools = createCanvasTools((t) => traces.push(t.name));
  const docLinkRes = await executeGenerateDocLink({
    url: sampleUrl,
    title: 'How do I add a rubric to an assignment?',
    languageCode: 'pt',
  });
  assert(
    docLinkRes.success &&
      docLinkRes.url.includes('/pt/kb/') &&
      docLinkRes.qrDataUrl.startsWith('data:image/png;base64,'),
    'Expected executeGenerateDocLink to localize URL and generate QR Data URL'
  );
  assert(
    Boolean(tools.search_canvas && tools.generate_doc_link && tools.escalate_to_human),
    'Expected createCanvasTools to expose all 3 AI SDK v7 tools'
  );
  console.log('[PASS] 4/6 AI SDK v7 tool contracts & multi-language Canvas URL localization');

  // 5. Pendo-Spec Track Event Governance Validator
  const cleanAudit = auditEventProperties({
    prompt_category: 'rubric_draft',
    canvas_surface: 'assignments',
  });
  assert(!cleanAudit.isDirty && cleanAudit.notes.length === 0, 'Expected clean snake_case props to pass');

  const dirtyAudit = auditEventProperties({
    '1st_query': 'rubric',
    error: 'none',
    __internal_role: 'teacher',
    'course-id': 'BIO-101',
  });
  assert(
    dirtyAudit.isDirty && dirtyAudit.notes.length >= 4,
    `Expected dirty properties to trigger >=4 governance flags, got ${JSON.stringify(dirtyAudit)}`
  );
  console.log('[PASS] 5/6 Pendo-Spec track-event schema & dirty-data governance validator');

  // 6. Logger Secret & PostgreSQL URI Credential Redaction
  const redacted = redactSecrets({
    apiKey: 'AIzaSySecretKey',
    tavily_api_key: 'tvly-secret',
    dsn: 'postgresql://neondb_owner:SuperSecretPass123@ep-cool.eu-central-1.aws.neon.tech/neondb?sslmode=require',
    safeField: 'community.instructure.com',
  }) as Record<string, string>;
  assert(
    redacted.apiKey === '[REDACTED]' &&
      redacted.tavily_api_key === '[REDACTED]' &&
      redacted.dsn.includes('neondb_owner:[REDACTED]@') &&
      !redacted.dsn.includes('SuperSecretPass123') &&
      redacted.safeField === 'community.instructure.com',
    `Logger secret redaction failed: ${JSON.stringify(redacted)}`
  );
  console.log('[PASS] 6/6 Multi-service logger API key & PostgreSQL URI credential redaction');

  console.log(`\nAll Robo_Panda v${ver} offline E2E verification gates passed!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
