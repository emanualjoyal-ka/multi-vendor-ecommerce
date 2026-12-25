import { SellerVerificationStatus } from "../../../../../../packages/database/generated/prisma/enums.js";
import { AddSellerProfileRequest } from "../../users/types/user.request.types.js";


export interface GetSellerProfileResponse extends AddSellerProfileRequest{
    verification_status:SellerVerificationStatus;
    rejection_reason?:string;
}