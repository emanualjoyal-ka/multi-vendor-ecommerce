import { HTTP_STATUS } from "../../../common/constants/http.constants.js";
import ApiError from "../../../common/errors/app.error.js";
import { ErrorCode } from "../../../common/errors/error-codes.js";
import { LoginRequest, RegisterRequest } from "../types/auth.request.types.js"
import { GetUserResponse, LoginResponse, NewAccessTokenResponse, RegisterResponse } from "../types/auth.response.types.js"
import * as authRepository from "../repositories/auth.repository.js"
import { hashCredential, verifyCredential } from "../../../common/utils/hash-credential.js";
import { Role } from "@repo/shared";
import { generateAccountToken, hashAccountToken } from "../../../common/utils/account-token.util.js";
import { sendVerificationEmail } from "../../../config/email.config.js";
import { v4 as uuidv4 } from "uuid";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../../../common/utils/generateToken.util.js";


export const registerCustomer=async(input:RegisterRequest,role:Role.CUSTOMER):Promise<RegisterResponse>=>{
    const existingUser = await authRepository.findByEmail(input.email)
    if (existingUser) throw new ApiError("User already exists",HTTP_STATUS.CONFLICT,ErrorCode.EMAIL_ALREADY_EXISTS);
    const hashed_password = await hashCredential(input.password)
    const customerRole=await authRepository.findRole(role)
    if(!customerRole) throw new ApiError("CUSTOMER role not configured",HTTP_STATUS.CONFLICT)
    const {rawToken,tokenHash}=generateAccountToken();
    const user = await authRepository.registerCustomerWithVerification(
    {
      ...input,
      hashed_password,
      roleId:customerRole.id,
      token_hash: tokenHash,
    });
    // await sendVerificationEmail(input.email,rawToken) // Use BullMQ
    return {
        id:user.id,
        name:user.name,
        email:user.email,
        roles:user.roles.map((userRole)=>userRole.role.name)
    }
}


export const loginUser=async(input:LoginRequest):Promise<LoginResponse>=>{
    const existingUser=await authRepository.findByEmail(input.email)
    if(!existingUser) throw new ApiError("Invalid email or password",HTTP_STATUS.UNAUTHORIZED,ErrorCode.INVALID_CREDENTIALS)
    if(existingUser.lock_until && existingUser.lock_until > new Date()) throw new ApiError("Account is locker, Try again later",HTTP_STATUS.LOCKED,ErrorCode.ACCOUNT_LOCKED)
    const isMatch=await verifyCredential(existingUser.password_hash,input.password)
    if(!isMatch){
      await authRepository.increaseLoginAttempt(existingUser.id);
      if(existingUser.login_attempts >=5) await authRepository.lockUntil(existingUser.id);
      throw new ApiError("Invalid Password",HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED)
    }
    // if(!existingUser.is_email_verified) throw new ApiError("Please verify your email before loggin in",HTTP_STATUS.FORBIDDEN,ErrorCode.FORBIDDEN)
    if(!existingUser.is_active){
      if(!input.reactivate) throw new ApiError("Your account is deactivated, Please confirm reactivation",HTTP_STATUS.FORBIDDEN,ErrorCode.FORBIDDEN)
      await authRepository.reactivateAccount(existingUser.id)
    }
    await authRepository.resetLoginAttempt(existingUser.id)
    const token_id=uuidv4()
    const accessToken=generateAccessToken({userId: existingUser.id,role: existingUser.roles.map((UserRole)=>UserRole.role.name),token_id,tokenVersion: existingUser.token_version})
    const refreshToken=generateRefreshToken({userId: existingUser.id,token_id,tokenVersion: existingUser.token_version})
    const hashedRefreshToken=await hashCredential(refreshToken)
    await authRepository.createSession({
      user_id:existingUser.id,
      refresh_token_hash:hashedRefreshToken,
      token_id
    })
    return {
      user:{
        name:existingUser.name,
        email:existingUser.email,
        role:existingUser.roles.map((UserRole)=>UserRole.role.name)
      },
      accessToken,
      refreshToken
    }
}

export const getCurrentUser = async (userId: string): Promise<GetUserResponse> => {
  const user = await authRepository.findById(userId);
  if (!user) throw new ApiError("user not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.roles.map((userRole)=>userRole.role.name),
  };
};

