import express from 'express';
import cors from 'cors';
import { prisma } from '@ecommerce/database';
import { env } from './config/env.js';
import cookieParser from 'cookie-parser';
import errorHandler from './middleware/error.middleware.js';
import router from './routes/index.js';

const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true
  })
);

app.use(express.json());
app.use(cookieParser());

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
  });
});

app.use("/api/v1", router);


// Test PostgreSQL through Prisma
app.get('/api/v1/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Database error',
    });
  }
});

app.use(errorHandler)

export default app;
