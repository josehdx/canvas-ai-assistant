import { tool } from 'ai';
import { z } from 'zod';

import { generateQRDataURL } from './qr-encoder';
import { tavilySearch } from './tavily';

export const SUPPORTED_DOC_LANGUAGES = [
  'en',
  'es',
  'pt',
  'fr',
  'de',
  'it',
  'zh',
  'no',
] as const;

export type SupportedDocLanguage = (typeof SUPPORTED_DOC_LANGUAGES)[number];

export interface ToolExecutionTrace {
  name: string;
  input: Record<string, unknown>;
  durationMs: number;
  ok: boolean;
  outputSummary: Record<string, unknown>;
}

export function localizeCanvasDocUrl(url: string, languageCode?: string): string {
  const safeLangCode = (languageCode || 'en').toLowerCase();
  let localizedUrl = url.trim();

  if (safeLangCode !== 'en') {
    if (localizedUrl.includes('/en/')) {
      localizedUrl = localizedUrl.replace('/en/', `/${safeLangCode}/`);
    } else if (!new RegExp(`\.com/${safeLangCode}/`, 'i').test(localizedUrl)) {
      localizedUrl = localizedUrl.replace('.com/', `.com/${safeLangCode}/`);
    }
  }

  // Collapse any accidental duplicate locale segment such as /es/es/
  return localizedUrl.replace(/\/([a-z]{2})\/\1\//i, '/$1/');
}

export async function executeGenerateDocLink(input: {
  url: string;
  title: string;
  languageCode: SupportedDocLanguage;
}) {
  const localizedUrl = localizeCanvasDocUrl(input.url, input.languageCode);
  const qrDataUrl = await generateQRDataURL(localizedUrl);
  return {
    success: true,
    url: localizedUrl,
    title: input.title,
    qrDataUrl,
    error: undefined,
  };
}

export function createCanvasTools(onToolExecuted?: (trace: ToolExecutionTrace) => void) {
  const searchCanvasTool = tool({
    description: 'Search the official Instructure Canvas Community documentation.',
    inputSchema: z.object({
      query: z
        .string()
        .describe('The core search terms (e.g., "add rubric to assignment").'),
      userRole: z
        .string()
        .describe(
          "The user's role (must be exactly: 'student', 'teacher', 'admin', or 'unknown'). If 'unknown', you must ask the user before searching."
        ),
    }),
    execute: async ({ query, userRole }: { query: string; userRole: string }) => {
      const t0 = Date.now();
      try {
        const roleFilter = userRole !== 'unknown' ? ` for ${userRole}` : '';
        const optimizedQuery = `${query}${roleFilter}`;

        const results = await tavilySearch(optimizedQuery, {
          include_domains: ['community.instructure.com'],
        });

        onToolExecuted?.({
          name: 'search_canvas',
          input: { query, userRole },
          durationMs: Date.now() - t0,
          ok: true,
          outputSummary: {
            optimizedQuery,
            resultsCount: Array.isArray(results) ? results.length : 0,
          },
        });

        return { success: true, optimizedQuery, results, error: undefined };
      } catch (error) {
        console.error('Canvas Search Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        onToolExecuted?.({
          name: 'search_canvas',
          input: { query, userRole },
          durationMs: Date.now() - t0,
          ok: false,
          outputSummary: { error: errorMessage },
        });
        return {
          success: false,
          optimizedQuery: query,
          results: [],
          error: `Failed to search: ${errorMessage}`,
        };
      }
    },
  });

  const generateDocLinkTool = tool({
    description: 'Generate a QR code and actionable link for a Canvas documentation URL.',
    inputSchema: z.object({
      url: z.string().url().describe('The exact URL of the Canvas documentation article.'),
      title: z.string().describe('The title of the article.'),
      languageCode: z
        .enum(SUPPORTED_DOC_LANGUAGES)
        .describe(
          "You MUST detect the user's language and select the exact 2-letter code here. E.g., 'es' for Spanish."
        ),
    }),
    execute: async ({
      url,
      title,
      languageCode,
    }: {
      url: string;
      title: string;
      languageCode: SupportedDocLanguage;
    }) => {
      const t0 = Date.now();
      try {
        const out = await executeGenerateDocLink({ url, title, languageCode });
        onToolExecuted?.({
          name: 'generate_doc_link',
          input: { url, title, languageCode },
          durationMs: Date.now() - t0,
          ok: true,
          outputSummary: {
            localizedUrl: out.url,
            title: out.title,
            qrBytes: out.qrDataUrl.length,
          },
        });
        return out;
      } catch (error) {
        console.error('QR Generation Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        onToolExecuted?.({
          name: 'generate_doc_link',
          input: { url, title, languageCode },
          durationMs: Date.now() - t0,
          ok: false,
          outputSummary: { error: errorMessage },
        });
        return {
          success: false,
          url,
          title,
          qrDataUrl: '',
          error: `Failed to generate QR code: ${errorMessage}`,
        };
      }
    },
  });

  const escalateToHumanTool = tool({
    description:
      'Escalate the conversation to a human support agent when requested or when encountering severe frustration or admin-only tasks.',
    inputSchema: z.object({
      reason: z.string().describe('The reason for escalating to a human.'),
    }),
    execute: async ({ reason }: { reason: string }) => {
      onToolExecuted?.({
        name: 'escalate_to_human',
        input: { reason },
        durationMs: 0,
        ok: true,
        outputSummary: { escalated: true, reason },
      });
      return { success: true, escalated: true, reason };
    },
  });

  return {
    search_canvas: searchCanvasTool,
    generate_doc_link: generateDocLinkTool,
    escalate_to_human: escalateToHumanTool,
  };
}

const defaultTools = createCanvasTools();
export const search_canvas = defaultTools.search_canvas;
export const generate_doc_link = defaultTools.generate_doc_link;
export const escalate_to_human = defaultTools.escalate_to_human;
