import { Request, Response } from "express";
import { HTTP_STATUS } from "../../../common/constants/http.constants.js";
import { sendResponse } from "../../../common/utils/api-response.util.js";
import * as userServices from "../services/user.service.js"
import { clearAuthCookies } from "../../../common/utils/cookie.util.js";


export const getProfile=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id;
    const data=await userServices.getProfile(userId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data
    })
}


export const submitSellerProfileApplication=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id;
    const data=await userServices.submitSellerProfileApplication(userId,req.body)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.CREATED,
        message:"Application submitted, we will review your application and approve soon",
        data
    })
}


export const resubmitSellerProfileApplication=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id;
    const data=await userServices.resubmitSellerProfileApplication(userId,req.body)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.CREATED,
        message:"Application submitted, we will review your application and approve soon",
        data
    })
}


export const getAddresses=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id;
    const data=await userServices.getAddresses(userId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data
    })
}

export const createAddress=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id
    await userServices.createAddress(userId,req.body)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.CREATED,
        message:"Your address has been added"
    })
}


export const makeAddressDefault=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id
    const {addressId}=req.params
    await userServices.makeAddressDefault(userId,addressId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Default address updated"
    })
}


export const deleteAddress=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id
    const {addressId}=req.params
    await userServices.deleteAddress(userId,addressId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Address deleted successfully"
    })
}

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


export const updateProfile=async(req:Request,res:Response)=>{
    const id=req.user!.user_id;
    await userServices.updateProfile(req.body,id)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Profile has updated"
    })
}


export const updateAddress = async (req: Request,res: Response) => {
    const userId = req.user!.user_id;
    const addressId = req.params.addressId;
    const data = {...req.body,addressId};
    await userServices.updateAddress(data, userId);
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Address updated successfully"
    })
};


export const sendChangeEmailToken=async(req:Request,res:Response)=>{
    const id=req.user!.user_id;
    const response=await userServices.sendChangeEmailToken(id,req.body.email)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data:response
    })
}


export const deleteUserAccount=async(req:Request,res:Response)=>{
    const id=req.user!.user_id;
    await userServices.deleteUserAccount(id)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Your account has been deleted"
    })
}


export const deactivateUserAccount=async(req:Request,res:Response)=>{
    const id=req.user!.user_id;
    await userServices.deactivateUserAccount(id)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Account deactivated successfully"
    })
}