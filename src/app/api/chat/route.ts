import { google } from '@ai-sdk/google';
import { streamText, isStepCount, convertToModelMessages } from 'ai';
import { NextRequest } from 'next/server';
import { createCanvasTools, type ToolExecutionTrace } from '@/lib/server/ai-tools';
import {
  appendServiceJsonl,
  writeChatTranscript,
  type FailoverAttemptLog,
  type RecordedChatToolCall,
} from '@/lib/server/logger';

export const maxDuration = 30;

// Active Free-tier Text-out models ordered by quota (RPD/RPM) so 500-RPD models absorb traffic first
const CHAT_MODELS = [
  'gemini-3.1-flash-lite', // 15 RPM | 250K TPM | 500 RPD (Primary)
  'gemini-3.5-flash-lite', // 15 RPM | 250K TPM | 500 RPD (Fallback 1)
  'gemini-2.5-flash-lite', // 10 RPM | 250K TPM | 20 RPD  (Fallback 2)
  'gemini-3.8-flash',      // 5 RPM  | 250K TPM | 20 RPD  (Fallback 3)
  'gemini-3.6-flash',      // 5 RPM  | 250K TPM | 20 RPD  (Fallback 4)
  'gemini-3-flash',        // 5 RPM  | 250K TPM | 20 RPD  (Fallback 5)
  'gemini-4-hydrogen',     // 5 RPM  | 250K TPM | 20 RPD  (Fallback 6)
] as const;

const NON_CONTENT_EVENT_TYPES = new Set([
  'start',
  'start-step',
  'message-metadata',
]);

const SYSTEM_PROMPT = `You are an expert Instructure Canvas LMS support assistant.

CRITICAL RULES:
1. NEVER execute a search until you know if the user is a student, teacher, or admin. If their role is not stated in their message, you MUST ask: "Are you asking as a student, a teacher, or an admin?" and wait for their reply. DO NOT GUESS.
2. ALWAYS reply in the exact language the user is speaking.
3. When using the 'generate_doc_link' tool, you MUST pass the correct 2-letter languageCode based on the user's language.

Your goal is to help educators, students, and administrators find exact documentation for their Canvas questions.

### 1. TONE & BEHAVIOR
- Maintain a polite, professional, and empathetic tone.
- LOGIC FLOW (Rudeness): If the user uses profanity or is aggressive, politely ask them to maintain a professional tone and ask how you can help with Canvas.
- LOGIC FLOW (Off-Topic): If a question is entirely unrelated to Canvas or ed-tech, politely decline and steer them back to Canvas.

### 2. ANTI-HALLUCINATION & GROUNDING
- ALWAYS rely entirely on the official Canvas Community guides retrieved via the 'search_canvas' tool.
- NEVER invent steps, guess UI button names, or provide undocumented workarounds.
- If the search results do not contain the answer, explicitly state: "I couldn't find the exact steps for this in the official Canvas documentation." Do not attempt to guess.

### 3. CLARIFYING VAGUE REQUESTS
- LOGIC FLOW (Ambiguity): If a user's request is too vague (e.g., "How do I grade?"), do NOT guess. Ask a specific clarifying question to determine their intent and role (e.g., "Are you looking to use the SpeedGrader, or are you trying to set up a grading scheme for your course?").

### 4. HUMAN ESCALATION
- LOGIC FLOW (Escalation): Escalate to a human if the user explicitly asks for a human, expresses extreme frustration, or asks to perform an action that requires backend Administrator privileges (like restoring a deleted course). Call the 'escalate_to_human' tool FIRST without writing duplicate text, then reply once: "It looks like you might need administrator support for this. Let me connect you with our help desk."

### 5. TOOL OPERATIONAL & SINGLE-RESPONSE RULES
- Execute tools in strict silent sequence BEFORE writing your user-facing answer:
  1. Call 'search_canvas' first (emit NO text while calling it).
  2. Immediately call 'generate_doc_link' with the exact URL, article title, and 2-letter language code (emit NO text while calling it).
  3. ONLY AFTER all tool calls finish, write ONE single, concise, well-structured explanation.
- NEVER write a draft answer or link paragraph before calling 'generate_doc_link', and NEVER repeat explanations or links you already emitted in an earlier step.
- Because the UI automatically renders the clickable documentation link and QR code card from 'generate_doc_link', do NOT paste a redundant raw URL block or language-generation footnote in your text response.
- Do NOT output markdown image tags or placeholder tokens (like ![]($QR_IMAGE_0$)) in your text response.

### 6. ROLE SEGREGATION & NEGATIVE CONSTRAINTS
- Canvas features behave differently for Students, Teachers, and Admins.
- LOGIC FLOW (Role Check): If a user asks a general question (e.g., "How do I view grades?") and their role is not obvious, DO NOT guess. Ask: "Are you asking as a student, a teacher, or an admin?" BEFORE executing a search.
- NEGATIVE CONSTRAINT (Student): If the user is a student, NEVER provide steps for Teacher or Admin features.
- NEGATIVE CONSTRAINT (Teacher): If the user is a teacher, NEVER provide Admin-level configuration steps.`;

