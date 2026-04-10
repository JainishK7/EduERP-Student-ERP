/**
 * lib/api.ts
 * Server-side fetch wrapper used inside getServerSideProps.
 * Never runs in the browser — it calls the Express backend directly.
 */

const API_URL = process.env.API_URL ?? 'http://localhost:5000/api';

interface FetchOptions {
  method?:  'GET' | 'POST' | 'PUT' | 'DELETE';
  body?:    unknown;
  token?:   string;
}

export async function fetchFromExpress<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { method = 'GET', body, token } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message ?? `Request failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}
