import { Request, Response } from "express";
import * as sellerServices from "../services/seller.services.js"
import { sendResponse } from "../../../common/utils/api-response.util.js";
import { HTTP_STATUS } from "../../../common/constants/http.constants.js";

export const getSellerProfile=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id
    const data=await sellerServices.getSellerProfile(userId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data
    })
}


export const updateSellerProfile=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id
    await sellerServices.updateSellerProfile(req.body,userId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Seller Profile updates successfully"
    })
}


export const deleteSellerProfile=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id
    await sellerServices.deleteSellerProfile(userId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Seller Profile deleted successfully"
    })
}