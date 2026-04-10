import { Response } from 'express';

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200,
): Response {
  return res.status(statusCode).json({ success: true, message, data });
}

export function sendPaginated<T>(
  res: Response,
  data: T[],
  total: number,
  page: number,
  limit: number,
): Response {
  return res.status(200).json({ success: true, data, total, page, limit });
}

export function sendError(
  res: Response,
  message = 'Internal server error',
  statusCode = 500,
  errors?: unknown,
): Response {
  return res.status(statusCode).json({ success: false, message, errors });
}
