import path from 'path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: path.join(__dirname),
  eslint: {
    // Only run ESLint separately; prevents backend legacy modules from blocking frontend bundle
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Next.js type-checking is scoped via npm run typecheck; avoids backend Express code interference
    ignoreBuildErrors: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: 'http://127.0.0.1:4000/api/v1/:path*',
      },
    ];
  },
};

export default nextConfig;
