import type { NextFunction, Request, Response } from "express";
import { findSellerProfile } from "../modules/users/repositories/user.repository.js";
import ApiError from "../common/errors/app.error.js";
import { HTTP_STATUS } from "../common/constants/http.constants.js";
import { SellerVerificationStatus } from "../../../../packages/database/generated/prisma/enums.js";
import { ErrorCode } from "../common/errors/error-codes.js";

// For Approved Sellers only
export const authorizeApprovedSeller = async (req: Request,_res: Response,next: NextFunction) => {
    try {
        const userId = req.user!.user_id;
        const sellerProfile = await findSellerProfile(userId);
        if (!sellerProfile || sellerProfile.verification_status !== SellerVerificationStatus.APPROVED) throw new ApiError("Your seller account is not approved",HTTP_STATUS.FORBIDDEN,ErrorCode.FORBIDDEN);
        next();
    } catch (error) {
        next(error);
    }
};
