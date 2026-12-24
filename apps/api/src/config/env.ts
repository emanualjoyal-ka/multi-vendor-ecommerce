import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({
  path: path.resolve(currentDir, '../../../../.env'),
});

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  DATABASE_URL: z.string().min(1),
  NODE_ENV: z.enum(["development","production","test"]).default("development"),
  CLIENT_URL: z.url(),
  BACKEND_URL:z.url(),
  EMAIL_HOST:z.string().min(1),
  EMAIL_PORT:z.coerce.number().default(5000),
  EMAIL_ID:z.email(),
  EMAIL_PASSWORD:z.string().min(8),
  ACCESS_TOKEN_SECRET:z.string().min(1),
  ACCESS_TOKEN_EXPIRES_IN:z.string().min(1),
  REFRESH_TOKEN_SECRET:z.string().min(1),
  REFRESH_TOKEN_EXPIRES_IN:z.string().min(1)
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Invalid environment variables:', z.treeifyError(parsedEnv.error));
  throw new Error('Invalid environment configuration');
}

export const env = parsedEnv.data;
