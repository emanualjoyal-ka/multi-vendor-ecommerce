import {Router} from "express"
import { authenticate } from "../../../middleware/auth.middleware.js";
import * as adminController from "../controllers/admin.controller.js"
import { authorize } from "../../../middleware/authorize.middleware.js";
import { Role } from "@repo/shared";

const router=Router()

router.patch("/activate-account",authenticate,authorize(Role.ADMIN),adminController.activateUserAccount);


export default router