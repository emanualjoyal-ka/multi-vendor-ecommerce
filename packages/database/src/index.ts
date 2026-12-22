import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { env } from '../../../apps/api/src/config/env.js';

console.log({
    databaseUrlExists: Boolean(process.env.DATABASE_URL),
    databaseUrlType: typeof process.env.DATABASE_URL,
    from_env:process.env.DATABASE_URL
});

const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
});

export const prisma = new PrismaClient({
  adapter,
});

