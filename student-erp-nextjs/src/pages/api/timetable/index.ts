import type { NextApiRequest, NextApiResponse } from 'next';
const EXPRESS_API = process.env.API_URL ?? 'http://localhost:5000/api';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const token = req.cookies['erp_token'];
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required.' });

  try {
    const url = new URL(`${EXPRESS_API}/timetable`);
    if (req.query.semester) url.searchParams.set('semester', String(req.query.semester));
    if (req.query.department) url.searchParams.set('department', String(req.query.department));
    const expressRes = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } });
    const data = await expressRes.json();
    return res.status(expressRes.status).json(data);
  } catch {
    return res.status(503).json({ success: false, message: 'Backend unavailable.' });
  }
}
