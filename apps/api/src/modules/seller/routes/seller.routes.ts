import {Router} from "express"
import { authenticate } from "../../../middleware/auth.middleware.js"
import * as sellerController from "../controllers/seller.controller.js"

const router=Router()

router.get("/get-seller-profile",authenticate,sellerController.getSellerProfile)


export default router