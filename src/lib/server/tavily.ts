import { tavily } from '@tavily/core';

let cachedClient: ReturnType<typeof tavily> | null = null;
let cachedKey = '';

function getTavilyClient() {
  const apiKey = (process.env.TAVILY_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('TAVILY_API_KEY is not configured in .env.local or .env');
  }
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = tavily({ apiKey });
    cachedKey = apiKey;
  }
  return cachedClient;
}

export async function tavilySearch(
  query: string,
  options?: { include_domains?: string[] }
) {
  try {
    const client = getTavilyClient();
    const response = await client.search(query, {
      // Hard network guardrail: restrict search strictly to official Instructure Canvas Community docs
      includeDomains: options?.include_domains || ['community.instructure.com'],
      searchDepth: 'advanced',
      maxResults: 3,
    });

    return response.results;
  } catch (error) {
    console.error('Tavily SDK Search Error:', error);
    throw error;
  }
}
