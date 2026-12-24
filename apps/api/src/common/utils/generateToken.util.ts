import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import ApiError from "../errors/app.error.js";
import type { StringValue } from "ms";

export interface AccessTokenPayload {
  userId: string;
  role: string[];
  token_id:string;
  tokenVersion:number;
}

export interface RefreshTokenPayload {
  userId: string;
  token_id:string;
  tokenVersion: number;
}


export const generateAccessToken=(
  payload:AccessTokenPayload
)=>{
  return jwt.sign(
    payload,
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as StringValue,
    }
  );
}


export const generateRefreshToken=(payload:RefreshTokenPayload)=>{
  return jwt.sign(
    payload,
    env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as StringValue,
    }
  );
}


export const verifyAccessToken = (token: string) => {
  try {
    return jwt.verify(token,env.ACCESS_TOKEN_SECRET) as AccessTokenPayload;
  } catch (error) {
     if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      throw new ApiError("Invalid or expired access token", 401);
    }
    throw error
  }
  };


export const verifyRefreshToken =(token: string) => {
    try {
      return jwt.verify(token,env.REFRESH_TOKEN_SECRET) as RefreshTokenPayload;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      throw new ApiError("Invalid or expired refresh token", 401);
    }
    throw error;
    }
  };