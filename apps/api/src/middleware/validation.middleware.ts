import type { Request, Response, NextFunction } from "express";
import { ZodError, ZodType } from "zod";
import ApiError from "../common/errors/app.error.js";
import { HTTP_STATUS } from "../common/constants/http.constants.js";


export const validate =(schema: ZodType) => (req: Request,_res: Response,next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        return next(new ApiError(error.issues[0]?.message ?? "Validation failed" , HTTP_STATUS.BAD_REQUEST));
      }
      next(error);
    }
};