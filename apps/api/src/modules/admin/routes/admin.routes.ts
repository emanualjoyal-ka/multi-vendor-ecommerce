import {Router} from "express"
import { authenticate } from "../../../middleware/auth.middleware.js";
import * as adminController from "../controllers/admin.controller.js"
import { authorize } from "../../../middleware/authorize.middleware.js";
import { Role } from "@repo/shared";
import { validate } from "../../../middleware/validation.middleware.js";
import { rejectSellerProfileApplicationSchema } from "@repo/validation";

const router=Router()

router.post("/register-admin",authenticate,authorize(Role.ADMIN),adminController.registerAdmin)
router.patch("/activate-account/:userId",authenticate,authorize(Role.ADMIN),adminController.activateUserAccount);
router.get("/get-seller-profiles",authenticate,authorize(Role.ADMIN),adminController.getSellerProfileApplications)
router.patch("/seller-application/:sellerId/start-review",authenticate,authorize(Role.ADMIN),adminController.startSellerProfileReview);
router.patch("/seller-application/:sellerId/approve",authenticate,authorize(Role.ADMIN),adminController.approveSellerProfile)
router.patch("/seller-application/:sellerId/reject",authenticate,authorize(Role.ADMIN),validate(rejectSellerProfileApplicationSchema),adminController.rejectSellerProfile)

export default router