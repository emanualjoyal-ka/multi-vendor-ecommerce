import { Router } from "express";
import { userRoutes } from "../modules/users/index.js";
import { authRoutes } from "../modules/auth/index.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/user", userRoutes);

export default router;
