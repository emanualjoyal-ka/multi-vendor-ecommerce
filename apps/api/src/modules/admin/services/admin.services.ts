import { Role } from "@repo/shared";
import { HTTP_STATUS } from "../../../common/constants/http.constants.js";
import ApiError from "../../../common/errors/app.error.js";
import { ErrorCode } from "../../../common/errors/error-codes.js";
import { findByEmail, findById, findRole } from "../../auth/repositories/auth.repository.js";
import * as adminRepository from "../repositories/admin.repository.js"
import { GetSellerProfileApplicationsResponse, RegisterAdminResponse } from "../types/admin.response.types.js";
import { hashCredential } from "../../../common/utils/hash-credential.js";
import { RegisterAdminRequest } from "../types/admin.requet.types.js";
import { generateAccountToken } from "../../../common/utils/account-token.util.js";
import { sendVerificationEmail } from "../../../config/email.config.js";
import { findSellerProfile } from "../../users/repositories/user.repository.js";
import { SellerVerificationStatus } from "../../../../../../packages/database/generated/prisma/enums.js";



export const registerAdmin=async(input:RegisterAdminRequest,userId:string):Promise<RegisterAdminResponse>=>{
    if (!userId) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    const existingUser = await findByEmail(input.email)
    if (existingUser) throw new ApiError("User already exists",HTTP_STATUS.CONFLICT,ErrorCode.EMAIL_ALREADY_EXISTS);
    const hashed_password = await hashCredential(input.password)
    const adminRole=await findRole(Role.ADMIN)
    if(!adminRole) throw new ApiError("ADMIN role not configured",HTTP_STATUS.CONFLICT)
    const {rawToken,tokenHash}=generateAccountToken();
        const user = await adminRepository.registerAdmin(
    {
      ...input,
      hashed_password,
      roleId:adminRole.id,
      token_hash: tokenHash
    });
    // await sendVerificationEmail(input.email,rawToken) // Use BullMQ
    return {
        id:user.id,
        name:user.name,
        email:user.email,
        roles:user.roles.map((userRole)=>userRole.role.name)
    }
}


export const activateUserAccount = async (id:string,userId: unknown):Promise<void> => {
    if (!id) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    if (!userId || typeof userId !== "string") throw new ApiError("Invalid user ID", HTTP_STATUS.BAD_REQUEST);
    const user = await findById(userId)
    if (!user) throw new ApiError("User not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    if (user.is_active) throw new ApiError("Account is already active", HTTP_STATUS.BAD_REQUEST);
    await adminRepository.activateUserAccount(user.id)
};


export const getSellerProfileApplications=async(userId:string,page: number,limit: number):Promise<GetSellerProfileApplicationsResponse>=>{
    if (!userId) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1) throw new ApiError("Invalid pagination parameters", HTTP_STATUS.BAD_REQUEST);
    const safeLimit = Math.min(limit, 50);
    const skip = (page - 1) * safeLimit;
    const {applications,totalItems}=await adminRepository.getSellerProfileApplications(skip,limit)
    const totalPages = Math.ceil(totalItems / safeLimit);
    return {
        data:applications,
        pagination: {
            page,
            limit: safeLimit,
            totalItems,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
}


export const startSellerProfileReview = async (userId: string,sellerId: unknown): Promise<void> => {
    if (!userId) throw new ApiError("Unauthorized",HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED);
    if (!sellerId || typeof sellerId !== "string") throw new ApiError("Invalid seller ID",HTTP_STATUS.BAD_REQUEST);
    const profile = await findSellerProfile(sellerId);
    if (!profile) throw new ApiError("Application not found",HTTP_STATUS.NOT_FOUND);
    if (profile.verification_status !== SellerVerificationStatus.PENDING) throw new ApiError("Application is not available for review",HTTP_STATUS.BAD_REQUEST);
    await adminRepository.startSellerProfileReview(sellerId);
};



export const approveSellerProfile=async(userId:string,sellerId:unknown):Promise<void>=>{
    if (!userId) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    if (!sellerId || typeof sellerId !== "string") throw new ApiError("Invalid seller ID", HTTP_STATUS.BAD_REQUEST);
    const profile=await findSellerProfile(sellerId)
    if (!profile) throw new ApiError("Application not found", HTTP_STATUS.NOT_FOUND);
    if (profile.verification_status !== SellerVerificationStatus.UNDER_REVIEW) throw new ApiError("Application must be under review before approval",HTTP_STATUS.BAD_REQUEST);
    await adminRepository.approveSellerProfile(sellerId)
}


export const rejectSellerProfile=async(userId:string,sellerId:unknown,rejection_reason:string):Promise<void>=>{
    if (!userId) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    if (!sellerId || typeof sellerId !== "string") throw new ApiError("Invalid seller ID", HTTP_STATUS.BAD_REQUEST);
    const profile=await findSellerProfile(sellerId)
    if (!profile) throw new ApiError("Application not found", HTTP_STATUS.NOT_FOUND);
    if (profile.verification_status !== SellerVerificationStatus.UNDER_REVIEW) throw new ApiError("Application must be under review before rejection",HTTP_STATUS.BAD_REQUEST);
    await adminRepository.rejectSellerProfile(sellerId,rejection_reason)
}