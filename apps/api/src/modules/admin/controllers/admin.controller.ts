import { Request, Response } from "express";
import * as adminServices from "../services/admin.services.js"
import { sendResponse } from "../../../common/utils/api-response.util.js";
import { HTTP_STATUS } from "../../../common/constants/http.constants.js";

export const activateUserAccount=async(req:Request,res:Response)=>{
    const id=req.user!.user_id;
    await adminServices.activateUserAccount(id)
    return sendResponse(res,{
        statusCode:HTTP_STATUS.OK,
        message:"Account activated successfully"
    })
}