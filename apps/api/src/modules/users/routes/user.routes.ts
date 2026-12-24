import {Router} from "express"
import { authenticate } from "../../../middleware/auth.middleware.js"
import * as userController from "../controllers/user.controller.js"
import { validate } from "../../../middleware/validation.middleware.js"
import { changePasswordSchema } from "@repo/validation"

const router=Router()


router.get("/get-sessions",authenticate,userController.getAllSessions)
router.post("/change-password",authenticate,validate(changePasswordSchema),userController.changePassword)


export default router