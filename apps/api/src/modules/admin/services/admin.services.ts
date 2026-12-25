import { HTTP_STATUS } from "../../../common/constants/http.constants.js";
import ApiError from "../../../common/errors/app.error.js";
import { ErrorCode } from "../../../common/errors/error-codes.js";
import { findById } from "../../auth/repositories/auth.repository.js";
import * as adminRepository from "../repositories/admin.repository.js"

export const activateUserAccount = async (userId: string):Promise<void> => {
    const user = await findById(userId)
    if (!user) throw new ApiError("User not found", HTTP_STATUS.NOT_FOUND, ErrorCode.USER_NOT_FOUND);
    if (user.is_active) throw new ApiError("Account is already active", HTTP_STATUS.BAD_REQUEST);
    await adminRepository.activateUserAccount(user.id)
};