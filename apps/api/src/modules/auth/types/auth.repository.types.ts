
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