export const handleRefreshToken = async (token: string): Promise<NewAccessTokenResponse> => {
    if (!token) throw new ApiError("No refresh token provided", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    const decoded = verifyRefreshToken(token);
    const user= await authRepository.findById(decoded.userId)
    if (!user) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    if (decoded.tokenVersion !== user.token_version) throw new ApiError("Session expired. Please login again.",HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED);
    const session= await authRepository.findSession({
      userId:user.id,
      token_id:decoded.token_id,
      is_revoked:false,
      expiresAt:new Date()
    })
    if (!session) throw new ApiError("Session expired", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    const isMatch = await verifyCredential(session.refresh_token_hash, token)
    if (!isMatch) {
        await authRepository.revokeSession({
          id:session.id,
          user_id:decoded.userId,
          refresh_token:session.refresh_token_hash,
          is_revoked:true
        })
        throw new ApiError("Refresh token reuse detected. Please login again.",HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    }
    const newRefreshToken = generateRefreshToken({userId: user.id,token_id: session.token_id,tokenVersion: user.token_version});
    const hashedNewRefreshToken = await hashCredential(newRefreshToken)
    const updatedSession = await authRepository.updateSession({
      id:session.id,
      user_id:user.id,
      token_id:decoded.token_id,
      refresh_token:session.refresh_token_hash,
      new_refresh_token:hashedNewRefreshToken,
      expires_at:new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    })
    if (!updatedSession) {
        await authRepository.revokeSession({
          id:session.id,
          user_id:decoded.userId,
          refresh_token:session.refresh_token_hash,
          is_revoked:true
        })
        throw new ApiError("Refresh token is no longer valid. Please login again.",HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED);
    }
    const newAccessToken = generateAccessToken({userId: user.id,role: user.roles.map((userRole)=>userRole.role.name),token_id: session.token_id,tokenVersion: user.token_version});
    return {
        name: user.name,
        email: user.email,
        newAccessToken,
        newRefreshToken
    };
};

export const logoutUser = async (refreshToken: string): Promise<void> => {
    if (!refreshToken) throw new ApiError("No refresh token provided", HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED);
    const decoded = verifyRefreshToken(refreshToken);
    const user=await authRepository.findById(decoded.userId)
    if (!user) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    if (decoded.tokenVersion !== user.token_version) throw new ApiError("Session already expired", HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED);
    const session = await authRepository.findSession({
      userId:decoded.userId,
      token_id:decoded.token_id,
      is_revoked:false,
      expiresAt:new Date()
    })
    if (!session) throw new ApiError("Session not found", HTTP_STATUS.NOT_FOUND);
    const isMatch = await verifyCredential(session.refresh_token_hash,refreshToken)
    if (!isMatch) throw new ApiError("Invalid refresh token", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    const revokedSession = await authRepository.revokeSession({
          id:session.id,
          user_id:decoded.userId,
          refresh_token:session.refresh_token_hash,
          is_revoked:true
    })
    if (!revokedSession) throw new ApiError("Session already expired", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
};


export const logoutAllSessions = async (refreshToken: string): Promise<void> => {
    if (!refreshToken) throw new ApiError("No refresh token provided", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    const decoded = verifyRefreshToken(refreshToken);
    const user=await authRepository.findById(decoded.userId)
    if (!user) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED);
    if (decoded.tokenVersion !== user.token_version) throw new ApiError("Session already expired", HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED);
    const currentSession = await authRepository.findSession({
      userId:user.id,
      token_id:decoded.token_id,
      is_revoked:false,
      expiresAt:new Date()
    })
    if (!currentSession) throw new ApiError("Session not found", HTTP_STATUS.NOT_FOUND);
    const isMatch = await verifyCredential(currentSession.refresh_token_hash,refreshToken)
    if (!isMatch) throw new ApiError("Invalid refresh token", HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED);
    await authRepository.revokeAllSessions({
      user_id:user.id,
      token_version:decoded.tokenVersion
    })
};


export const logoutSession = async (userId: string | undefined,sessionId:unknown,refreshToken:string): Promise<void> => {
    if (!userId) throw new ApiError("Unauthorized", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    if (!sessionId || typeof sessionId !== "string") throw new ApiError("Invalid session ID", HTTP_STATUS.BAD_REQUEST);
    const session=await authRepository.revokeOneSession({
      id:sessionId,
      user_id:userId,
      is_revoked:true
    })
    if (!session) throw new ApiError("Session not found", HTTP_STATUS.NOT_FOUND);
};

// In Progress
export const verifyEmail = async (token: string): Promise<void> => {
  if (!token || typeof token !== "string") throw new ApiError("Invalid or expired verification link", HTTP_STATUS.BAD_REQUEST);
  const tokenHash = hashAccountToken(token);
  const accountToken = await accountTokenModel.findOne({tokenHash,purpose:{$in:["email_verification","email_change"]},usedAt: null,expiresAt: { $gt: new Date() }});
  if (!accountToken) throw new ApiError("Invalid or expired verification link", HTTP_STATUS.BAD_REQUEST);
  const session = await mongoose.startSession();
  try{
    await session.withTransaction(async () => {
        const consumedToken = await accountTokenModel.findOneAndUpdate(
        {_id: accountToken._id,usedAt: null,expiresAt: { $gt: new Date() },purpose:accountToken.purpose},
        {$set: {usedAt: new Date()}},
        {returnDocument: "after", // returns as updated data instead of old data
         session // says this operation belongs to the 'session' transaction or it executes outside transaction
        });
        if (!consumedToken) throw new ApiError("Invalid or expired verification link", HTTP_STATUS.BAD_REQUEST);
        const verifiedUser=await userModel.findById(consumedToken.userId).session(session);
        if(!verifiedUser) throw new ApiError("User not found",404);
        if(consumedToken.purpose==="email_verification"){
            if(verifiedUser.isEmailVerified) throw new ApiError("account already verified",400)
            verifiedUser.isEmailVerified=true;
            verifiedUser.emailVerifiedAt=new Date();
        }else if(consumedToken.purpose==="email_change"){
            if(!verifiedUser.pendingEmail) throw new ApiError("No Pending email change found",400)
            verifiedUser.email=verifiedUser.pendingEmail;
            verifiedUser.pendingEmail=null;
            verifiedUser.isEmailVerified=true;
            verifiedUser.emailVerifiedAt=new Date();
        }else{
            throw new ApiError("Invalid verification purpose",400)
        }
        await verifiedUser.save({session});
    });
 }finally{
        await session.endSession();
 }
};