import { prisma } from "@ecommerce/database"
import { Role } from "@repo/shared"
import { CreateSession, RegisterCustomerWithVerification, RevokeAllSessionsData, RevokeOneSession, RevokeSessionData, SessionData, UpdateSession, UserData } from "../types/auth.repository.types.js"
import { AccountTokenPurpose } from "../../../../../../packages/database/generated/prisma/enums.js"

const userTable=prisma.user
const roleTable=prisma.role
const sessionTable=prisma.userSession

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