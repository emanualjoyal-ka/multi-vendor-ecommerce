import { HTTP_STATUS } from "../../../common/constants/http.constants.js";
import ApiError from "../../../common/errors/app.error.js";
import { ErrorCode } from "../../../common/errors/error-codes.js";
import { addSellerProfileResponse, GetAddressesResponse, GetAllSessionResponse, GetProfileResponse, SendChangeEmailTokenResponse } from "../types/user.response.types.js";
import * as userRepository from "../repositories/user.repository.js"
import { hashCredential, verifyCredential } from "../../../common/utils/hash-credential.js";
import { findByEmail, findById } from "../../auth/repositories/auth.repository.js";
import { AddSellerProfileRequest, CreateAddressRequest, UpdateAddressRequest, UpdateProfileRequest } from "../types/user.request.types.js";
import { generateAccountToken } from "../../../common/utils/account-token.util.js";
import { sendVerificationEmail } from "../../../config/email.config.js";


export const getProfile=async(userId:string):Promise<GetProfileResponse>=>{
    const user=await userRepository.getProfile(userId)
    if (!user) throw new ApiError("user not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    return {
        name:user.name,
        email:user.email,
        phone:user.phone,
        is_email_verified:user.is_email_verified,
        roles:user.roles.map((userRole)=>userRole.role.name)
    }
}


export const submitSellerProfileApplication=async(userId:string,input:AddSellerProfileRequest):Promise<addSellerProfileResponse>=>{
    const userExists=await findById(userId)
    if (!userExists) throw new ApiError("user not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    const sellerProfileExists=await userRepository.findSellerProfile(userId)
    if (sellerProfileExists) throw new ApiError("Seller Profile already exists", HTTP_STATUS.CONFLICT);
    const user=await userRepository.submitSellerProfileApplication({
        user_id:userExists.id,
        ...input
    })
    return {
        business_name:user.business_name,
        business_email:user.business_email,
        business_phone:user.business_phone ?? undefined
    }
}


export const resubmitSellerProfileApplication=async(userId:string,input:AddSellerProfileRequest):Promise<addSellerProfileResponse>=>{
    const userExists=await findById(userId)
    if (!userExists) throw new ApiError("user not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    const sellerProfileExists=await userRepository.findSellerProfile(userId)
    if (!sellerProfileExists) throw new ApiError("Seller Profile doesn't exists", HTTP_STATUS.NOT_FOUND);
    const user=await userRepository.resubmitSellerProfileApplication({
        user_id:userExists.id,
        ...input
    })
    return {
        business_name:user.business_name,
        business_email:user.business_email,
        business_phone:user.business_phone
    }
}


export const getAddresses=async(userId:string):Promise<GetAddressesResponse>=>{
    const user=await findById(userId);
    if (!user) throw new ApiError("user not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    const {addresses,count}=await userRepository.getAddresses(user.id);
    return {
        addresses: addresses.map((address) => ({
            full_name: address.full_name,
            phone: address.phone,
            line1: address.line1,
            line2: address.line2 ?? undefined,
            city: address.city,
            state: address.state,
            postal_code: address.postal_code,
            country: address.country,
            is_default: address.is_default
        })),
        count
    }
}


export const createAddress=async(userId:string,input:CreateAddressRequest):Promise<void>=>{
    const user=await findById(userId);
    if (!user) throw new ApiError("user not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    const count=await userRepository.getAddressCount(user.id)
    if(count>=3) throw new ApiError("You can only have 3 addresses", HTTP_STATUS.BAD_REQUEST)
    await userRepository.createAddress({user_id:userId,is_default: count === 0,...input})
}


export const makeAddressDefault=async(userId:string,addressId:unknown):Promise<void>=>{
    if (!addressId || typeof addressId !== "string") throw new ApiError("Invalid address ID", HTTP_STATUS.BAD_REQUEST);
    const user=await findById(userId);
    if (!user) throw new ApiError("user not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    await userRepository.makeAddressDefault(userId,addressId)
}


export const deleteAddress=async(userId:string,addressId:unknown):Promise<void>=>{
    if (!addressId || typeof addressId !== "string") throw new ApiError("Invalid address ID", HTTP_STATUS.BAD_REQUEST);
    const user=await findById(userId);
    if (!user) throw new ApiError("user not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    const address=await userRepository.findAddressById(userId,addressId)
    if (!address) throw new ApiError("Address not found",HTTP_STATUS.NOT_FOUND);
    await userRepository.deleteAddress(userId,addressId,address.is_default)
}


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


export const updateProfile = async (data: UpdateProfileRequest,userId: string): Promise<void> => {
    const user = await findById(userId)
    if (!user) throw new ApiError("User not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    await userRepository.updateProfile(userId,data)
};

export const updateAddress = async (data: UpdateAddressRequest,userId: string): Promise<void> => {
    const user = await findById(userId);
    if (!user) throw new ApiError("User not found",HTTP_STATUS.NOT_FOUND,ErrorCode.USER_NOT_FOUND);
    await userRepository.updateAddress(userId, data);
};


export const sendChangeEmailToken = async (userId: string,newEmail: string): Promise<SendChangeEmailTokenResponse> => {
    const user = await findById(userId)
    if (!user) throw new ApiError("User not found", HTTP_STATUS.NOT_FOUND);
    if (user.email === newEmail) throw new ApiError("This is already your email", HTTP_STATUS.BAD_REQUEST);
    const existingUser = await findByEmail(newEmail)
    if (existingUser && existingUser.id !== user.id) throw new ApiError("Email already exists", HTTP_STATUS.CONFLICT);
    const { rawToken, tokenHash } = generateAccountToken();
    await userRepository.createEmailChangeToken(
        user.id,
        newEmail,
        tokenHash
    );
    // await sendVerificationEmail(newEmail, rawToken);
    return {
        message:"Verification email sent successfully",
        verificationToken:rawToken
    };
};


export const deleteUserAccount = async (userId: string):Promise<void> => {
    const user = await findById(userId)
    if (!user) throw new ApiError("User not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    await userRepository.deleteUserAccount(user.id)
};


export const deactivateUserAccount = async (userId: string):Promise<void> => {
    const user = await findById(userId)
    if (!user) throw new ApiError("User not found", HTTP_STATUS.NOT_FOUND,ErrorCode.USER_NOT_FOUND);
    if (!user.is_active) throw new ApiError("Account is already deactivated", HTTP_STATUS.BAD_REQUEST);
    await userRepository.deactivateUserAccount(user.id)
};