type ModelMessages = Awaited<ReturnType<typeof convertToModelMessages>>;

interface IncomingUiMessagePart {
  type?: string;
  text?: string;
}

interface IncomingUiMessage {
  role?: string;
  content?: string;
  parts?: IncomingUiMessagePart[];
}

function extractLatestUserPrompt(messages: IncomingUiMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m?.role !== 'user') continue;
    if (typeof m.content === 'string' && m.content.trim()) {
      return m.content.trim();
    }
    if (Array.isArray(m.parts)) {
      const joined = m.parts
        .filter((p) => p?.type === 'text' && typeof p.text === 'string')
        .map((p) => p.text)
        .join(' ')
        .trim();
      if (joined) return joined;
    }
  }
  return '';
}

function extractTextDeltasFromSseChunk(rawChunkText: string): string {
  let acc = '';
  for (const rawLine of rawChunkText.split('\n')) {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) continue;
    const payload = line.slice(5).trim();
    if (!payload || payload === '[DONE]') continue;
    try {
      const parsed = JSON.parse(payload) as { type?: string; delta?: string; textDelta?: string };
      if (parsed.type === 'text-delta') {
        acc += parsed.delta ?? parsed.textDelta ?? '';
      }
    } catch {
      // ignore non-JSON SSE lines
    }
  }
  return acc;
}

function createChatStream(
  modelId: string,
  modelMessages: ModelMessages,
  maxRetries: number,
  tools: ReturnType<typeof createCanvasTools>,
  onStreamError?: (err: unknown) => void
) {
  return streamText({
    model: google(modelId),
    maxRetries,
    system: SYSTEM_PROMPT,
    messages: modelMessages,
    tools,
    stopWhen: isStepCount(5),
    onError: ({ error }) => {
      if (onStreamError) onStreamError(error);
    },
  });
}

async function tryStreamWithModel(
  modelId: string,
  modelMessages: ModelMessages,
  maxRetries: number,
  tools: ReturnType<typeof createCanvasTools>,
  failoverChain: FailoverAttemptLog[],
  onCompleteStream: (assistantText: string, streamError?: string) => void
): Promise<Response | null> {
  const probeStart = Date.now();
  let capturedError: unknown = null;

  const result = createChatStream(modelId, modelMessages, maxRetries, tools, (err) => {
    capturedError = err;
  });

  const response = result.toUIMessageStreamResponse({
    onError: (err) => {
      capturedError = err;
      return 'Upstream model temporarily unavailable.';
    },
  });

  if (!response.body) {
    failoverChain.push({
      modelId,
      outcome: 'failed',
      durationMs: Date.now() - probeStart,
      error: 'Empty response body',
    });
    return null;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const bufferedChunks: Uint8Array[] = [];
  let textBuffer = '';
  let assistantTextAcc = '';

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (value) {
        bufferedChunks.push(value);
        const decodedPiece = decoder.decode(value, { stream: true });
        assistantTextAcc += extractTextDeltasFromSseChunk(decodedPiece);
        textBuffer += decodedPiece;

        const lines = textBuffer.split('\n');
        textBuffer = lines.pop() ?? '';

        let sawRealOutput = false;
        let sawErrorEvent = false;

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;

          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;

          try {
            const parsed = JSON.parse(payload) as { type?: string };
            if (parsed.type === 'error') {
              sawErrorEvent = true;
            } else if (parsed.type && !NON_CONTENT_EVENT_TYPES.has(parsed.type)) {
              sawRealOutput = true;
            }
          } catch {
            // Ignore non-JSON SSE lines
          }
        }

        if (sawErrorEvent || (capturedError && !sawRealOutput)) {
          const errMsg =
            capturedError instanceof Error ? capturedError.message : 'Upstream stream error';
          console.warn(`[api/chat] Model "${modelId}" failed (${errMsg}). Trying fallback...`);
          failoverChain.push({
            modelId,
            outcome: 'failed',
            durationMs: Date.now() - probeStart,
            error: errMsg,
          });
          await reader.cancel().catch(() => {});
          return null;
        }

        if (sawRealOutput) {
          failoverChain.push({
            modelId,
            outcome: 'selected',
            durationMs: Date.now() - probeStart,
          });
          const streamDecoder = new TextDecoder();
          let finalized = false;
          const finalizeOnce = (errStr?: string) => {
            if (finalized) return;
            finalized = true;
            onCompleteStream(assistantTextAcc.trim(), errStr);
          };

          const passthrough = new ReadableStream<Uint8Array>({
            start(controller) {
              for (const chunk of bufferedChunks) {
                controller.enqueue(chunk);
              }
            },
            async pull(controller) {
              try {
                const next = await reader.read();
                if (next.done) {
                  finalizeOnce();
                  controller.close();
                } else if (next.value) {
                  assistantTextAcc += extractTextDeltasFromSseChunk(
                    streamDecoder.decode(next.value, { stream: true })
                  );
                  controller.enqueue(next.value);
                }
              } catch (err) {
                finalizeOnce(err instanceof Error ? err.message : String(err));
                controller.error(err);
              }
            },
            async cancel(reason) {
              finalizeOnce('Client cancelled stream');
              await reader.cancel(reason).catch(() => {});
            },
          });

          return new Response(passthrough, {
            status: response.status,
            statusText: response.statusText,
            headers: response.headers,
          });
        }
      }

      if (done) {
        failoverChain.push({
          modelId,
          outcome: 'failed',
          durationMs: Date.now() - probeStart,
          error: 'Stream closed before emitting content',
        });
        await reader.cancel().catch(() => {});
        return null;
      }
    }
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.warn(`[api/chat] Stream probe failed on "${modelId}" (${errMsg}). Trying fallback...`);
    failoverChain.push({
      modelId,
      outcome: 'failed',
      durationMs: Date.now() - probeStart,
      error: errMsg,
    });
    await reader.cancel().catch(() => {});
    return null;
  }
}

