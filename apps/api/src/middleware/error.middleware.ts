import { Request, Response, NextFunction } from "express";
import ApiError from "../common/errors/app.error.js";
import { HTTP_STATUS } from "../common/constants/http.constants.js";

const errorHandler = (
    err: Error|ApiError,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {

    const statusCode =
        err instanceof ApiError
            ? err.statusCode
            : HTTP_STATUS.INTERNAL_SERVER_ERROR;

    const message =
        err instanceof ApiError
            ? err.message
            : "Internal server error";

    res.status(statusCode).json({
        success: false,
        message,
        ...(err instanceof ApiError && err.errorCode
            ? { errorCode: err.errorCode }
            : {})
    });
};

export default errorHandler;
