import { AccountTokenPurpose, Prisma, User } from "../../../../../../packages/database/generated/prisma/client.js";

export interface RegisterCustomerData{
    name:string;
    email:string;
    hashed_password:string;
    phone:string;
}

export interface VerificationData{
    token_hash:string;
}

export interface RegisterCustomerWithVerification extends RegisterCustomerData, VerificationData{
    roleId:string;
}

export interface RegisterSellerWithVerification extends RegisterCustomerData,VerificationData{
    roleId:string[];
    business_name:string;
    business_email:string;
    business_phone?:string;
    tax_identifier?:string;
}

export interface CreateSession{
    user_id:string;
    refresh_token_hash:string;
    token_id:string;
}

export interface UserData{
    userId:string;
    is_deleted:boolean;
    is_active:boolean;
}

export interface SessionData{
    userId:string;
    token_id:string;
    is_revoked:boolean;
    expiresAt:Date;
}

export interface RevokeOneSession{
    id:string;
    user_id:string;
    is_revoked:boolean;
}

export interface RevokeSessionData extends RevokeOneSession{
    refresh_token:string;
}


export interface UpdateSession{
    id:string;
    user_id:string;
    token_id:string;
    refresh_token:string;
    expires_at:Date,
    new_refresh_token:string;
}

export interface RevokeAllSessionsData{
    user_id:string;
    token_version:number;
}


export type VerifyAccountCallback = (
  tx: Prisma.TransactionClient,
  data: {
    consumedToken: {
      count: number;
    };
    verifiedUser: User | null;
  }
) => Promise<void>;


export interface CreateAccountTokenData{
    userId:string;
    tokenHash:string;
    purpose:AccountTokenPurpose,
    expires_at:Date
}

export interface ChangePasswordData{
    id:string;
    purpose:AccountTokenPurpose,
    hashedPassword:string
}