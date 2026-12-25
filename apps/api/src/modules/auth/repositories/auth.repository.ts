import { prisma } from "@ecommerce/database"
import { Role } from "@repo/shared"
import { ChangePasswordData, CreateAccountTokenData, CreateSession, RegisterCustomerWithVerification, RegisterSellerWithVerification, RevokeAllSessionsData, RevokeOneSession, RevokeSessionData, SessionData, UpdateSession, UserData, VerifyAccountCallback } from "../types/auth.repository.types.js"
import { AccountTokenPurpose } from "../../../../../../packages/database/generated/prisma/enums.js"
import { AccountToken } from "../../../../../../packages/database/generated/prisma/client.js"
import ApiError from "../../../common/errors/app.error.js"
import { HTTP_STATUS } from "../../../common/constants/http.constants.js"

const userTable=prisma.user
const roleTable=prisma.role
const sessionTable=prisma.userSession
const accountTable=prisma.accountToken

export const findByEmail=(email:string)=>{
    return userTable.findUnique({
      where:{
        email,
        is_deleted:false
      },
      include:{
        roles:{
          include:{
            role:true
          }
        }
      }
    })
}

export const findById=(userId:string)=>{
  return userTable.findUnique({
    where:{
      id:userId
    },
    include:{
      roles:{
        include:{
          role:true
        }
      }
    }
  })
}

export const findUser=(data:UserData)=>{
  return userTable.findUnique({
    where:{
      id:data.userId,
      is_deleted:data.is_deleted,
      is_active:data.is_active
    },
    include:{
      roles:{
        include:{
          role:true
        }
      }
    }
    })
}

export const findSession=(data:SessionData)=>{
  return sessionTable.findFirst({
    where:{
      user_id:data.userId,
      token_id:data.token_id,
      is_revoked:data.is_revoked,
      expires_at:{
        gt:data.expiresAt
      }
    }
  })
}

export const findRole=(role:Role)=>{
    return roleTable.findUnique({where:{name:role}})
}

export const registerCustomerWithVerification = async (input: RegisterCustomerWithVerification) => {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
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
  });
};


export const registerSellerWithVerification = async (input: RegisterSellerWithVerification) => {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        password_hash: input.hashed_password,
        phone:input.phone,
        roles: {
          create: input.roleId.map((roleId) => ({
            role_id: roleId
          }))
        },
        seller_profile:{
          create:{
            business_name: input.business_name,
            business_email: input.business_email,
            business_phone: input.business_phone,
            tax_identifier: input.tax_identifier
          }
        }
      },
      include: {
        roles: {
          include: {
            role: true
          },
        },
        seller_profile:{
          select:{
            business_email:true,
            business_name:true
          }
        }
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
  });
};


export const increaseLoginAttempt = async (userId: string) => {
    return userTable.update({
        where: {
            id: userId
        },
        data: {
            login_attempts: {
                increment: 1
            }
        }
    });
};

