import { AddSellerProfileRequest, CreateAddressRequest, UpdateAddressRequest, UpdateProfileRequest } from "./user.request.types.js";

export interface GetAllSessionData{
    userId:string;
    expires_at:Date;
    limit:number;
    skip:number;
}


export interface ChangePasswordData{
    userId:string;
    password:string;
    token_version:number;
    hashedPassword:string;
    is_revoked:boolean
}

export interface UpdateProfileData extends UpdateProfileRequest {}

export interface UpdateAddressData extends UpdateAddressRequest {}

export interface CreateAddressData extends CreateAddressRequest{
    user_id:string;
    is_default: boolean;
}

export interface AddSellerProfileData extends AddSellerProfileRequest {
    user_id:string;
}