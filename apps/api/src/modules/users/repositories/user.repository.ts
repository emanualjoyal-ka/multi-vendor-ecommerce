import { prisma } from "@ecommerce/database";
import { AddSellerProfileData, ChangePasswordData, CreateAddressData, GetAllSessionData, UpdateAddressData, UpdateProfileData } from "../types/user.repository.types.js";
import ApiError from "../../../common/errors/app.error.js";
import { HTTP_STATUS } from "../../../common/constants/http.constants.js";
import { AccountTokenPurpose, SellerVerificationStatus } from "../../../../../../packages/database/generated/prisma/enums.js";

const sessionTable=prisma.userSession
const userTable=prisma.user
const addressTable=prisma.address
const sellerTable=prisma.sellerProfile


export const getProfile=(userId:string)=>{
    return userTable.findUnique({
        where:{
            id:userId,
            is_deleted:false
        },
        select:{
            name:true,
            email:true,
            phone:true,
            is_email_verified:true,
            roles:{
                include:{
                    role:{
                        select:{
                            name:true
                        }
                    }
                }
            }
        }
    })
}


export const findSellerProfile=(userId:string)=>{
    return sellerTable.findUnique({
        where:{
            user_id:userId
        }
    })
}

export const submitSellerProfileApplication=(data:AddSellerProfileData)=>{
    return sellerTable.create({
        data
    })
}


export const resubmitSellerProfileApplication=(data:AddSellerProfileData)=>{
    return sellerTable.update({
        where:{
            user_id:data.user_id
        },
        data:{
            business_email:data.business_email,
            business_name:data.business_name,
            business_phone:data.business_phone,
            tax_identifier:data.tax_identifier,
            rejection_reason:null,
            verification_status:SellerVerificationStatus.PENDING
        }
    })
}


export const getAddresses=async(userId:string)=>{
    const [addresses,count]=await Promise.all([
        addressTable.findMany({
            where:{
                user_id:userId
            },
            omit:{
                user_id:true,
                created_at:true,
                updated_at:true
            },
            orderBy:{
                created_at:"asc"
            }
        }),
        addressTable.count({
            where:{
                user_id:userId
            }
        })
    ])
    return {addresses,count}
}

export const getAddressCount=(userId:string)=>{
    return addressTable.count({
        where:{
            user_id:userId
        }
    })
}

export const createAddress=(data:CreateAddressData)=>{
    return addressTable.create({
        data
    })
}

export const makeAddressDefault=(userId:string,addressId:string)=>{
    return prisma.$transaction(async(tx)=>{
        await tx.address.updateMany({
            where: {
                user_id: userId
            },
            data: {
                is_default: false
            }
        }),
        await tx.address.update({
            where: {
                id: addressId,
                user_id: userId
            },
            data: {
                is_default: true
            }
        })
    }
);
}


export const findAddressById = (userId: string, addressId: string) => {
    return addressTable.findFirst({
        where: {
            id: addressId,
            user_id: userId
        }
    });
};


export const deleteAddress=(userId:string,addressId:string,isDefault:boolean)=>{
    return prisma.$transaction(async(tx)=>{
        await tx.address.delete({
            where:{
                id:addressId,
                user_id:userId
            }
        })
        if(isDefault){
            const nextAddress=await tx.address.findFirst({
                where:{
                    user_id:userId
                },
                orderBy:{
                    created_at:"asc"
                }
            })
            if(nextAddress){
                await tx.address.update({
                    where:{
                        id:nextAddress.id
                    },
                    data:{
                        is_default:true
                    }
                })
            }
        }
    })
}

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


export const changePasswordAndRevokeSession=(data:ChangePasswordData):Promise<void>=>{
    return prisma.$transaction(async(tx)=>{
        const updatedUser=await tx.user.updateMany({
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
        if(updatedUser.count==0) throw new ApiError("Password was changed by another request. Please try again.",HTTP_STATUS.CONFLICT)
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


export const updateProfile = (userId: string,data: UpdateProfileData) => {
    return prisma.user.update({
        where: {
            id: userId
        },
        data
    });
};

export const updateAddress = (userId: string,data: UpdateAddressData) => {
    const { addressId, ...addressData } = data;
    return prisma.address.updateMany({
        where: {
            id: addressId,
            user_id: userId
        },
        data: addressData
    });
};


export const createEmailChangeToken = async (userId: string,newEmail: string,tokenHash: string) => {
    return prisma.$transaction(async (tx) => {
        await tx.user.update({
            where: {
                id: userId
            },
            data: {
                pending_email: newEmail
            }
        });
        await tx.accountToken.deleteMany({
            where: {
                user_id: userId,
                purpose: AccountTokenPurpose.EMAIL_CHANGE
            }
        });
        return tx.accountToken.create({
            data: {
                user_id: userId,
                token_hash: tokenHash,
                purpose: AccountTokenPurpose.EMAIL_CHANGE,
                expires_at: new Date(Date.now() + 30 * 60 * 1000)
            }
        });
    });
};


export const deleteUserAccount=async(userId:string)=>{
    return prisma.$transaction(async(tx)=>{
        await tx.user.update({
            where:{
                id:userId
            },
            data:{
                is_deleted:true,
                deleted_at:new Date(),
                token_version:{
                    increment:1
                }
            }
        })
        await tx.userSession.updateMany({
            where:{
                user_id:userId,
                is_revoked:false
            },
            data:{
                is_revoked:true,
                revoked_at:new Date()
            }
        })
        await tx.accountToken.updateMany({
            where:{
                user_id:userId,
                used_at:null
            },
            data:{
                used_at:new Date()
            }
        })
    })
}


export const deactivateUserAccount=(userId:string)=>{
    return prisma.$transaction(async(tx)=>{
        await tx.user.update({
            where:{
                id:userId
            },
            data:{
                is_active:false,
                token_version:{
                    increment:1
                }
            }
        })
        await tx.userSession.updateMany({
            where:{
                user_id:userId,
                is_revoked:false
            },
            data:{
                is_revoked:true
            }
        })
    })
}