import { HTTP_STATUS } from "../../../common/constants/http.constants.js";
import ApiError from "../../../common/errors/app.error.js";
import { ErrorCode } from "../../../common/errors/error-codes.js";
import { GetAllSessionResponse } from "../types/user.response.types.js";
import * as userRepository from "../repositories/user.repository.js"
import { hashCredential, verifyCredential } from "../../../common/utils/hash-credential.js";
import { findById } from "../../auth/repositories/auth.repository.js";


export const getAllSessions = async (userId: string,page: number,limit: number): Promise<GetAllSessionResponse> => {
    if (!userId) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1) throw new ApiError("Invalid pagination parameters", HTTP_STATUS.BAD_REQUEST);
    const safeLimit = Math.min(limit, 50);
    const skip = (page - 1) * safeLimit;
    const {sessions,totalItems}=await userRepository.getAllSessions({
        userId,
        expires_at:new Date(),
        limit,
        skip
    })
    const totalPages = Math.ceil(totalItems / safeLimit);
    return {
        data:sessions,
        pagination: {
            page,
            limit: safeLimit,
            totalItems,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
};


export const changePassword = async (userId: string | undefined,currentPassword: string,newPassword: string): Promise<void> => {
    if (!userId) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    const user = await findById(userId);
    if (!user) throw new ApiError("User not found", HTTP_STATUS.NOT_FOUND);
    const isMatch = await verifyCredential(user.password_hash,currentPassword);
    if (!isMatch) throw new ApiError("Current password is incorrect",HTTP_STATUS.BAD_REQUEST);
    const isSame = await verifyCredential(user.password_hash,newPassword);
    if (isSame) throw new ApiError("New password cannot be same as previous password",HTTP_STATUS.BAD_REQUEST);
    const hashedPassword = await hashCredential(newPassword);
    await userRepository.changePasswordAndRevokeSession({
        userId:user.id,
        password:user.password_hash,
        token_version:user.token_version,
        hashedPassword,
        is_revoked:true
    })
};