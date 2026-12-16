import { HTTP_STATUS } from "../../../common/constants/http.constants.js";
import ApiError from "../../../common/errors/app.error.js";
import { ErrorCode } from "../../../common/errors/error-codes.js";
import { RegisterRequest } from "../types/auth.request.types.js"
import { RegisterResponse } from "../types/auth.response.types.js"


export const registerUser=async(data:RegisterRequest):Promise<RegisterResponse>=>{
    const existingUser = await authRepository.findByEmail(data.email)
    if (existingUser) throw new ApiError("User already exists",HTTP_STATUS.CONFLICT,ErrorCode.EMAIL_ALREADY_EXISTS);
    const hashedPasswd = await bcrypt.hash(data.password, 10);
    const user=await authRepository.registerUser({
         name: data.name,
    email: data.email,
    passwordHash: hashedPasswd
    })
    return {
        id:user.id,
        name:user.name,
        email:user.email,
        role:user.role
    }
}