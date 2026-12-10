import 'server-only';
import fs from 'fs';
import path from 'path';

export type LogDomain = 'nodejs' | 'prisma' | 'chat' | 'pendo';

export interface RecordedChatToolCall {
  seq: number;
  name: string;
  input: Record<string, unknown>;
  durationMs: number;
  ok: boolean;
  outputSummary: Record<string, unknown>;
}

export interface FailoverAttemptLog {
  modelId: string;
  outcome: 'selected' | 'failed' | 'recovery_fallback';
  durationMs: number;
  error?: string;
}

export interface ChatTranscriptPayload {
  provider: 'google-gemini-cloud';
  selectedModel: string;
  failoverChain: FailoverAttemptLog[];
  userPrompt: string;
  messageCount: number;
  toolCalls: RecordedChatToolCall[];
  assistantPreview?: string;
  error?: string;
  totalDurationMs: number;
}

const SECRET_KEY_RE =
  /apikey|api_key|secret|token|authorization|password|connectionstring|database_url/i;
const URI_CRED_RE = /((?:postgres|postgresql):\/\/[^:\s/]+:)([^@\s]+)(@)/gi;

export function isDebugLoggingEnabled(): boolean {
  const raw = (process.env.ROBO_DEBUG_LOGS ?? '1').trim().toLowerCase();
  return raw !== '0' && raw !== 'false' && raw !== 'off' && raw !== 'no';
}

export function readAppReleaseVersion(): string {
  for (const rel of ['VERSION.txt', path.join('public', 'VERSION.txt')]) {
    try {
      const v = fs.readFileSync(path.join(process.cwd(), rel), 'utf8').trim();
      if (v) return v;
    } catch {
      // ignore
    }
  }
  return process.env.NEXT_PUBLIC_APP_VERSION || '1.0.1';
}

export function redactSecrets(value: unknown): unknown {
  if (typeof value === 'string') {
    return value.replace(URI_CRED_RE, '$1[REDACTED]$3');
  }
  if (Array.isArray(value)) {
    return value.map(redactSecrets);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SECRET_KEY_RE.test(k) ? '[REDACTED]' : redactSecrets(v);
    }
    return out;
  }
  return value;
}

function formatCompactDate(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
}

function formatCompactTimestamp(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${formatCompactDate(d)}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

export function appendServiceJsonl(
  domain: Exclude<LogDomain, 'chat'>,
  streamBaseName: string,
  payload: Record<string, unknown>
): void {
  if (!isDebugLoggingEnabled()) return;
  try {
    const now = new Date();
    const baseDir = path.join(process.cwd(), 'logs', domain);
    const runsDir = path.join(baseDir, 'runs');
    fs.mkdirSync(runsDir, { recursive: true });

    const entry = {
      version: readAppReleaseVersion(),
      timestamp: now.toISOString(),
      ...(redactSecrets(payload) as Record<string, unknown>),
    };
    const line = JSON.stringify(entry) + '\n';

    fs.appendFileSync(
      path.join(runsDir, `${streamBaseName}_${formatCompactDate(now)}.jsonl`),
      line,
      'utf8'
    );
    fs.appendFileSync(path.join(baseDir, `${streamBaseName}_latest.jsonl`), line, 'utf8');
  } catch {
    // Never disrupt API responses if disk logging fails
  }
}

export function writeChatTranscript(payload: ChatTranscriptPayload): string | null {
  if (!isDebugLoggingEnabled()) return null;
  try {
    const now = new Date();
    const runId = `${formatCompactTimestamp(now)}_${Math.random().toString(36).slice(2, 8)}`;
    const chatDir = path.join(process.cwd(), 'logs', 'chat');
    const runsDir = path.join(chatDir, 'runs');
    fs.mkdirSync(runsDir, { recursive: true });

    const record = {
      version: readAppReleaseVersion(),
      runId,
      timestamp: now.toISOString(),
      ...(redactSecrets(payload) as Record<string, unknown>),
    };

    const serialized = JSON.stringify(record, null, 2) + '\n';
    const runFile = path.join(runsDir, `chat_${runId}.json`);
    fs.writeFileSync(runFile, serialized, 'utf8');
    fs.writeFileSync(path.join(chatDir, 'chat_latest.json'), serialized, 'utf8');
    return runFile;
  } catch {
    return null;
  }
}
