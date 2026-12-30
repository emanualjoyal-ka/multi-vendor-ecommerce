import { prisma } from "@ecommerce/database"
import { AccountTokenPurpose, SellerVerificationStatus } from "../../../../../../packages/database/generated/prisma/enums.js"
import { RegisterAdminData } from "../types/admin.repository.types.js"
import ApiError from "../../../common/errors/app.error.js"
import { HTTP_STATUS } from "../../../common/constants/http.constants.js"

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
    return prisma.$transaction(async(tx)=>{
        const user=await tx.user.create({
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

        await tx.accountToken.create({
            data: {
                token_hash:input.token_hash,
                purpose:AccountTokenPurpose.EMAIL_VERIFICATION,
                user_id: user.id,
                expires_at:new Date(Date.now() + 30 * 60 * 1000)
            },
        });
        return user;
    })
}


export const startSellerProfileReview =async (sellerId: string) => {
    const result=await sellerTable.updateMany({
        where: {
            user_id: sellerId,
            verification_status: SellerVerificationStatus.PENDING
        },
        data: {
            verification_status: SellerVerificationStatus.UNDER_REVIEW
        }
    });
    if (result.count === 0) throw new ApiError("Application is not pending or has already been processed",HTTP_STATUS.CONFLICT);
};



export const approveSellerProfile=async(sellerId:string)=>{
    const result=await sellerTable.updateMany({
        where:{
            user_id:sellerId
        },
        data:{
            verification_status:SellerVerificationStatus.APPROVED,
            approved_at:new Date()
        }
    })
    if (result.count === 0) throw new ApiError("Application is no longer under review",HTTP_STATUS.CONFLICT);

}


export const rejectSellerProfile=async(sellerId:string,rejection_reason:string)=>{
    const result=await sellerTable.updateMany({
        where:{
            user_id:sellerId
        },
        data:{
            verification_status:SellerVerificationStatus.REJECTED,
            rejection_reason
        }
    })
    if (result.count === 0) throw new ApiError("Application is no longer under review",HTTP_STATUS.CONFLICT);
}