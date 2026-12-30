import {Router} from "express"
import { authenticate } from "../../../middleware/auth.middleware.js"
import * as userController from "../controllers/user.controller.js"
import { validate } from "../../../middleware/validation.middleware.js"
import { addSellerProfileSchema, changeEmailSchema, changePasswordSchema, createAddressSchema, updateAddressSchema, updateProfileSchema } from "@repo/validation"

const router=Router()

router.get("/get-profile",authenticate,userController.getProfile)
router.post("/submit-seller-profile",authenticate,validate(addSellerProfileSchema),userController.submitSellerProfileApplication)
router.patch("/resubmit-seller-profile",authenticate,validate(addSellerProfileSchema),userController.resubmitSellerProfileApplication)
router.get("/get-addresses",authenticate,userController.getAddresses)
router.post("/create-address",authenticate,validate(createAddressSchema),userController.createAddress)
router.patch("/default-address/:addressId",authenticate,userController.makeAddressDefault)
router.delete("/delete-address/:addressId",authenticate,userController.deleteAddress)
router.get("/get-sessions",authenticate,userController.getAllSessions)
router.post("/change-password",authenticate,validate(changePasswordSchema),userController.changePassword)
router.patch("/update-profile",authenticate,validate(updateProfileSchema),userController.updateProfile)
router.patch("/update-address/:addressId",authenticate,validate(updateAddressSchema),userController.updateAddress)
router.post("/change-email",authenticate,validate(changeEmailSchema),userController.sendChangeEmailToken)
router.delete("/delete-account",authenticate,userController.deleteUserAccount)
router.patch("/deactivate-account",authenticate,userController.deactivateUserAccount);

export default router