import { NextResponse } from 'next/server';
import { isDebugLoggingEnabled, readAppReleaseVersion } from '@/lib/server/logger';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'canvas-ai-assistant',
    version: readAppReleaseVersion(),
    aiMode: 'cloud-gemini-failover',
    configured: {
      geminiApiKey: Boolean((process.env.GOOGLE_GENERATIVE_AI_API_KEY || '').trim()),
      tavilyApiKey: Boolean((process.env.TAVILY_API_KEY || '').trim()),
      databaseUrl: Boolean((process.env.DATABASE_URL || '').trim()),
    },
    debugLogsEnabled: isDebugLoggingEnabled(),
    timestamp: new Date().toISOString(),
  });
}
