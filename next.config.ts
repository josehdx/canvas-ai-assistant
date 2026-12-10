import fs from 'fs';
import path from 'path';
import type { NextConfig } from 'next';

function resolveReleaseVersion(): string {
  for (const candidate of ['VERSION.txt', path.join('public', 'VERSION.txt')]) {
    try {
      const raw = fs.readFileSync(path.join(process.cwd(), candidate), 'utf8').trim();
      if (raw) return raw;
    } catch {
      // try next candidate
    }
  }
  return '1.0.1';
}

const nextConfig: NextConfig = {
  output: 'standalone',
  env: {
    NEXT_PUBLIC_APP_VERSION: resolveReleaseVersion(),
  },
};

export default nextConfig;
