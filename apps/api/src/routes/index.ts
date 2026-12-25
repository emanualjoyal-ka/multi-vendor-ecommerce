import { Router } from "express";
import { userRoutes } from "../modules/users/index.js";
import { authRoutes } from "../modules/auth/index.js";
import { adminRoutes } from "../modules/admin/index.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/user", userRoutes);
router.use("/admin",adminRoutes)

export default router;
