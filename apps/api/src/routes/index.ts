import { Router } from "express";

import { userRoutes } from "../modules/users";
import { authRoutes } from "../modules/auth";
import { productRoutes } from "../modules/products";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/products", productRoutes);

export default router;
