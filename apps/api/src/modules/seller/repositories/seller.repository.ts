import { prisma } from "@ecommerce/database"
import { UpdateSellerProfileData } from "../types/seller.repository.types.js"


const sellerProfileTable=prisma.sellerProfile

export const updateSellerProfile=(user_id:string,data:UpdateSellerProfileData)=>{
    return sellerProfileTable.update({
        where:{
            user_id
        },
        data
    })
}


export const deleteSellerProfile=(userId:string)=>{
    return sellerProfileTable.delete({
        where:{
            user_id:userId
        }
    })
}