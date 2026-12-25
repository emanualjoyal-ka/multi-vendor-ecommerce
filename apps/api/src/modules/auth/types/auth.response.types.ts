
export interface RegisterCustomerResponse{
    id:string;
    name:string;
    email:string;
    roles:string[];
    verification_token:string;
}

export interface RegisterSellerResponse extends RegisterCustomerResponse{
    business_name:string;
    business_email:string;
}

export interface LoginResponse{
    user:{
        name:string;
        email:string;
        role:string[];
    }
    accessToken:string;
    refreshToken:string
}

export interface GetUserResponse{
    id:string;
    name:string;
    email:string;
    role:string[];
}


export interface NewAccessTokenResponse{
    name:string;
    email:string;
    newAccessToken:string;
    newRefreshToken:string;
}


export interface ResendVerificationTokenResponse{
    message:string;
    verification_token?:string;
}

export interface SendForgotPasswordResponse{
    message:string;
    reset_token?:string
}