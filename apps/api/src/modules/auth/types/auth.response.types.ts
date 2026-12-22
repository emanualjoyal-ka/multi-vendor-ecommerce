
export interface RegisterResponse{
    id:string;
    name:string;
    email:string;
    roles:string[];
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