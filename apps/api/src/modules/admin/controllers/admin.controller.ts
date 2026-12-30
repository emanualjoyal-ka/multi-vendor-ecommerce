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
    const {userId}=req.params
    await adminServices.activateUserAccount(id,userId)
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


export const startSellerProfileReview=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id;
    const {sellerId}=req.params;
    await adminServices.startSellerProfileReview(userId,sellerId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Seller Profile Review has started"
    })
}


export const approveSellerProfile=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id;
    const {sellerId}=req.params;
    await adminServices.approveSellerProfile(userId,sellerId)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Seller Profile Application approved"
    })
}


export const rejectSellerProfile=async(req:Request,res:Response)=>{
    const userId=req.user!.user_id;
    const {sellerId}=req.params;
    await adminServices.rejectSellerProfile(userId,sellerId,req.body.rejection_reason)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Seller Profile Application rejected successfully",
    })
}