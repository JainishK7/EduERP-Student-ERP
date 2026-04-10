import type { NextApiRequest, NextApiResponse } from 'next';

const EXPRESS_API = process.env.API_URL ?? 'http://localhost:5000/api';

/**
 * pages/api/students/[id].ts
 * GET    /api/students/:id  — fetch one student
 * PUT    /api/students/:id  — update a student (admin only)
 * DELETE /api/students/:id  — remove a student (admin only)
 *
 * Demonstrates a dynamic API route — the [id] in the filename
 * becomes req.query.id at runtime, exactly like Express's :id param.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const token = req.cookies['erp_token'];
  const { id } = req.query as { id: string };

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  const ALLOWED_METHODS = ['GET', 'PUT', 'DELETE'];
  if (!ALLOWED_METHODS.includes(req.method ?? '')) {
    return res.status(405).json({ success: false, message: 'Method not allowed.' });
  }

  try {
    const fetchOptions: RequestInit = {
      method:  req.method,
      headers: {
        'Content-Type': 'application/json',
        Authorization:  `Bearer ${token}`,
      },
    };

    if (req.method === 'PUT') {
      fetchOptions.body = JSON.stringify(req.body);
    }

    const expressRes = await fetch(`${EXPRESS_API}/students/${id}`, fetchOptions);
    const data       = await expressRes.json();

    return res.status(expressRes.status).json(data);
  } catch {
    return res.status(503).json({ success: false, message: 'Backend unavailable.' });
  }
}
