import { prisma } from "@ecommerce/database"
import { SellerVerificationStatus } from "../../../../../../packages/database/generated/prisma/enums.js"
import { RegisterAdminData } from "../types/admin.repository.types.js"

const userTable=prisma.user
const sellerTable=prisma.sellerProfile

export const activateUserAccount=(userId:string)=>{
    return userTable.update({
        where:{
            id:userId
        },
        data:{
            is_active:true
        }
    })
}


export const getSellerProfileApplications=async(skip:number,limit:number)=>{
    const [applications,totalItems]=await Promise.all([
        sellerTable.findMany({
            skip,
            take:limit,
            where:{
                verification_status:SellerVerificationStatus.PENDING
            },
            orderBy:{
                created_at:"asc"
            }
        }),
        sellerTable.count({
            where:{
                verification_status:SellerVerificationStatus.PENDING
            }
        })
    ])
    return {applications,totalItems}
}


export const registerAdmin=(input:RegisterAdminData)=>{
    return userTable.create({
      data: {
        name: input.name,
        email: input.email,
        password_hash: input.hashed_password,
        phone:input.phone,
        roles: {
          create: {
            role_id: input.roleId,
          },
        },
      },
      include: {
        roles: {
          include: {
            role: true
          },
        },
      },
    });
}