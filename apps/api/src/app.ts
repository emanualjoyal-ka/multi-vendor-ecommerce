import express from "express";
import cors from "cors";

import { prisma } from "@ecommerce/database";

const app = express();

app.use(cors({
  origin: "http://localhost:3000"
}));

app.use(express.json());

// Test API
app.get("/api/health", (req, res) => {
  res.json({
    message: "API is working!"
  });
});

// Test PostgreSQL through Prisma
app.get("/api/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany();

    res.json(users);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error"
    });
  }
});

export default app;
