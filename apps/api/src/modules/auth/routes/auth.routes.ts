import {Router} from "express"
import * as authController from "../controllers/auth.controller.js"
import { validate } from "../../../middleware/validation.middleware.js";
import { loginSchema, registerCustomerSchema, registerSellerSchema, resendVerificationTokenSchema, resetPasswordSchema, sendResetPasswordTokenSchema } from "@repo/validation"
import { authenticate } from "../../../middleware/auth.middleware.js";

const router=Router()

router.post("/register-customer",validate(registerCustomerSchema),authController.registerCustomer)
router.post("/register-seller",validate(registerSellerSchema),authController.registerSeller)
router.post("/login",validate(loginSchema),authController.loginUser)
router.get("/me",authenticate,authController.getCurrentUser)
router.post("/refresh-token",authController.handleRefreshToken)
router.post("/logout",authController.logoutUser)
router.post("/logout-sessions",authenticate,authController.logoutAllSessions)
router.post("/logout-session/:sessionId",authenticate,authController.logoutSession)
router.post("/verify-email",authController.verifyEmail);
router.post("/resend-verification-token",validate(resendVerificationTokenSchema),authController.resendVerificationToken)
router.post("/forgot-password",validate(sendResetPasswordTokenSchema),authController.sendResetPasswordToken)
router.post("/reset-password",validate(resetPasswordSchema),authController.resetPassword)

export default router;