import {Router} from "express"
import { authenticate } from "../../../middleware/auth.middleware.js";
import * as adminController from "../controllers/admin.controller.js"
import { authorize } from "../../../middleware/authorize.middleware.js";
import { Role } from "@repo/shared";

const router=Router()

router.post("/register-admin",authenticate,authorize(Role.ADMIN),adminController.registerAdmin)
router.patch("/activate-account",authenticate,authorize(Role.ADMIN),adminController.activateUserAccount);
router.get("/get-seller-profiles",authenticate,authorize(Role.ADMIN),adminController.getSellerProfileApplications)
export default router