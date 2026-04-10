import type { NextApiRequest, NextApiResponse } from 'next';

const EXPRESS_API = process.env.API_URL ?? 'http://localhost:5000/api';

/**
 * pages/api/notices/index.ts
 * GET  /api/notices  — paginated notice list with optional priority/type filters
 * POST /api/notices  — create a notice (admin only)
 *
 * Demonstrates an API route with query parameter forwarding.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const token = req.cookies['erp_token'];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  if (req.method === 'GET') {
    try {
      const { page = '1', limit = '10', priority = '', type = '' } = req.query;
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (priority) params.set('priority', String(priority));
      if (type)     params.set('type',     String(type));

      const expressRes = await fetch(`${EXPRESS_API}/notices?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await expressRes.json();
      return res.status(expressRes.status).json(data);
    } catch {
      return res.status(503).json({ success: false, message: 'Backend unavailable.' });
    }
  }

  if (req.method === 'POST') {
    try {
      const expressRes = await fetch(`${EXPRESS_API}/notices`, {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify(req.body),
      });

      const data = await expressRes.json();
      return res.status(expressRes.status).json(data);
    } catch {
      return res.status(503).json({ success: false, message: 'Backend unavailable.' });
    }
  }

  return res.status(405).json({ success: false, message: 'Method not allowed.' });
}
