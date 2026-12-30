import { HTTP_STATUS } from "../../../common/constants/http.constants.js"
import ApiError from "../../../common/errors/app.error.js"
import { ErrorCode } from "../../../common/errors/error-codes.js"
import { findById } from "../../auth/repositories/auth.repository.js"
import { findSellerProfile } from "../../users/repositories/user.repository.js"
import * as sellerRepository from "../repositories/seller.repository.js" 
import { UpdateSellerProfileRequest } from "../types/seller.request.types.js"
import { GetSellerProfileResponse } from "../types/seller.response.types.js"

export const getSellerProfile=async(userId:string):Promise<GetSellerProfileResponse>=>{
    const user=await findById(userId)
    if(!user) throw new ApiError("user not found",HTTP_STATUS.NOT_FOUND,ErrorCode.USER_NOT_FOUND)
    const profile=await findSellerProfile(userId)
    if (!profile) throw new ApiError("seller profile not found",HTTP_STATUS.NOT_FOUND,ErrorCode.USER_NOT_FOUND);
    return {
        business_email:profile.business_email,
        business_name:profile.business_name,
        business_phone:profile.business_phone ?? undefined,
        tax_identifier:profile.tax_identifier ?? undefined,
        verification_status:profile.verification_status,
        rejection_reason:profile.rejection_reason ?? undefined
    }
}

export const updateSellerProfile=async(input:UpdateSellerProfileRequest,userId:string):Promise<void>=>{
    const user=await findById(userId)
    if(!user) throw new ApiError("user not found",HTTP_STATUS.NOT_FOUND,ErrorCode.USER_NOT_FOUND)
    await sellerRepository.updateSellerProfile(userId,input)
}


// Do somethign for this , when a user with [CUSTOMER,SELLER] deletes seller profile
// user is stil CUSTOMER
// But when a [SELLER] deletes seller profile, what should happen
export const deleteSellerProfile=async(userId:string):Promise<void>=>{
    const user=await findSellerProfile(userId)
    if(!user) throw new ApiError("user not found",HTTP_STATUS.NOT_FOUND,ErrorCode.USER_NOT_FOUND)
    await sellerRepository.deleteSellerProfile(userId)
}