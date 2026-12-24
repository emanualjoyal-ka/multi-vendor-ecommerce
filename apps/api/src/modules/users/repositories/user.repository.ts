import { prisma } from "@ecommerce/database";
import { ChangePasswordData, GetAllSessionData } from "../types/user.repository.types.js";

const sessionTable=prisma.userSession

export const getAllSessions=async(data:GetAllSessionData)=>{
    const [sessions,totalItems]=await Promise.all([
        sessionTable.findMany({
            skip:data.skip,
            take:data.limit,
            where:{
                user_id:data.userId,
                is_revoked:false,
                expires_at:{
                    gt:data.expires_at
                }
            },
            select:{
                id:true,
                created_at:true
            },
            orderBy:{
                created_at:"asc"
            }
        }),
        sessionTable.count({
            where:{
                is_revoked:false
            }
        })
    ])
    return {sessions,totalItems}
}


export const changePasswordAndRevokeSession=(data:ChangePasswordData)=>{
    return prisma.$transaction(async(tx)=>{
        await tx.user.update({
            where:{
                id:data.userId,
                password_hash:data.password,
                token_version:data.token_version
            },
            data:{
                password_hash:data.hashedPassword,
                password_changed_at:new Date(),
                token_version:{
                    increment:1
                }
            }
        })
        await tx.userSession.updateMany({
            where:{
                user_id:data.userId,
                is_revoked:false
            },
            data:{
                is_revoked:data.is_revoked,
                revoked_at:new Date()
            }
        })
    })
}