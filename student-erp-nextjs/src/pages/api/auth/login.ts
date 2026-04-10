import type { NextApiRequest, NextApiResponse } from 'next';

const EXPRESS_API = process.env.API_URL ?? 'http://localhost:5000/api';

/**
 * pages/api/auth/login.ts
 * POST /api/auth/login
 *
 * Next.js API route that acts as a proxy to the Express backend.
 * The browser calls this endpoint — it never sees the Express URL.
 *
 * This demonstrates:
 *  - API routes as a proxy / BFF (Backend for Frontend)
 *  - Hiding the backend server from the browser
 *  - Setting secure cookies from server-side code
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    // Forward the request to Express
    const expressRes = await fetch(`${EXPRESS_API}/auth/login`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(req.body),
    });

    const data = await expressRes.json();

    if (!expressRes.ok) {
      return res.status(expressRes.status).json(data);
    }

    // Optionally set an httpOnly cookie here for added security
    // (in addition to the client-side cookie set by saveAuth())
    if (data.data?.token) {
      res.setHeader(
        'Set-Cookie',
        `erp_token_http=${data.data.token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 60 * 60}`,
      );
    }

    return res.status(200).json(data);
  } catch {
    return res.status(503).json({
      success: false,
      message: 'Backend service unavailable. Ensure Express is running on port 5000.',
    });
  }
}