export const lockUntil=(userId:string)=>{
  return userTable.update({
    where:{
      id:userId
    },
    data:{
      lock_until:new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  })
}

export const reactivateAccount=(userId:string)=>{
  return userTable.update({
    where:{
      id:userId
    },
    data:{
      is_active:true,
      token_version:{
        increment:1
      }
    }
  })
}

export const resetLoginAttempt = async (userId: string) => {
    return userTable.update({
        where: {
            id: userId
        },
        data: {
            login_attempts: 0,
            lock_until: null
        }
    });
};


export const createSession=(data:CreateSession)=>{
  return sessionTable.create({
    data:{
      user_id:data.user_id,
      refresh_token_hash:data.refresh_token_hash,
      token_id:data.token_id,
      expires_at:new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    }
  })
}

export const revokeSession=(data:RevokeSessionData)=>{
  return sessionTable.update({
    where:{
      id:data.id,
      user_id:data.user_id,
      refresh_token_hash:data.refresh_token,
      is_revoked:false
    },
    data:{
      is_revoked:data.is_revoked,
      revoked_at:new Date()
    }
  })
}

export const revokeOneSession=(data:RevokeOneSession)=>{
  return sessionTable.update({
    where:{
      id:data.id,
      user_id:data.user_id,
      is_revoked:false
    },
    data:{
      is_revoked:data.is_revoked,
      revoked_at:new Date()
    }
  })
}

export const updateSession=(data:UpdateSession)=>{
  return sessionTable.update({
    where:{
      id:data.id,
      user_id:data.user_id,
      token_id:data.token_id,
      refresh_token_hash:data.refresh_token,
      is_revoked:false,
      expires_at:{
        gt:new Date()
      }
    },
    data:{
      refresh_token_hash:data.new_refresh_token,
      expires_at:data.expires_at
    }
  })
}

export const revokeAllSessions=(data:RevokeAllSessionsData)=>{
  return prisma.$transaction(async(tx)=>{
    await tx.user.update({
      where:{
        id:data.user_id,
        token_version:data.token_version
      },
      data:{
        token_version:{
          increment:1
        }
      }
    })
    await sessionTable.updateMany({
      where:{
        user_id:data.user_id,
        is_revoked:false
      },
      data:{
        is_revoked:true,
        revoked_at:new Date()
      }
    })
  })
}

export const findAccountToken=async(tokenHash:string)=>{
  return accountTable.findFirst({
    where:{
      token_hash:tokenHash,
      purpose:{
        in:["EMAIL_VERIFICATION","EMAIL_CHANGE"]
      },
      used_at:null,
      expires_at:{
        gt:new Date()
      }
    }
  })
}


export const findPasswordResetAccountToken=async(token_hash:string,purpose:AccountTokenPurpose)=>{
  return accountTable.findFirst({
    where:{
      token_hash,
      purpose,
      used_at:null,
      expires_at:{
        gt:new Date()
      }
    }
  })
}

export const verifyAccountRepository = async (accountToken: AccountToken,callback: VerifyAccountCallback): Promise<void> => {
  return prisma.$transaction(async (tx) => {
    const consumedToken = await tx.accountToken.updateMany({
      where: {
        id: accountToken.id,
        used_at: null,
        expires_at: {
          gt: new Date()
        },
        purpose: accountToken.purpose
      },
      data: {
        used_at: new Date()
      }
    });
    const verifiedUser = await tx.user.findUnique({
      where: {
        id: accountToken.user_id
      }
    });
    await callback(tx, {
      consumedToken,
      verifiedUser
    });
  });
};


export const createAccountToken=async(data:CreateAccountTokenData)=>{
  return prisma.$transaction(async(tx)=>{
    await tx.accountToken.updateMany({
      where:{
        user_id:data.userId,
        purpose:data.purpose,
        used_at:null
      },
      data:{
        used_at:new Date()
      }
    })
    await tx.accountToken.create({
      data:{
        user_id:data.userId,
        token_hash:data.tokenHash,
        purpose:data.purpose,
        expires_at:data.expires_at
      }
    })
  })
}


export const changePassword=(data:ChangePasswordData)=>{
  return prisma.$transaction(async(tx)=>{
    const consumedToken=await tx.accountToken.update({
      where:{
        id:data.id,
        purpose:data.purpose,
        used_at:null,
        expires_at:{
          gt:new Date()
        }
      },
      data:{
        used_at:new Date()
      }
  })
  if (!consumedToken) throw new ApiError("Invalid or expired reset link",HTTP_STATUS.BAD_REQUEST);
  const updatedUser=await tx.user.update({
    where:{
      id:consumedToken.user_id
    },
    data:{
      password_hash:data.hashedPassword,
      password_changed_at:new Date(),
      token_version:{
        increment:1
      }
    }
  })
  if (!updatedUser) throw new ApiError("Account not found",HTTP_STATUS.NOT_FOUND);
  await tx.userSession.updateMany({
    where:{
      user_id:consumedToken.user_id,
      is_revoked:false
    },
    data:{
      is_revoked:true
    }
  })
  })
}