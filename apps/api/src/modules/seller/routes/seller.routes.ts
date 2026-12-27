import {Router} from "express"
import { authenticate } from "../../../middleware/auth.middleware.js"
import * as sellerController from "../controllers/seller.controller.js"
import { updateSellerProfileSchema } from "@repo/validation"
import { validate } from "../../../middleware/validation.middleware.js"

const router=Router()

router.get("/get-seller-profile",authenticate,sellerController.getSellerProfile)
router.patch("/update-seller-profile",authenticate,validate(updateSellerProfileSchema),sellerController.updateSellerProfile)
router.delete("/delete-seller-profile",authenticate,sellerController.deleteSellerProfile)

export default router