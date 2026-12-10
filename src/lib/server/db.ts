import 'server-only';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { appendServiceJsonl } from './logger';

const prismaClientSingleton = () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);

  const client = new PrismaClient({
    adapter,
    log: [
      { emit: 'event', level: 'query' },
      { emit: 'event', level: 'warn' },
      { emit: 'event', level: 'error' },
    ],
  });

  const shouldLogQueries =
    (process.env.ROBO_PRISMA_QUERY_LOGS ??
      (process.env.NODE_ENV === 'development' ? '1' : '0')) !== '0';

  if (shouldLogQueries) {
    client.$on('query', (e) => {
      appendServiceJsonl('prisma', 'prisma_queries', {
        level: 'query',
        durationMs: e.duration,
        target: e.target,
        query: e.query,
        params: e.params,
      });
    });
  }

  client.$on('warn', (e) => {
    appendServiceJsonl('prisma', 'prisma_queries', {
      level: 'warn',
      target: e.target,
      message: e.message,
    });
  });

  client.$on('error', (e) => {
    appendServiceJsonl('prisma', 'prisma_queries', {
      level: 'error',
      target: e.target,
      message: e.message,
    });
  });

  return client;
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton> | undefined;
} & typeof global;

export const db = globalThis.prismaGlobal ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaGlobal = db;
}
