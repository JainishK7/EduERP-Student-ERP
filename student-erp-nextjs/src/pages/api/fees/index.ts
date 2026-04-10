import type { NextApiRequest, NextApiResponse } from 'next';
const EXPRESS_API = process.env.API_URL ?? 'http://localhost:5000/api';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const token = req.cookies['erp_token'];
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required.' });

  try {
    // Route /fees/my for GET or full list
    const isMy = req.query.my === '1';
    const url  = new URL(`${EXPRESS_API}/fees${isMy ? '/my' : ''}`);
    if (!isMy) {
      if (req.query.semester) url.searchParams.set('semester', String(req.query.semester));
      if (req.query.status)   url.searchParams.set('status',   String(req.query.status));
      url.searchParams.set('limit', '100');
    }
    const expressRes = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
    const data = await expressRes.json();
    return res.status(expressRes.status).json(data);
  } catch {
    return res.status(503).json({ success: false, message: 'Backend unavailable.' });
  }
}
