export interface GetSellerProfileApplicationsData{
    userId:string;
    expires_at:Date;
    limit:number;
    skip:number;
}

export interface RegisterAdminData{
    name:string;
    email:string;
    hashed_password:string;
    phone:string;
    roleId:string;
    token_hash:string;
}