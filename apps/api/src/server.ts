import { prisma } from '@ecommerce/database';
import app from './app.js';
import { env } from './config/env.js';

const PORT = env.PORT;

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('Database connected');
    app.listen(PORT, () => {
      console.log(`SERVER is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();
