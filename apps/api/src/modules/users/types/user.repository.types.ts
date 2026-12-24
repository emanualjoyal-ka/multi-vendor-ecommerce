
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