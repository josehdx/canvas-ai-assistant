import fs from 'fs';
import path from 'path';
import {
  executeGenerateDocLink,
  SUPPORTED_DOC_LANGUAGES,
  type SupportedDocLanguage,
} from '../src/lib/server/ai-tools';
import { decodeQRCode } from '../src/lib/server/qr-decoder';
import type { RecordedChatToolCall } from '../src/lib/server/logger';

interface StoredChatTranscript {
  version?: string;
  runId?: string;
  selectedModel?: string;
  userPrompt?: string;
  toolCalls?: RecordedChatToolCall[];
}

function buildSelfTestTranscript(): StoredChatTranscript {
  return {
    version: fs.readFileSync(path.join(process.cwd(), 'VERSION.txt'), 'utf8').trim(),
    runId: 'selftest_canvas_qr_replay',
    selectedModel: 'gemini-3.1-flash-lite',
    userPrompt: 'Soy profesor: ¿cómo agrego una rúbrica a una tarea en Canvas?',
    toolCalls: [
      {
        seq: 1,
        name: 'search_canvas',
        durationMs: 0,
        ok: true,
        input: { query: 'add rubric to assignment', userRole: 'teacher' },
        outputSummary: { optimizedQuery: 'add rubric to assignment for teacher', resultsCount: 3 },
      },
      {
        seq: 2,
        name: 'generate_doc_link',
        durationMs: 0,
        ok: true,
        input: {
          url: 'https://community.instructure.com/en/kb/articles/660728-how-do-i-add-a-rubric-to-an-assignment',
          title: 'How do I add a rubric to an assignment?',
          languageCode: 'es',
        },
        outputSummary: {},
      },
    ],
  };
}

async function main() {
  const args = process.argv.slice(2);
  const isSelfTest = args.includes('--self-test');
  const explicitPath = args.find((a) => !a.startsWith('-'));
  const t0 = Date.now();

  let doc: StoredChatTranscript;
  let source: string;

  if (isSelfTest) {
    doc = buildSelfTestTranscript();
    source = 'built-in --self-test fixture (Spanish teacher rubric QR flow)';
  } else {
    const target = explicitPath
      ? path.resolve(process.cwd(), explicitPath)
      : path.join(process.cwd(), 'logs', 'chat', 'chat_latest.json');
    if (!fs.existsSync(target)) {
      doc = buildSelfTestTranscript();
      source = 'built-in --self-test fallback (no logs/chat/chat_latest.json recorded yet)';
    } else {
      doc = JSON.parse(fs.readFileSync(target, 'utf8')) as StoredChatTranscript;
      source = target;
    }
  }

  const steps: Array<Record<string, unknown>> = [];
  for (const tc of doc.toolCalls ?? []) {
    if (tc.name === 'generate_doc_link') {
      const rawUrl = String(tc.input?.url ?? '');
      const title = String(tc.input?.title ?? 'Canvas Guide');
      const rawLang = String(tc.input?.languageCode ?? 'en').toLowerCase();
      const lang: SupportedDocLanguage = (SUPPORTED_DOC_LANGUAGES as readonly string[]).includes(rawLang)
        ? (rawLang as SupportedDocLanguage)
        : 'en';

      const res = await executeGenerateDocLink({ url: rawUrl, title, languageCode: lang });
      const pngBuf = Buffer.from(res.qrDataUrl.split(',')[1] ?? '', 'base64');
      const decodedUrl = await decodeQRCode(pngBuf);
      const domainOk = /^https:\/\/community\.instructure\.com\//i.test(res.url);
      const ok = Boolean(res.success && domainOk && decodedUrl === res.url);
      steps.push({
        seq: tc.seq,
        tool: tc.name,
        ok,
        localizedUrl: res.url,
        qrRoundtripVerified: decodedUrl === res.url,
        instructureDomainVerified: domainOk,
      });
    } else if (tc.name === 'search_canvas') {
      const role = String(tc.input?.userRole ?? 'unknown');
      const roleGateValid = ['student', 'teacher', 'admin'].includes(role);
      steps.push({
        seq: tc.seq,
        tool: tc.name,
        ok: roleGateValid,
        userRole: role,
        query: tc.input?.query ?? '',
      });
    } else if (tc.name === 'escalate_to_human') {
      steps.push({
        seq: tc.seq,
        tool: tc.name,
        ok: Boolean(tc.input?.reason),
        reason: tc.input?.reason ?? '',
      });
    }
  }

  const allPassed = steps.every((s) => Boolean(s.ok));
  const report = {
    source,
    runId: doc.runId ?? 'unknown',
    selectedModel: doc.selectedModel ?? 'unknown',
    toolCallsReplayed: steps.length,
    allPassed,
    replayTimeMs: Date.now() - t0,
    steps,
  };

  console.log(JSON.stringify(report, null, 2));
  if (!allPassed) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
