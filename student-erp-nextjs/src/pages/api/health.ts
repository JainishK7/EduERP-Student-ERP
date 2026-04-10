import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * pages/api/health.ts
 * GET /api/health
 *
 * Demonstrates a basic Next.js API route handler.
 * Unlike Express routes, each file in pages/api/ is an independent
 * serverless function that handles one endpoint.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  res.status(200).json({
    success:     true,
    message:     'EduERP Next.js layer is running.',
    environment: process.env.NODE_ENV,
    timestamp:   new Date().toISOString(),
  });
}