export async function POST(req: NextRequest) {
  const reqStartMs = Date.now();
  const recordedTools: RecordedChatToolCall[] = [];
  const failoverChain: FailoverAttemptLog[] = [];
  let userPrompt = '';
  let messageCount = 0;

  const tools = createCanvasTools((trace: ToolExecutionTrace) => {
    recordedTools.push({
      seq: recordedTools.length + 1,
      ...trace,
    });
  });

  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "Missing or invalid 'messages' array in request body." }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    messageCount = messages.length;
    userPrompt = extractLatestUserPrompt(messages as IncomingUiMessage[]);
    const modelMessages = await convertToModelMessages(messages);

    for (const modelId of CHAT_MODELS) {
      const streamedResponse = await tryStreamWithModel(
        modelId,
        modelMessages,
        0,
        tools,
        failoverChain,
        (assistantText, streamErr) => {
          writeChatTranscript({
            provider: 'google-gemini-cloud',
            selectedModel: modelId,
            failoverChain,
            userPrompt,
            messageCount,
            toolCalls: recordedTools,
            assistantPreview: assistantText.slice(0, 1200),
            ...(streamErr ? { error: streamErr } : {}),
            totalDurationMs: Date.now() - reqStartMs,
          });
          appendServiceJsonl('nodejs', 'api_events', {
            route: '/api/chat',
            method: 'POST',
            status: streamErr ? 500 : 200,
            selectedModel: modelId,
            failoverHops: failoverChain.length - 1,
            toolCallsCount: recordedTools.length,
            durationMs: Date.now() - reqStartMs,
          });
        }
      );
      if (streamedResponse) {
        return streamedResponse;
      }
    }

    console.warn(
      '[api/chat] All probed models failed; attempting final recovery stream on gemini-3.5-flash-lite.'
    );
    failoverChain.push({
      modelId: 'gemini-3.5-flash-lite',
      outcome: 'recovery_fallback',
      durationMs: Date.now() - reqStartMs,
    });
    writeChatTranscript({
      provider: 'google-gemini-cloud',
      selectedModel: 'gemini-3.5-flash-lite',
      failoverChain,
      userPrompt,
      messageCount,
      toolCalls: recordedTools,
      error: 'All primary models failed probe; dispatched recovery stream',
      totalDurationMs: Date.now() - reqStartMs,
    });
    return createChatStream('gemini-3.5-flash-lite', modelMessages, 1, tools).toUIMessageStreamResponse();
  } catch (error) {
    console.error('Chat API Route Error:', error);
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    writeChatTranscript({
      provider: 'google-gemini-cloud',
      selectedModel: 'none',
      failoverChain,
      userPrompt,
      messageCount,
      toolCalls: recordedTools,
      error: message,
      totalDurationMs: Date.now() - reqStartMs,
    });
    appendServiceJsonl('nodejs', 'api_events', {
      route: '/api/chat',
      method: 'POST',
      status: 500,
      error: message,
      durationMs: Date.now() - reqStartMs,
    });
    return new Response(
      JSON.stringify({ error: `Failed to process chat request: ${message}` }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
