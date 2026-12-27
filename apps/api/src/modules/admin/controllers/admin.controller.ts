import { Request, Response } from "express";
import * as adminServices from "../services/admin.services.js"
import { sendResponse } from "../../../common/utils/api-response.util.js";
import { HTTP_STATUS } from "../../../common/constants/http.constants.js";



export const registerAdmin=async(req:Request,res:Response)=>{
    const id=req.user!.user_id;
    const data=await adminServices.registerAdmin(req.body,id)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.CREATED,
        data,
        message:"Admin created successfully"
    })
}


export const activateUserAccount=async(req:Request,res:Response)=>{
    const id=req.user!.user_id;
    await adminServices.activateUserAccount(id)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Account activated successfully"
    })
}

export const getSellerProfileApplications=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 5);
    const data=await adminServices.getSellerProfileApplications(userId,page,limit);
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        data
    })
}