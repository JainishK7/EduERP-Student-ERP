/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  /**
   * Rewrites let you map an incoming request path to a different path.
   * Here we proxy /api/express/* directly to the Express backend
   * so you can call Express endpoints without going through Next.js
   * API routes — useful for debugging or direct backend access in dev.
   *
   * Example: GET /api/express/health  →  http://localhost:5000/api/health
   */
  async rewrites() {
    return [
      {
        source:      '/api/express/:path*',
        destination: 'http://localhost:5000/api/:path*',
      },
    ];
  },

  /**
   * Environment variables available server-side only (no NEXT_PUBLIC_ prefix).
   * These are baked in at build time and never exposed to the browser.
   */
  env: {
    API_URL: process.env.API_URL ?? 'http://localhost:5000/api',
  },
};

module.exports = nextConfig;
