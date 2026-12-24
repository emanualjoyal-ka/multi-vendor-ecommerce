import type { Request, Response, NextFunction } from "express";
import ApiError from "../common/errors/app.error.js";
import { HTTP_STATUS } from "../common/constants/http.constants.js";
import { verifyAccessToken } from "../common/utils/generateToken.util.js";
import { ErrorCode } from "../common/errors/error-codes.js";
import { findSession, findUser } from "../modules/auth/repositories/auth.repository.js";

export const authenticate=async(req: Request,_res: Response,next: NextFunction)=> {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader?.startsWith("Bearer ")) throw new ApiError("Access token is required", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    const token = authHeader.split(" ")[1];
    if(!token) throw new ApiError("Access token is required",HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED);
    const payload = verifyAccessToken(token);
    const user = await findUser({userId:payload.userId,is_deleted:false,is_active:true})
    if (!user) throw new ApiError("Account not found or deleted",HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    if (payload.tokenVersion !== user.token_version) throw new ApiError("Session expired. Please login again.", HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    const session=await findSession({
        userId:user.id,
        token_id:payload.token_id,
        is_revoked:false,
        expiresAt:new Date()
    })
    if (!session) throw new ApiError("Session expired",HTTP_STATUS.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
    req.user = {
      user_id: user.id,
      token_id:payload.token_id,
      role: user.roles.map((userRole)=>userRole.role.name),
      tokenVersion: user.token_version
    };
    next();
}