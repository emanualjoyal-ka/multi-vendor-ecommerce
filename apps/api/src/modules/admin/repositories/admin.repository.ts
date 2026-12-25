import { prisma } from "@ecommerce/database"

const userTable=prisma.user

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