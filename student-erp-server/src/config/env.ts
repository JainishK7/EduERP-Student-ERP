import dotenv from 'dotenv';
dotenv.config();

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required environment variable: ${key}`);
  return val;
}

export const ENV = {
  PORT:            parseInt(process.env.PORT ?? '5000', 10),
  MONGO_URI:       required('MONGO_URI'),
  JWT_SECRET:      required('JWT_SECRET'),
  JWT_EXPIRES_IN:  process.env.JWT_EXPIRES_IN ?? '7d',
  NODE_ENV:        process.env.NODE_ENV ?? 'development',
  CLIENT_URL:      process.env.CLIENT_URL ?? 'http://localhost:5173',
} as const;
