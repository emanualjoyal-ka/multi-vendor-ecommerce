import type { NextFunction, Request, Response } from "express";
import ApiError from "../common/errors/app.error.js";
import { Role } from "@repo/shared";
import { HTTP_STATUS } from "../common/constants/http.constants.js";
import { ErrorCode } from "../common/errors/error-codes.js";


export const authorize=(...allowedRoles:Role[])=>{ 
    return (req:Request,_res:Response,next:NextFunction)=>{
        if(!req.user) throw new ApiError("Unauthorized",HTTP_STATUS.UNAUTHORIZED,ErrorCode.UNAUTHORIZED)
        const hasPermission = req.user.role.some(role =>allowedRoles.includes(role));
        if (!hasPermission) throw new ApiError("Forbidden", HTTP_STATUS.FORBIDDEN, ErrorCode.FORBIDDEN);
        next();
    }
}
