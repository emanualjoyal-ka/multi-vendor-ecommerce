import { Request, Response } from "express";
import { HTTP_STATUS } from "../../../common/constants/http.constants.js";
import { sendResponse } from "../../../common/utils/api-response.util.js";
import * as userServices from "../services/user.service.js"
import { clearAuthCookies } from "../../../common/utils/cookie.util.js";

export const getAllSessions=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 5);
    const data=await userServices.getAllSessions(userId,page,limit);
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data
    })
}

export const changePassword=async (req:Request,res:Response)=>{
    const userId=req.user?.user_id;
    const {currentPassword,newPassword}=req.body;
    await userServices.changePassword(userId,currentPassword,newPassword);
    clearAuthCookies(res);
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Password Changed,please login again"
    })
}