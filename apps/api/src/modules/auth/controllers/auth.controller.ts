import { Request, Response } from "express"
import * as authServices from "../services/auth.service.js"
import { sendResponse } from "../../../common/utils/api-response.util.js"
import { HTTP_STATUS } from "../../../common/constants/http.constants.js"
import { clearAuthCookies, refreshCookieOptions } from "../../../common/utils/cookie.util.js"

export const registerCustomer=async(req:Request,res:Response)=>{
    const user=await authServices.registerCustomer(req.body)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.CREATED,
        message:"Customer created successfully",
        data:user
    })
}


export const registerSeller=async(req:Request,res:Response)=>{
    const user=await authServices.registerSeller(req.body)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.CREATED,
        message:"Application submitted, we will review your application and approve soon, You can continue using, browse products and order products",
        data:user
    })
}


export const loginUser=async(req:Request,res:Response)=>{
    const {user,accessToken,refreshToken}=await authServices.loginUser(req.body);
    res.cookie("refreshToken",refreshToken,refreshCookieOptions)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Logged in successfully",
        data:{
            user,
            accessToken
        }
    })
}

export const getCurrentUser=async(req:Request,res:Response)=>{
    const id=req.user!.user_id;
    const user=await authServices.getCurrentUser(id)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data:user
    })
}

export const handleRefreshToken=async(req:Request,res:Response)=>{
     const token=req.cookies?.refreshToken;
     const {newRefreshToken,...user}=await authServices.handleRefreshToken(token);
     res.cookie("refreshToken",newRefreshToken,refreshCookieOptions)
     return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data:user
     })
}

export const logoutUser=async(req:Request,res:Response)=>{
    const token=req.cookies?.refreshToken;
    if(token) await authServices.logoutUser(token);
    clearAuthCookies(res)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Logged out successfully"
    })
}

export const logoutAllSessions=async(req:Request,res:Response)=>{
    const token=req.cookies?.refreshToken;
    if(token) await authServices.logoutAllSessions(token);
    clearAuthCookies(res);
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Successfully logged out from all devices"
    })
}

export const logoutSession=async (req:Request,res:Response)=>{
    const {sessionId}=req.params;
    const userId=req.user?.user_id;
    await authServices.logoutSession(userId,sessionId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Logged out from device successfully"
    })
}

export const verifyEmail = async (req: Request,res: Response) => {
    const { token } = req.query;
    await authServices.verifyEmail(token as string);
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message: "Email verified successfully"
    })
};


export const resendVerificationToken = async (req: Request,res: Response) => {
    const { email } = req.body;
    const result = await authServices.resendVerificationToken(email);
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data:result
    })
};


export const sendResetPasswordToken = async (req: Request,res: Response) => {
    const { email } = req.body;
    const result = await authServices.sendResetPasswordToken(email);
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data:result
    })
};


export const resetPassword = async (req: Request,res: Response,) => {
    const {token,newPassword} = req.body;
    await authServices.resetPassword(token,newPassword);
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Password reset successfully. Please log in"
    })
};