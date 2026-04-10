import type { NextApiRequest, NextApiResponse } from 'next';

const EXPRESS_API = process.env.API_URL ?? 'http://localhost:5000/api';

/**
 * pages/api/students/index.ts
 * GET  /api/students  — paginated student list
 * POST /api/students  — create a new student (admin only)
 *
 * Demonstrates an API route that handles multiple HTTP methods
 * and proxies requests to Express with the auth token from cookies.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const token = req.cookies['erp_token'];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  if (req.method === 'GET') {
    try {
      const { page = '1', limit = '10', search = '' } = req.query;
      const params = new URLSearchParams({
        page:  String(page),
        limit: String(limit),
      });
      if (search) params.set('search', String(search));

      const expressRes = await fetch(`${EXPRESS_API}/students?${params.toString()}`, {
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
      const expressRes = await fetch(`${EXPRESS_API}/students`, {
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
